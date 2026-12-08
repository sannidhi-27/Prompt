"""SKILLPROOF 2.0 FastAPI Backend Application."""

from __future__ import annotations

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import init_db
from app.routers import admin, ai, analytics, assessments, auth, challenges, ml_routes, model_lab
from app.seed import seed_database


@asynccontextmanager
async def lifespan(_: FastAPI):
    init_db()
    seed_database()
    yield


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description=(
        "SKILLPROOF 2.0 — Human Capability Verification Platform. "
        "Tagline: 'AI Can Do the Work. Prove You Can Too.'"
    ),
    docs_url="/docs",
    openapi_url="/openapi.json",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(challenges.router)
app.include_router(ai.router)
app.include_router(assessments.router)
app.include_router(analytics.router)
app.include_router(ml_routes.router)
app.include_router(model_lab.router)
app.include_router(admin.router)


@app.get("/health", tags=["System"])
def health() -> dict:
    return {
        "ok": True,
        "service": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "sandbox_driver": settings.CODE_SANDBOX_DRIVER,
    }
