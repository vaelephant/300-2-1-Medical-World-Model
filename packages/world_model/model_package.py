"""Portable V1 research bundle. Only load trusted local checkpoints."""
from pathlib import Path
import json
import shutil
import tempfile

from packages.world_model.uncertainty_v1 import load_uncertainty_v1_best
from packages.world_model.calibration_loader import load_calibration, sha256_file
from packages.data.dataset import FeatureNormalizer
from packages.data.schemas import CLINICAL_FEATURE_KEYS

FILES = ("model.pt", "calibration.json", "config.json", "schema.json", "evaluation.json", "MODEL_CARD.md")


def write_json(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2, allow_nan=False), encoding="utf-8")


def load_package(root, device="cpu"):
    root = Path(root)
    manifest = json.loads((root / "manifest.json").read_text())
    if manifest.get("format") != "mwm-package-v1" or manifest.get("research_only") is not True:
        raise ValueError("Unsupported package")
    if set(manifest["files"]) != set(FILES):
        raise ValueError("Package file set mismatch")
    for name in FILES:
        path = root / name
        if path.is_symlink() or sha256_file(path) != manifest["files"][name]:
            raise ValueError("Package integrity failure: " + name)
    model, checkpoint = load_uncertainty_v1_best(root / "model.pt")
    cfg = checkpoint["config"]
    if cfg.get("research_only") is not True or cfg["feature_keys"] != list(CLINICAL_FEATURE_KEYS):
        raise ValueError("Checkpoint metadata mismatch")
    if json.loads((root/"config.json").read_text()) != cfg:
        raise ValueError("Configuration mismatch")
    calibrator = load_calibration(root/"calibration.json", root/"model.pt",
                                  expected_horizon=model.max_horizon, expected_epoch=checkpoint["epoch"])
    normalizer = FeatureNormalizer.from_state_dict(checkpoint["normalizer"])
    model.requires_grad_(False)
    return model.to(device).eval(), normalizer, calibrator, manifest


def export_package(uncertainty, calibration, output):
    uncertainty, calibration, output = map(Path, (uncertainty, calibration, output))
    if output.exists():
        raise FileExistsError(output)
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=output.parent) as temp:
        root = Path(temp)/"bundle"
        root.mkdir()
        shutil.copyfile(uncertainty/"best.pt", root/"model.pt")
        shutil.copyfile(calibration/"calibration.json", root/"calibration.json")
        model, checkpoint = load_uncertainty_v1_best(root/"model.pt")
        cfg = checkpoint["config"]
        load_calibration(root/"calibration.json", root/"model.pt", model.max_horizon, checkpoint["epoch"])
        report = json.loads((calibration/"evaluation.json").read_text())
        if report.get("source_checkpoint_sha256") != sha256_file(root/"model.pt"):
            raise ValueError("Evaluation checkpoint mismatch")
        write_json(root/"config.json", cfg)
        write_json(root/"schema.json", {"feature_keys":list(CLINICAL_FEATURE_KEYS),
            "max_horizon":model.max_horizon,"latent_dim":model.world_model.latent_dim,
            "coverage_levels":[80,90,95],"metric_space":"clinical_normalized",
            "treatment_alignment":"previous_visit","research_only":True})
        write_json(root/"evaluation.json", {"uncertainty":json.loads((uncertainty/"evaluation.json").read_text()),
            "calibration":report})
        (root/"MODEL_CARD.md").write_text("# TSD · MWM 1.0 Research Candidate\n\n"
            "Transformer encoder, Neural ODE dynamics, MLP decoder and uncertainty head, "
            "with patient-level conformal calibration. See config.json for actual architecture.\n\n"
            "Synthetic HCC research only. Not clinically validated. Not for treatment decisions. "
            "Treatment scenarios are not causal effect estimates. Requires compatible MWM Python runtime.\n",
            encoding="utf-8")
        write_json(root/"manifest.json", {"format":"mwm-package-v1","release":"1.0-research-candidate",
            "research_only":True,"source_epoch":checkpoint["epoch"],
            "parameters":sum(p.numel() for p in model.parameters()),
            "files":{name:sha256_file(root/name) for name in FILES}})
        load_package(root)
        if output.exists():
            raise FileExistsError(output)
        root.rename(output)
    return output
