"""Proxy service communicating with the separate MiniMind FastAPI process.

Implements:
- Honest CONNECTED / SIMULATED / UNAVAILABLE detection
- Strict Pydantic JSON schema validation for generated challenges
- Automatic fallback to the vetted challenge bank on weak/invalid MiniMind JSON
"""

from __future__ import annotations

import json
import time
import uuid
from datetime import datetime, timezone
from typing import Any

import httpx
from pydantic import ValidationError

from app.challenge_bank import VETTED_CHALLENGES, find_comparable_challenge
from app.config import settings
from app.database import execute, parse_json_col
from app.schemas import GeneratedChallengeSchema


def _call_minimind(endpoint: str, method: str = "GET", payload: dict[str, Any] | None = None) -> tuple[dict[str, Any] | None, str, float | None]:
    url = f"{settings.MINIMIND_SERVICE_URL}{endpoint}"
    t0 = time.perf_counter()
    try:
        with httpx.Client(timeout=settings.MINIMIND_TIMEOUT_SECONDS) as client:
            if method == "POST":
                resp = client.post(url, json=payload or {})
            else:
                resp = client.get(url)
            latency_ms = round((time.perf_counter() - t0) * 1000.0, 2)
            if resp.status_code >= 400:
                return None, "UNAVAILABLE", latency_ms
            data = resp.json()
            mode = str(data.get("mode") or data.get("model_mode") or "SIMULATED")
            return data, mode, latency_ms
    except Exception:
        return None, "UNAVAILABLE", None


def get_minimind_lab_status() -> dict[str, Any]:
    info, mode, latency_ms = _call_minimind("/info", method="GET")
    if info is None:
        return {
            "name": "MiniMind-26M / MiniMind-104M (github.com/jingyaogong/minimind)",
            "mode": "UNAVAILABLE",
            "service_url": settings.MINIMIND_SERVICE_URL,
            "checkpoint": {"value": "service unreachable", "source": "measured"},
            "parameters": {"value": "~26M (Small) / ~104M (Medium) target", "source": "placeholder"},
            "fine_tuning_status": {"value": "not run", "source": "placeholder"},
            "dataset_info": {
                "path": "model/data/edu_assessment_lora_template.jsonl",
                "template_examples": 5,
                "source": "placeholder",
            },
            "training_config": {
                "method": "LoRA (q_proj, k_proj, v_proj, o_proj)",
                "lora_rank": 8,
                "lora_alpha": 16,
                "learning_rate": 2e-4,
                "epochs": 3,
                "source": "placeholder",
            },
            "metrics": {
                "eval_loss": {"value": "not measured", "source": "placeholder"},
                "json_schema_pass_rate": {"value": "not measured", "source": "placeholder"},
                "perplexity": {"value": "not measured", "source": "placeholder"},
            },
            "latency_ms": {"value": "not measured", "source": "placeholder"},
            "note": "Start the separate MiniMind service on port 8001 (`uvicorn app:app --port 8001` inside /model) for SIMULATED or CONNECTED mode.",
        }
    info["service_url"] = settings.MINIMIND_SERVICE_URL
    info["roundtrip_probe_ms"] = {"value": latency_ms, "source": "measured"}
    return info


def generate_validated_challenge(
    language: str,
    difficulty: str,
    variant_role: str,
    pair_group_id: str | None = None,
    topic_focus: str | None = None,
) -> dict[str, Any]:
    prompt = (
        f"Generate a {difficulty} {language} coding challenge for {variant_role} assessment"
        + (f" focusing on {topic_focus}" if topic_focus else "")
        + " with strict JSON schema {title, language, difficulty, statement, constraints, starter_code, tests, skill_tags}."
    )
    raw_resp, mode, latency_ms = _call_minimind(
        "/generate",
        method="POST",
        payload={
            "task": "challenge_generation",
            "prompt": prompt,
            "context": {"language": language, "difficulty": difficulty, "variant_role": variant_role},
        },
    )

    schema_validated = False
    fallback_used = True
    validation_note = "MiniMind unavailable; served from vetted challenge bank."

    if raw_resp is not None:
        raw_text = str(raw_resp.get("raw_output", ""))
        try:
            candidate = json.loads(raw_text)
            validated = GeneratedChallengeSchema.model_validate(candidate)
            schema_validated = True
            fallback_used = False
            validation_note = "MiniMind output passed strict Pydantic JSON schema validation."
            challenge = validated.model_dump()
            challenge_id = f"chl-gen-{uuid.uuid4().hex[:8]}"
            pg_id = pair_group_id or f"pair-gen-{uuid.uuid4().hex[:8]}"
            now_iso = datetime.now(timezone.utc).isoformat()
            execute(
                """
                INSERT INTO challenges (
                    id, title, language, difficulty, pair_group_id, variant_role,
                    statement, constraints, starter_code, tests_json, rubric_concepts_json,
                    skill_tags_json, source_mode, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    challenge_id,
                    challenge["title"],
                    challenge["language"],
                    challenge["difficulty"],
                    pg_id,
                    variant_role,
                    challenge["statement"],
                    json.dumps(challenge["constraints"]),
                    challenge["starter_code"],
                    json.dumps(challenge["tests"]),
                    json.dumps(challenge.get("rubric_concepts", [])),
                    json.dumps(challenge["skill_tags"]),
                    f"minimind_{mode.lower()}",
                    now_iso,
                ),
            )
            challenge["id"] = challenge_id
            challenge["pair_group_id"] = pg_id
            challenge["variant_role"] = variant_role
            challenge["model_mode"] = mode
            challenge["schema_validated"] = schema_validated
            challenge["fallback_used"] = fallback_used
            challenge["validation_note"] = validation_note
            challenge["latency_ms"] = latency_ms
            return challenge
        except (json.JSONDecodeError, ValidationError):
            validation_note = (
                f"MiniMind ({mode}) output failed strict JSON schema validation; "
                "safely fell back to vetted comparable challenge bank."
            )

    # Vetted fallback challenge bank (guarantees valid runnable tests and paired skill tags)
    template = find_comparable_challenge(
        language=language,
        difficulty=difficulty,
        variant_role=variant_role,
        pair_group_id=pair_group_id,
    )
    return {
        **template,
        "model_mode": mode,
        "schema_validated": schema_validated,
        "fallback_used": fallback_used,
        "validation_note": validation_note,
        "latency_ms": latency_ms,
    }


def get_minimind_explanation_text(
    language: str,
    covered_concepts: list[str],
    missing_concepts: list[str],
    explanation_text: str,
) -> dict[str, Any]:
    resp, mode, latency_ms = _call_minimind(
        "/generate",
        method="POST",
        payload={
            "task": "explanation_analysis",
            "prompt": explanation_text,
            "context": {
                "language": language,
                "covered_concepts": covered_concepts,
                "missing_concepts": missing_concepts,
            },
        },
    )
    if resp and resp.get("raw_output"):
        try:
            parsed = json.loads(resp["raw_output"])
            return {
                "feedback_text": parsed.get("feedback", ""),
                "follow_up_questions": parsed.get("follow_up_questions", []),
                "model_mode": mode,
                "latency_ms": latency_ms,
            }
        except json.JSONDecodeError:
            pass

    if missing_concepts:
        fb = (
            f"Deterministic analysis ({mode} coach unavailable): You covered "
            f"{', '.join(covered_concepts) or 'basic steps'}. Next, explicitly address: {', '.join(missing_concepts[:3])}."
        )
    else:
        fb = f"Deterministic analysis ({mode} coach unavailable): All rubric concepts are represented cleanly."
    return {
        "feedback_text": fb,
        "follow_up_questions": [],
        "model_mode": mode,
        "latency_ms": latency_ms,
    }


def get_adaptive_hint(
    challenge: dict[str, Any],
    level: int,
    current_code: str,
    failing_summary: str,
) -> dict[str, Any]:
    resp, mode, latency_ms = _call_minimind(
        "/generate",
        method="POST",
        payload={
            "task": "adaptive_hint",
            "prompt": f"Level {level} hint for {challenge['title']}. Code length: {len(current_code)}. Failing: {failing_summary}",
            "context": {
                "language": challenge["language"],
                "level": level,
            },
        },
    )
    if resp and resp.get("raw_output"):
        try:
            parsed = json.loads(resp["raw_output"])
            return {
                "level": level,
                "hint": parsed.get("hint", ""),
                "includes_full_solution": False,
                "model_mode": mode,
                "latency_ms": latency_ms,
            }
        except json.JSONDecodeError:
            pass

    # Deterministic progressive fallback hints (never full answer)
    concepts = parse_json_col(challenge.get("rubric_concepts_json"), challenge.get("rubric_concepts", []))
    c1 = concepts[0] if len(concepts) > 0 else "core iteration"
    c2 = concepts[1] if len(concepts) > 1 else "boundary condition"
    fallback_hints = {
        1: f"Level 1 (Concept): Re-read the constraints for '{challenge['title']}' and identify how `{c1}` drives your solution.",
        2: f"Level 2 (Structure): Outline your {challenge['language']} logic into input checks (`{c2}`), main pass, and return format before editing code.",
        3: f"Level 3 (Targeted Check): Inspect edge inputs (empty input, duplicates, boundary equalities). Ensure your return type matches the expected output exactly.",
    }
    return {
        "level": level,
        "hint": fallback_hints.get(level, fallback_hints[1]),
        "includes_full_solution": False,
        "model_mode": mode,
        "latency_ms": latency_ms,
    }


def get_personalized_feedback(
    gap: float | None,
    weak_topics: list[str],
    mistake_explanations: list[str],
) -> dict[str, Any]:
    resp, mode, latency_ms = _call_minimind(
        "/generate",
        method="POST",
        payload={
            "task": "personalized_feedback",
            "prompt": f"Generate personalized learning plan for gap={gap}, weak_topics={weak_topics}",
            "context": {
                "gap": gap if gap is not None else 0.0,
                "weak_topics": weak_topics,
                "mistake_explanations": mistake_explanations,
            },
        },
    )
    if resp and resp.get("raw_output"):
        try:
            parsed = json.loads(resp["raw_output"])
            return {
                **parsed,
                "model_mode": mode,
                "latency_ms": latency_ms,
            }
        except json.JSONDecodeError:
            pass

    return {
        "summary": (
            f"Feedback ({mode}): Focus on closing any independent implementation gaps by tracing edge cases before coding."
        ),
        "mistake_explanations": mistake_explanations or ["Check boundary conditions and expected output types."],
        "recommended_topics": weak_topics or ["Independent dry-run tracing", "Edge-case testing"],
        "learning_plan": [
            "Review failing test cases and trace variable state on paper.",
            "Solve a comparable independent variant without hints.",
            "Complete scheduled spaced re-test reviews.",
        ],
        "model_mode": mode,
        "latency_ms": latency_ms,
    }


def run_ai_assist_chat(
    challenge: dict[str, Any],
    message: str,
    current_code: str,
) -> dict[str, Any]:
    resp, mode, latency_ms = _call_minimind(
        "/generate",
        method="POST",
        payload={
            "task": "ai_assist",
            "prompt": message,
            "context": {
                "language": challenge["language"],
                "challenge_title": challenge["title"],
                "user_message": message,
                "code_len": len(current_code),
            },
        },
    )
    if resp and resp.get("raw_output"):
        return {
            "reply": resp["raw_output"],
            "model_mode": mode,
            "latency_ms": latency_ms,
        }

    concepts = parse_json_col(challenge.get("rubric_concepts_json"), challenge.get("rubric_concepts", []))
    return {
        "reply": (
            f"[Fallback Assistant — MiniMind {mode}] For '{challenge['title']}' ({challenge['language']}): "
            f"Consider key concepts ({', '.join(concepts[:3]) or 'constraints'}). "
            f"In response to '{message[:80]}', verify your base/empty case first, then build the core transformation cleanly."
        ),
        "model_mode": mode,
        "latency_ms": latency_ms,
    }
