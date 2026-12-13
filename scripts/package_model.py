"""Export or verify a portable research model package."""
import argparse
from packages.world_model.model_package import export_package, load_package

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--uncertainty")
    p.add_argument("--calibration")
    p.add_argument("--out")
    p.add_argument("--verify")
    a = p.parse_args()
    if a.verify:
        _, _, _, manifest = load_package(a.verify)
        print("Package verification: PASSED")
        print("Parameters:", manifest["parameters"])
    else:
        if not all((a.uncertainty,a.calibration,a.out)):
            p.error("Require --uncertainty --calibration --out")
        print("Package exported:", export_package(a.uncertainty,a.calibration,a.out))

if __name__ == "__main__":
    main()
