"""Compare original and packaged model on identical synthetic normalized inputs."""
import argparse
import torch
from pathlib import Path
from packages.world_model.model_package import load_package
from packages.world_model.uncertainty_v1 import load_uncertainty_v1_best
from packages.world_model.calibration_loader import load_calibration
from packages.data.msp_dataset import create_msp_loaders

@torch.no_grad()
def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--package",required=True)
    p.add_argument("--uncertainty",required=True)
    p.add_argument("--calibration",required=True)
    p.add_argument("--data",required=True)
    a=p.parse_args()
    source, ck=load_uncertainty_v1_best(Path(a.uncertainty)/"best.pt")
    packaged, normalizer, cal, _=load_package(a.package)
    original_cal=load_calibration(Path(a.calibration)/"calibration.json",Path(a.uncertainty)/"best.pt",source.max_horizon,ck["epoch"])
    cfg=ck["config"]["world_model_config"]
    loaders=create_msp_loaders(a.data,batch_size=8,seed=cfg["seed"])
    for key in ("mean","std"):
        torch.testing.assert_close(normalizer.state_dict()[key],loaders["normalizer"].state_dict()[key],rtol=0,atol=0)
    batch=next(iter(loaders["loaders"]["val"]))
    history={k:(v[:,:3] if isinstance(v,torch.Tensor) and v.ndim>=2 and v.shape[1]==batch["features"].shape[1] else v) for k,v in batch.items()}
    history["lengths"]=history["pad_mask"].sum(dim=1)
    actions=batch["treatment"][:,3:8]
    dt=batch["delta_t"][:,3:8]
    x=source.forecast(history,actions,dt)
    y=packaged.forecast(history,actions,dt)
    for key in ("features","mean","variance","std","latent","initial_latent"):
        torch.testing.assert_close(x[key],y[key],rtol=0,atol=0)
        if not torch.isfinite(y[key]).all(): raise ValueError("Nonfinite "+key)
        print(key,": PASSED")
    for level in (80,90,95):
        left=original_cal.forecast_intervals(x["mean"],x["std"],level)
        right=cal.forecast_intervals(y["mean"],y["std"],level)
        for key in ("lower","upper"):
            torch.testing.assert_close(left[key],right[key],rtol=0,atol=0)
        print("Conformal",level,": PASSED")
    print("Package prediction parity: PASSED")

if __name__=="__main__":
    main()
