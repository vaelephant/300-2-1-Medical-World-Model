"""Synthetic demo cohort adapter; all predictions use the loaded release engine."""
import json
from functools import lru_cache
from pathlib import Path
import torch
from packages.data.dataset import TREATMENT_MODALITIES
from packages.data.schemas import CLINICAL_FEATURE_KEYS
from packages.data.dataset_compiler import read_payload
from packages.world_model.calibration_loader import sha256_file
from packages.training.benchmark_provenance import json_sha256

@lru_cache(maxsize=2)
def load_demo(path, revision, expected_hash, expected_split):
    if sha256_file(path) != expected_hash:
        raise ValueError("Release demo dataset fingerprint mismatch")
    payload = read_payload(path)
    if json_sha256(payload["split_ids"]) != expected_split:
        raise ValueError("Release demo split mismatch")
    ids = set(payload["split_ids"]["test"])
    return {item["patient_id"]:item for item in payload["datasets"]["test"]["items"]
            if item["patient_id"] in ids and int(item["length"]) >= 2}

class ReleaseSimulation:
    def __init__(self, engine, package, root):
        self.engine = engine
        cfg = json.loads((Path(package)/"config.json").read_text())["world_model_config"]
        path = (root / cfg["data"]).resolve()
        if not path.is_relative_to((root/"artifacts").resolve()):
            raise ValueError("Demo dataset must be under artifacts")
        self.items = load_demo(path,path.stat().st_mtime_ns,cfg["training_dataset_sha256"],cfg["training_splits_sha256"])

    def list_patients(self):
        return [{"patient_id":k,"visits":int(v["length"]),"data_source":"synthetic"} for k,v in sorted(self.items.items())]

    def _visits(self, patient_id):
        item=self.items[patient_id]
        rows=[]
        for i in range(int(item["length"])):
            t=item["treatment"][i]
            modality=TREATMENT_MODALITIES[int(t[:-1].argmax())]
            rows.append({"features":{k:None if item["missing"][i,j] else float(item["features"][i,j]) for j,k in enumerate(CLINICAL_FEATURE_KEYS)},
                         "delta_t_days":float(item["delta_t"][i]) if i else 0.,
                         "modality":modality,"dose_intensity":0. if modality=="none" else float(t[-1])})
        return rows

    def get_patient(self, patient_id):
        day=0.
        visits=[]
        for i,row in enumerate(self._visits(patient_id)):
            day+=row["delta_t_days"]
            visits.append({"index":i,"day":day,"features":row["features"],"treatments":[row["modality"]]})
        return {"patient_id":patient_id,"data_source":"synthetic","research_only":True,"visits":visits}

    def simulate(self, patient_id,start_index,mode,horizon,interval_days,modality,dose_intensity,interval_method):
        visits=self._visits(patient_id)
        if not 0<=start_index<len(visits):
            raise ValueError("Invalid start index")
        if mode=="replay":
            if start_index+horizon>=len(visits):
                raise ValueError("Insufficient future visits")
            future=[{"modality":visits[i]["modality"],"dose_intensity":visits[i]["dose_intensity"],
                     "delta_t_days":visits[i+1]["delta_t_days"]} for i in range(start_index,start_index+horizon)]
        else:
            future=[{"modality":modality,"dose_intensity":0. if modality=="none" else dose_intensity,
                     "delta_t_days":interval_days} for _ in range(horizon)]
        result=self.engine.forecast(visits[:start_index+1],future,interval_method)
        display=self.get_patient(patient_id)["visits"]
        day=display[start_index]["day"]
        for row in result["predictions"]:
            row["day"]+=day
        return {**result,"patient_id":patient_id,"mode":mode,"data_source":"synthetic","model":"MWM-U",
                "model_version":result["model_release"],"prediction_mode":"probabilistic","start_index":start_index,
                "start_day":day,"horizon":horizon,"feature_keys":list(CLINICAL_FEATURE_KEYS),
                "history":display[:start_index+1],"actual":display[start_index+1:start_index+1+horizon] if mode=="replay" else [],
                "calibrated":interval_method=="conformal","calibration_available":True,
                "coverage_scope":"patient_all_observed_windows_per_horizon_feature" if interval_method=="conformal" else "window_marginal_nominal",
                "coverage_warning":result["warning"]}
