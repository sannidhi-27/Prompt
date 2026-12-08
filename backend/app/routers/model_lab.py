"""AI Model Lab routes: honest MiniMind status, measured vs placeholder telemetry, live benchmarks."""

from __future__ import annotations

import time
import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Depends

from app.database import execute, fetch_all
from app.security import get_current_user
from app.services.minimind_proxy import generate_validated_challenge, get_minimind_lab_status

router = APIRouter(prefix="/api/model-lab", tags=["AI Model Lab"])


@router.get("/status")
def model_lab_status() -> dict:
    status = get_minimind_lab_status()
    recent_runs = fetch_all(
        "SELECT * FROM model_benchmark_runs ORDER BY measured_at DESC LIMIT 5"
    )
    # Only report measured latency/schema rate if a benchmark run actually exists in DB
    if recent_runs:
        latest = recent_runs[0]
        status["latency_ms"] = {"value": latest["latency_ms"], "source": latest["source_tag"]}
        status["metrics"]["json_schema_pass_rate"] = {
            "value": latest["schema_valid_rate"],
            "source": latest["source_tag"],
        }
    return {
        "model_info": status,
        "recent_benchmarks": recent_runs,
    }


@router.post("/benchmark")
def run_live_benchmark(user: dict = Depends(get_current_user)) -> dict:
    t0 = time.perf_counter()
    sample = generate_validated_challenge(
        language="python",
        difficulty="beginner",
        variant_role="ai_assisted",
    )
    elapsed_ms = round((time.perf_counter() - t0) * 1000.0, 2)
    schema_rate = 100.0 if sample.get("schema_validated") else 0.0
    mode = str(sample.get("model_mode", "UNAVAILABLE"))

    run_id = f"bench-{uuid.uuid4().hex[:10]}"
    now_iso = datetime.now(timezone.utc).isoformat()
    sample_in = "Generate Python beginner challenge JSON {title, statement, constraints, starter_code, tests, skill_tags}"
    sample_out = f"title={sample.get('title')} | mode={mode} | fallback_used={sample.get('fallback_used')} | note={sample.get('validation_note')}"

    execute(
        """
        INSERT INTO model_benchmark_runs (
            id, model_name, checkpoint, mode, latency_ms, schema_valid_rate,
            sample_input, sample_output, source_tag, measured_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'measured', ?)
        """,
        (
            run_id,
            "MiniMind-26M / MiniMind-104M",
            "none (SIMULATED)" if mode != "CONNECTED" else "configured checkpoint",
            mode,
            elapsed_ms,
            schema_rate,
            sample_in,
            sample_out,
            now_iso,
        ),
    )

    return {
        "benchmark": {
            "id": run_id,
            "mode": mode,
            "latency_ms": elapsed_ms,
            "schema_valid_rate": schema_rate,
            "fallback_used": sample.get("fallback_used"),
            "sample_input": sample_in,
            "sample_output": sample_out,
            "source_tag": "measured",
            "measured_at": now_iso,
        }
    }
