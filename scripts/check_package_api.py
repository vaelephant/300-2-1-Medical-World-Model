import json
from urllib.request import Request, urlopen

from packages.data.synthetic_generator import SyntheticGenerator
from packages.data.schemas import CLINICAL_FEATURE_KEYS

# 生成独立合成患者，不依赖训练数据集
patient = SyntheticGenerator(
    seed=98765,
    max_visits=24,
).generate_one(0)

visits = []

for i, v in enumerate(patient.visits[:5]):
    t = v.treatments[0] if v.treatments else None
    modality = t.modality.value if t else "none"

    visits.append({
        "features": {
            k: None if v.observation.missing_mask[k]
            else float(v.observation.features[k])
            for k in CLINICAL_FEATURE_KEYS
        },
        "delta_t_days": float(v.delta_t_days) if i else 0,
        "modality": modality,
        "dose_intensity": (
            float(t.dose_intensity)
            if t and modality != "none" else 0
        ),
    })

payload = {
    "visits": visits,
    "future": [
        {
            "modality": "none",
            "dose_intensity": 0,
            "delta_t_days": days,
        }
        for days in [30, 60, 90, 30, 60]
    ],
    "interval_method": "conformal",
}

request = Request(
    "http://127.0.0.1:8001/api/v1/inference/forecast",
    data=json.dumps(payload).encode(),
    headers={"Content-Type": "application/json"},
)

with urlopen(request, timeout=120) as response:
    result = json.load(response)

print("Initial Latent:", len(result["initial_latent"]))

for step in result["predictions"]:
    print(
        "Step:", step["step"],
        "| Day:", step["day"],
        "| Features:", len(step["features"]),
        "| Latent:", len(step["latent"]),
        "| Intervals:", list(step["intervals"]),
    )

print(json.dumps(result, indent=2, ensure_ascii=False))