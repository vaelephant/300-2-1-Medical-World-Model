"""Stage-level orchestration; existing training algorithms remain unchanged."""
from __future__ import annotations

import hashlib
import json
import os
import re
import shlex
import subprocess
import sys
from pathlib import Path
from datetime import datetime, timezone

STAGES = ("observation", "dynamics", "joint", "uncertainty", "cohorts", "calibration", "evaluation")


def digest(path):
    with Path(path).open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()


def save(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(value, indent=2, ensure_ascii=False, allow_nan=False))
    tmp.replace(path)


def now():
    return datetime.now(timezone.utc).isoformat()


def run_pipeline(raw, *, stage="all", resume=False, dry_run=False, device=None):
    from packages.training.config import MWMTrainingConfig
    from scripts.train import build_command, validate_observation_checkpoint
    base = {k: v for k, v in raw.items() if k != "pipeline"}
    config = MWMTrainingConfig.model_validate(base)
    if device:
        config.runtime.device = device
    base = config.model_dump(mode="json")
    name = config.experiment.name
    if not re.fullmatch(r"[A-Za-z0-9_-]+", name):
        raise ValueError("Unsafe experiment name")
    if config.runtime.output_root.resolve() != Path("artifacts").resolve():
        raise ValueError("Pipeline output root must be artifacts")
    if config.data.max_patients is not None or config.dynamics.observation_checkpoint is not None:
        raise ValueError("Pipeline requires a complete compiled dataset and its own observation stage")
    data = config.data.path
    if data.suffix != ".pt":
        raise ValueError("Pipeline requires compiled dataset")
    options = raw["pipeline"]
    c = options["calibration"]
    u = options["uncertainty"]
    root = config.experiment_dir
    meta = root / "pipeline"
    joint = root / "joint"
    uncertainty = Path("artifacts") / ("mwm-u-" + name)
    cohorts = Path("artifacts") / ("mwm-c-data-" + name)
    calibration = Path("artifacts") / ("mwm-c-" + name)
    dirs = dict(observation=config.observation_dir, dynamics=config.dynamics_dir,
                joint=joint, uncertainty=uncertainty, cohorts=cohorts, calibration=calibration)
    for path in [meta, *dirs.values()]:
        if not path.resolve().is_relative_to(Path("artifacts").resolve()) or path.is_symlink():
            raise ValueError("Unsafe output path")
    joint_cfg = dict(options["joint"], name=name, data=str(data),
                     checkpoint=str(config.dynamics_dir / "best.pt"), output=str(joint),
                     device=config.runtime.device)
    def cmd(script, **kwargs):
        return [sys.executable, "-u", "scripts/" + script + ".py",
                *[item for k,v in kwargs.items() for item in ("--"+k.replace("_","-"),str(v))]]
    commands = {
        "observation": build_command(config, "observation"),
        "dynamics": build_command(config, "dynamics"),
        "joint": cmd("train_joint_v1", config=meta/"joint_config.json"),
        "uncertainty": cmd("train_uncertainty", data=data, joint=joint, out=uncertainty, device=config.runtime.device, **u),
        "cohorts": cmd("generate_calibration_data", source=c["source"], out=cohorts, **{k:c[k] for k in ("calibration_n","test_n","calibration_seed","test_seed")}),
        "calibration": cmd("calibrate_uncertainty", source=c["source"], uncertainty=uncertainty, cohorts=cohorts, out=calibration, batch_size=c["batch_size"], min_patients=c["min_patients"], device=config.runtime.device),
    }
    selected = list(STAGES) if stage=="all" else (["cohorts","calibration"] if stage=="calibration" else [stage])
    if dry_run:
        for key in selected:
            print(key, shlex.join(commands[key]) if key in commands else "Verify final artifacts")
        return
    if not data.is_file() or not (Path(c["source"])/"manifest.json").is_file():
        raise FileNotFoundError("Compiled dataset or raw manifest missing")
    signature = hashlib.sha256(json.dumps({"base":base,"pipeline":options,"data_sha256":digest(data),"manifest_sha256":digest(Path(c["source"])/"manifest.json")},sort_keys=True).encode()).hexdigest()
    status_path = meta/"status.json"
    meta.mkdir(parents=True, exist_ok=True)
    lock = meta/"lock"
    fd = os.open(lock, os.O_CREAT|os.O_EXCL|os.O_WRONLY)
    os.close(fd)
    try:
        if status_path.exists():
            if not resume:
                raise RuntimeError("Pipeline exists; use --resume")
            status = json.loads(status_path.read_text())
            if status["signature"] != signature:
                raise ValueError("Pipeline configuration or data changed; use a new experiment name")
        else:
            status = dict(experiment=name, research_only=True, signature=signature, stages={}, started_at=now())
        required = {k: ("best.pt","config.json","evaluation.json","splits.json","history.json") for k in ("observation","dynamics","joint","uncertainty")}
        required["cohorts"] = ("cohort_report.json","calibration/manifest.json","test/manifest.json")
        required["calibration"] = ("config.json","calibration.json","cohort_report.json","evaluation.json")
        def fingerprints(key):
            return {f:digest(dirs[key]/f) for f in required[key]}
        def verified(key):
            record = status["stages"].get(key,{})
            return record.get("status")=="completed" and record.get("files")==fingerprints(key)
        save(meta/"joint_config.json",joint_cfg)
        save(meta/"resolved_config.json",{"base":base,"pipeline":options})
        status.update(status="running",error=None,finished_at=None)
        save(status_path,status)
        try:
            for key in selected:
                for dep in STAGES[:STAGES.index(key)]:
                    if not verified(dep):
                        raise RuntimeError("Missing or changed prerequisite: "+dep)
                if key!="evaluation" and status["stages"].get(key,{}).get("status")=="completed":
                    if not verified(key):
                        raise RuntimeError("Completed artifact changed: "+key)
                    continue
                status["current_stage"]=key
                status["stages"][key]={"status":"running","started_at":now()}
                save(status_path,status)
                if key=="evaluation":
                    from packages.world_model.calibration_loader import load_calibration
                    load_calibration(calibration/"calibration.json", uncertainty/"best.pt")
                    save(meta/"evaluation.json",{"research_only":True,"artifacts":{k:str(v) for k,v in dirs.items()},"calibration":json.loads((calibration/"evaluation.json").read_text())})
                    hashes={"evaluation.json":digest(meta/"evaluation.json")}
                else:
                    path=dirs[key]
                    if path.exists() and any(path.iterdir()):
                        raise RuntimeError("Nonempty unfinished output; archive it manually before resume: "+str(path))
                    if key=="dynamics":
                        validate_observation_checkpoint(config)
                    print(shlex.join(commands[key]),flush=True)
                    env=dict(os.environ,PYTHONUNBUFFERED="1")
                    with (meta/(key+".log")).open("a") as log:
                        with subprocess.Popen(commands[key],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,env=env) as proc:
                            try:
                                for line in proc.stdout:
                                    print(line,end="",flush=True)
                                    log.write(line)
                                    log.flush()
                                if proc.wait():
                                    raise subprocess.CalledProcessError(proc.returncode,commands[key])
                            except BaseException:
                                if proc.poll() is None:
                                    proc.terminate()
                                raise
                    hashes=fingerprints(key)
                status["stages"][key].update(status="completed",finished_at=now(),files=hashes)
                save(status_path,status)
            status["status"]="completed" if all(status["stages"].get(k,{}).get("status")=="completed" for k in STAGES) else "partial"
            status["current_stage"]=None
        except BaseException as exc:
            status["status"]="interrupted" if isinstance(exc,KeyboardInterrupt) else "failed"
            status["error"]=str(exc)
            key=status.get("current_stage")
            if key and status["stages"].get(key,{}).get("status")=="running":
                status["stages"][key]["status"]=status["status"]
            raise
        finally:
            status["finished_at"]=now()
            save(status_path,status)
    finally:
        lock.unlink(missing_ok=True)
