"""Standalone API: no training dataset or legacy service startup."""
import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field, ConfigDict
from typing import Literal
from packages.world_model.package_inference import PackageInference

class Action(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)
    modality: str
    dose_intensity: float = Field(ge=0,le=1)
    delta_t_days: float

class Visit(Action):
    features: dict[str,float | None]

class ForecastRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    visits: list[Visit] = Field(min_length=1,max_length=24)
    future: list[Action] = Field(min_length=1,max_length=5)
    interval_method: Literal["gaussian","conformal"] = "conformal"

@asynccontextmanager
async def lifespan(app):
    app.state.engine = PackageInference(os.environ.get("MWM_PACKAGE","artifacts/releases/tsd-mwm-1.0"),os.environ.get("MWM_INFERENCE_DEVICE","cpu"))
    yield

app=FastAPI(title="MWM Research Inference",version="1.0",lifespan=lifespan)

@app.get("/health")
def health():
    return {"status":"ok","research_only":True,"release":app.state.engine.manifest["release"]}

@app.post("/api/v1/inference/forecast")
def forecast(request: ForecastRequest):
    try:
        return app.state.engine.forecast([v.model_dump() for v in request.visits],[v.model_dump() for v in request.future],request.interval_method)
    except ValueError as exc:
        raise HTTPException(422,str(exc)) from exc
