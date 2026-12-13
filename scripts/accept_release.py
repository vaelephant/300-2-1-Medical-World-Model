"""Research release acceptance. No training, no mutation of model artifacts."""
import argparse
import json
import math
import subprocess
import sys
import time
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError
from packages.data.synthetic_generator import SyntheticGenerator
from packages.data.schemas import CLINICAL_FEATURE_KEYS
from packages.world_model.model_package import load_package
from packages.world_model.calibration_loader import sha256_file

def require(ok, message):
    if not ok:
        raise ValueError(message)

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--url",default="http://127.0.0.1:8001")
    p.add_argument("--package",default="artifacts/releases/tsd-mwm-1.0")
    p.add_argument("--out",default="artifacts/acceptance/mwm-v1.json")
    p.add_argument("--repeats",type=int,default=20)
    a=p.parse_args()
    require(2<=a.repeats<=100,"repeats must be 2–100")
    root=Path(a.package)
    results=[]
    def check(name,fn):
        start=time.perf_counter()
        try:
            detail=fn()
            row={"name":name,"status":"passed","detail":detail}
        except Exception as exc:
            row={"name":name,"status":"failed","detail":str(exc)}
        row["seconds"]=round(time.perf_counter()-start,4)
        results.append(row)
        print(name,row["status"].upper(),row["detail"],flush=True)
    def call(path,payload=None):
        req=Request(a.url.rstrip("/")+path,data=None if payload is None else json.dumps(payload).encode(),headers={"Content-Type":"application/json"})
        with urlopen(req,timeout=120) as response:
            return json.load(response)
    def package():
        model,_,_,manifest=load_package(root)
        require(not any(p.requires_grad for p in model.parameters()),"Trainable weights")
        return {"parameters":sum(p.numel() for p in model.parameters()),"release":manifest["release"],"manifest_sha256":sha256_file(root/"manifest.json")}
    check("package_integrity",package)
    def health():
        v=call("/health")
        require(v.get("package_inference") is True,"Studio package not loaded")
        return v
    check("unified_health",health)
    patient=SyntheticGenerator(seed=98765,max_visits=24).generate_one(0)
    visits=[]
    for i,v in enumerate(patient.visits[:5]):
        t=v.treatments[0] if v.treatments else None
        modality=t.modality.value if t else "none"
        visits.append({"features":{k:None if v.observation.missing_mask[k] else float(v.observation.features[k]) for k in CLINICAL_FEATURE_KEYS},
                       "delta_t_days":float(v.delta_t_days) if i else 0,"modality":modality,
                       "dose_intensity":float(t.dose_intensity) if t and modality!="none" else 0})
    future=[{"modality":"none","dose_intensity":0,"delta_t_days":d} for d in (30,60,90,120,30)]
    payload={"visits":visits,"future":future,"interval_method":"conformal"}
    endpoint="/api/v1/inference/forecast"
    def validate(result,steps):
        require(result["research_only"] is True,"Missing research flag")
        require(len(result["initial_latent"])==128 and all(map(math.isfinite,result["initial_latent"])),"Invalid initial latent")
        require(len(result["predictions"])==steps,"Wrong horizon")
        for row in result["predictions"]:
            require(len(row["latent"])==128 and all(map(math.isfinite,row["latent"])),"Invalid latent")
            require(set(row["features"])==set(CLINICAL_FEATURE_KEYS),"Wrong features")
            for k,v in row["features"].items():
                b=[row["intervals"][str(l)][k] for l in (80,90,95)]
                seq=[b[2]["lower"],b[1]["lower"],b[0]["lower"],v,b[0]["upper"],b[1]["upper"],b[2]["upper"]]
                require(all(map(math.isfinite,seq)) and seq==sorted(seq),"Invalid interval nesting")
    def parity():
        x=call(endpoint,payload)
        y=call(endpoint,dict(payload,interval_method="gaussian"))
        validate(x,5);validate(y,5)
        require(x["initial_latent"]==y["initial_latent"],"Initial state changed")
        for i,(l,r) in enumerate(zip(x["predictions"],y["predictions"])):
            require(l["features"]==r["features"] and l["latent"]==r["latent"],"Calibration changed point prediction")
            require(l["day"]==sum(v["delta_t_days"] for v in future[:i+1]),"Time mismatch")
        return "5 horizons, 10 features, 128 latent dimensions, 3 nested intervals"
    check("probability_and_point_parity",parity)
    def repeat():
        first=call(endpoint,payload)
        durations=[]
        for _ in range(a.repeats):
            start=time.perf_counter()
            require(call(endpoint,payload)==first,"Repeated response changed")
            durations.append(time.perf_counter()-start)
        return {"requests":a.repeats,"mean_ms":1000*sum(durations)/len(durations),"max_ms":1000*max(durations)}
    check("repeat_inference",repeat)
    def boundary():
        for d in (30,120):
            v=call(endpoint,dict(payload,visits=visits[:1],future=[dict(future[0],delta_t_days=d)]))
            validate(v,1)
        return "1 visit / 1 horizon / 30 and 120 days"
    check("boundary_inputs",boundary)
    def invalid():
        for bad in (dict(payload,future=[]),dict(payload,future=[dict(future[0],delta_t_days=0)]),dict(payload,future=[dict(future[0],modality="invalid")]),dict(payload,visits=[])):
            try:
                call(endpoint,bad)
            except HTTPError as e:
                require(e.code==422,"Expected HTTP 422")
            else:
                raise ValueError("Invalid request accepted")
        return "4 invalid requests rejected"
    check("invalid_input_rejection",invalid)
    def twin():
        status=call("/api/v1/simulation/status")
        require(any(m["id"]=="release:active" for m in status["models"]),"Release missing")
        rows=call("/api/v1/simulation/patients?model_id=release%3Aactive")["patients"]
        require(bool(rows),"No demo patients")
        pid=rows[0]["patient_id"]
        for method in ("gaussian","conformal"):
            v=call("/api/v1/simulation/forecast",{"model_id":"release:active","patient_id":pid,"start_index":0,"mode":"simulation","horizon":5,"interval_days":30,"modality":"none","dose_intensity":0,"interval_method":method})
            validate(v,5)
        return {"demo_patients":len(rows),"methods":["gaussian","conformal"]}
    check("digital_twin_api",twin)
    report={"research_only":True,"scope":"synthetic engineering smoke acceptance","status":"passed" if all(r["status"]=="passed" for r in results) else "failed","checks":results,"unverified":["training reproducibility and resume","original/package prediction parity","frontend build and browser acceptance","clinical validation","concurrent load and long-duration soak"]}
    out=Path(a.out);out.parent.mkdir(parents=True,exist_ok=True)
    out.write_text(json.dumps(report,indent=2,ensure_ascii=False))
    print("Report:",out)
    print("Automated acceptance:",report["status"].upper())
    return 0 if report["status"]=="passed" else 1

if __name__=="__main__":
    sys.exit(main())
