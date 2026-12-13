"""Standalone release inference API (optional deploy entry).

Daily local use: prefer Studio on :8001, which mounts the same routes.
"""

from contextlib import asynccontextmanager

from fastapi import FastAPI

from apps.back.routes.package_inference import (
    create_package_engine,
    router as package_router,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.package_engine = create_package_engine()
    yield


app = FastAPI(
    title="MWM Research Inference",
    version="1.0",
    lifespan=lifespan,
)
app.include_router(package_router)


@app.get("/health")
def health():
    engine = app.state.package_engine
    return {
        "status": "ok",
        "research_only": True,
        "release": engine.manifest["release"],
    }
