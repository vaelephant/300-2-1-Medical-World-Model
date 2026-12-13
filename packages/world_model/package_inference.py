"""Dataset-independent V1 research inference using a verified release bundle."""
from __future__ import annotations
import torch
from packages.data.dataset import TREATMENT_MODALITIES, TREATMENT_DIM
from packages.data.schemas import CLINICAL_FEATURE_KEYS
from packages.world_model.model_package import load_package
from packages.world_model.prediction_interval import gaussian_interval, inverse_interval

class PackageInference:
    def __init__(self, package, device="cpu"):
        self.model, self.normalizer, self.calibrator, self.manifest = load_package(package, device)
        self.device = torch.device(device)

    @torch.no_grad()
    def forecast(self, visits, future, interval_method="conformal"):
        if not 1 <= len(visits) <= 24 or not 1 <= len(future) <= self.model.max_horizon:
            raise ValueError("Invalid history length or horizon")
        if interval_method not in ("gaussian", "conformal"):
            raise ValueError("Unknown interval method")
        def action(row):
            modality = row["modality"]
            dose = float(row["dose_intensity"])
            if modality not in TREATMENT_MODALITIES or not 0 <= dose <= 1:
                raise ValueError("Invalid treatment")
            if modality == "none" and dose != 0:
                raise ValueError("No treatment requires zero dose")
            vec = [0.] * TREATMENT_DIM
            vec[TREATMENT_MODALITIES.index(modality)] = 1.
            vec[-1] = dose
            return vec
        values, missing, times, treatments = [], [], [], []
        for i, row in enumerate(visits):
            features = row["features"]
            if set(features) != set(CLINICAL_FEATURE_KEYS):
                raise ValueError("Feature keys mismatch; use null for missing values")
            values.append([0. if features[k] is None else float(features[k]) for k in CLINICAL_FEATURE_KEYS])
            missing.append([features[k] is None for k in CLINICAL_FEATURE_KEYS])
            if features["afp"] is not None and features["afp"] < 0:
                raise ValueError("AFP must be nonnegative")
            dt = float(row["delta_t_days"])
            if not (dt == 0 if i == 0 else 0 < dt <= 3650):
                raise ValueError("Invalid history time interval")
            times.append(dt)
            treatments.append(action(row))
        def tensor(x, dtype=torch.float32):
            return torch.tensor([x], dtype=dtype, device=self.device)
        raw = tensor(values)
        if not torch.isfinite(raw).all() or all(all(row) for row in missing):
            raise ValueError("Invalid or entirely missing observations")
        mask = tensor(missing, torch.bool)
        history = {"features":self.normalizer.transform(raw).masked_fill(mask,0.),
                   "missing":mask,"delta_t":tensor(times),"treatment":tensor(treatments),
                   "pad_mask":tensor([True]*len(visits),torch.bool),
                   "lengths":torch.tensor([len(visits)],device=self.device)}
        if not torch.isfinite(history["features"]).all():
            raise ValueError("Nonfinite normalized history")
        intervals = [float(row["delta_t_days"]) for row in future]
        if not all(30 <= dt <= 120 for dt in intervals):
            raise ValueError("Future intervals must be 30–120 days")
        out = self.model.forecast(history,tensor([action(row) for row in future]),tensor(intervals))
        mean, variance = out["mean"].cpu(), out["variance"].cpu()
        if not all(torch.isfinite(out[k]).all() for k in ("mean","variance","latent","initial_latent")) or (variance<=0).any():
            raise RuntimeError("Invalid model output")
        point = self.normalizer.inverse_transform(mean)
        if not torch.isfinite(point).all():
            raise RuntimeError("Nonfinite decoded prediction")
        rows = [{"step":i+1,"day":sum(intervals[:i+1]),"features":dict(zip(CLINICAL_FEATURE_KEYS,point[0,i].tolist())),
                 "latent":out["latent"][0,i].cpu().tolist(),"intervals":{}} for i in range(len(future))]
        for level in (80,90,95):
            band = self.calibrator.forecast_intervals(mean,variance.sqrt(),level) if interval_method=="conformal" else gaussian_interval(mean=mean,variance=variance,level=level/100)
            bounds = inverse_interval(band,self.normalizer)
            if not all(torch.isfinite(bounds[k]).all() for k in ("lower","upper")) or (bounds["lower"]>point).any() or (bounds["upper"]<point).any():
                raise RuntimeError("Invalid prediction interval")
            for i,row in enumerate(rows):
                row["intervals"][str(level)]={k:{"lower":float(bounds["lower"][0,i,j]),"upper":float(bounds["upper"][0,i,j])} for j,k in enumerate(CLINICAL_FEATURE_KEYS)}
        return {"research_only":True,"model_release":self.manifest["release"],"interval_method":interval_method,
                "initial_latent":out["initial_latent"][0].cpu().tolist(),"predictions":rows,
                "warning":"Synthetic HCC research only; no clinical validation or causal treatment effect. Coverage not guaranteed for arbitrary scenarios."}
