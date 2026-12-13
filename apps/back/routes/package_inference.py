"""Release-package inference routes shared by Studio and standalone package_api."""

from __future__ import annotations

import os
from typing import Literal

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, ConfigDict, Field

from packages.world_model.package_inference import PackageInference

router = APIRouter(tags=["Package Inference"])


class Action(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)
    modality: str
    dose_intensity: float = Field(ge=0, le=1)
    delta_t_days: float


class Visit(Action):
    features: dict[str, float | None]


class ForecastRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    visits: list[Visit] = Field(min_length=1, max_length=24)
    future: list[Action] = Field(min_length=1, max_length=5)
    interval_method: Literal["gaussian", "conformal"] = "conformal"


def create_package_engine() -> PackageInference:
    return PackageInference(
        os.environ.get("MWM_PACKAGE", "artifacts/releases/tsd-mwm-1.0"),
        os.environ.get("MWM_INFERENCE_DEVICE", "cpu"),
    )


def get_package_engine(request: Request) -> PackageInference:
    engine = getattr(request.app.state, "package_engine", None)
    if engine is None:
        raise HTTPException(
            503,
            "Release package not loaded; set MWM_PACKAGE or place artifacts/releases/tsd-mwm-1.0",
        )
    return engine


@router.post("/api/v1/inference/forecast")
def forecast(request: ForecastRequest, raw: Request):
    engine = get_package_engine(raw)
    try:
        return engine.forecast(
            [v.model_dump() for v in request.visits],
            [v.model_dump() for v in request.future],
            request.interval_method,
        )
    except ValueError as exc:
        raise HTTPException(422, str(exc)) from exc
