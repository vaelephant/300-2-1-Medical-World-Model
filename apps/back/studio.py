"""
MWM Studio 轻量训练管理服务。

本机默认一个端口：训练台 + release 包推理共用 8001。

启动：
PYTHONPATH=. uvicorn apps.back.studio:app \
    --host 127.0.0.1 --port 8001 --reload
"""

from contextlib import asynccontextmanager

from fastapi import FastAPI

from apps.back.routes import (
    algorithm_jobs,
    feature_engineering,
    hospital_data,
    simulation_lab,
    state_evolution,
    training_runs,
)
from apps.back.routes.package_inference import (
    create_package_engine,
    router as package_router,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Soft-load: Studio 训练台在无 release 包时仍可启动。
    try:
        app.state.package_engine = create_package_engine()
    except Exception as exc:  # noqa: BLE001 — surface in /health only
        app.state.package_engine = None
        app.state.package_engine_error = str(exc)
    else:
        app.state.package_engine_error = None
    yield


app = FastAPI(
    title="DR.SEEK Medical World Model Studio",
    version="0.1.0",
    description="医疗世界模型科研训练管理平台",
    lifespan=lifespan,
)

app.include_router(training_runs.router)
app.include_router(simulation_lab.router)
app.include_router(algorithm_jobs.router)
app.include_router(state_evolution.router)
app.include_router(feature_engineering.router)
app.include_router(hospital_data.router)
app.include_router(package_router)


@app.get("/health")
def health():
    engine = getattr(app.state, "package_engine", None)
    payload = {
        "status": "ok",
        "service": "MWM Studio",
        "version": "0.1.0",
        "research_only": True,
        "package_inference": engine is not None,
    }
    if engine is not None:
        payload["release"] = engine.manifest["release"]
    elif getattr(app.state, "package_engine_error", None):
        payload["package_error"] = app.state.package_engine_error
    return payload
