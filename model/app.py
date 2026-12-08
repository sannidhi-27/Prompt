"""FastAPI microservice exposing MiniMind inference and honest telemetry."""

from __future__ import annotations

from typing import Any
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

from minimind_wrapper import MiniMindServiceWrapper

app = FastAPI(
    title="SKILLPROOF 2.0 MiniMind Inference Service",
    version="2.0.0",
    description="Wraps pretrained MiniMind checkpoints (CONNECTED / SIMULATED / UNAVAILABLE).",
)

wrapper = MiniMindServiceWrapper()


class GenerateRequest(BaseModel):
    task: str = Field(..., description="challenge_generation | explanation_analysis | adaptive_hint | personalized_feedback | ai_assist")
    prompt: str = Field(..., min_length=1)
    context: dict[str, Any] = Field(default_factory=dict)


@app.get("/health")
def health() -> dict[str, Any]:
    return {"ok": wrapper.mode != "UNAVAILABLE", "mode": wrapper.mode}


@app.get("/info")
def info() -> dict[str, Any]:
    return wrapper.get_status()


@app.post("/generate")
def generate(req: GenerateRequest) -> dict[str, Any]:
    try:
        return wrapper.generate(task=req.task, prompt=req.prompt, context=req.context)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
