from packages.world_model.model_package import load_package

model, normalizer, calibrator, manifest = load_package(
    "artifacts/releases/tsd-mwm-1.0",
    device="cpu",
)

print(manifest)