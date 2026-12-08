"""Skill Intelligence Engine:
- Matched AI-Assisted vs Independent pairs & AI Dependency Gap (>= 3 pairs guardrail)
- 5 Capability Dimensions (programming, conceptual_understanding, logical_reasoning, independent_problem_solving, retention)
- scikit-learn ML inference integration from real DB records
- Verifiable Skill Passport computation & persistence
"""

from __future__ import annotations

import json
import statistics
import sys
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from app.database import execute, fetch_all, fetch_one, parse_json_col
from app.services.bkt import get_user_skill_mastery

# Make root /ml importable from backend
ROOT_DIR = Path(__file__).resolve().parents[3]
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from ml.predict import get_training_metrics, predict_learner_profile  # noqa: E402


DIFFICULTY_NUM = {"beginner": 1, "intermediate": 2, "advanced": 3}


def compute_matched_pairs(attempts: list[dict[str, Any]]) -> list[dict[str, Any]]:
    by_pair: dict[str, dict[str, list[dict[str, Any]]]] = {}
    for att in attempts:
        pg = att["pair_group_id"]
        mode = att["mode"]
        if mode not in ("ai_assisted", "independent"):
            continue
        by_pair.setdefault(pg, {"ai_assisted": [], "independent": []})
        by_pair[pg][mode].append(att)

    pairs: list[dict[str, Any]] = []
    for pg, buckets in by_pair.items():
        if buckets["ai_assisted"] and buckets["independent"]:
            # Use latest attempt of each mode in the matched pair
            ai_att = sorted(buckets["ai_assisted"], key=lambda x: x["created_at"])[-1]
            ind_att = sorted(buckets["independent"], key=lambda x: x["created_at"])[-1]
            ai_score = float(ai_att["overall_score"])
            ind_score = float(ind_att["overall_score"])
            gap = round(ai_score - ind_score, 2)
            pairs.append(
                {
                    "pair_group_id": pg,
                    "challenge_title_ai": ai_att.get("challenge_title", pg),
                    "challenge_title_ind": ind_att.get("challenge_title", pg),
                    "language": ai_att.get("language", "python"),
                    "difficulty": ai_att.get("difficulty", "beginner"),
                    "ai_assisted_score": round(ai_score, 2),
                    "independent_score": round(ind_score, 2),
                    "gap": gap,
                    "ai_attempt_id": ai_att["id"],
                    "ind_attempt_id": ind_att["id"],
                    "paired_at": max(ai_att["created_at"], ind_att["created_at"]),
                }
            )
    pairs.sort(key=lambda p: p["paired_at"])
    return pairs


def evaluate_gap_status(pairs: list[dict[str, Any]]) -> dict[str, Any]:
    count = len(pairs)
    if count == 0:
        return {
            "matched_pairs_count": 0,
            "minimum_pairs_required": 3,
            "sufficient_evidence": False,
            "average_gap": None,
            "status_label": "insufficient_data",
            "display_message": "Complete at least 3 matched AI-assisted & independent pairs before interpreting any skill transfer gap.",
            "confidence": "none",
        }

    gaps = [p["gap"] for p in pairs]
    avg_gap = round(sum(gaps) / count, 2)

    if count < 3:
        return {
            "matched_pairs_count": count,
            "minimum_pairs_required": 3,
            "sufficient_evidence": False,
            "average_gap": avg_gap,
            "status_label": "insufficient_data",
            "display_message": (
                f"Preliminary observation across {count}/3 required comparable pairs (mean difference {avg_gap:+.1f} pts). "
                "At least 3 comparable pairs are required before reporting a reliable capability gap."
            ),
            "confidence": "low",
        }

    stdev = statistics.pstdev(gaps) if count > 1 else 0.0
    confidence = "high" if count >= 4 and stdev < 14.0 else "moderate"

    if avg_gap >= 22.0:
        status_label = "significant_gap_observed"
        msg = f"Substantial transfer gap observed across {count} comparable pairs (mean {avg_gap:+.1f} pts)."
    elif avg_gap >= 10.0:
        status_label = "moderate_gap_observed"
        msg = f"Moderate transfer gap observed across {count} comparable pairs (mean {avg_gap:+.1f} pts)."
    elif avg_gap <= -5.0:
        status_label = "independent_strength"
        msg = f"Independent performance equals or exceeds AI-assisted scores across {count} pairs ({avg_gap:+.1f} pts)."
    else:
        status_label = "aligned_capability"
        msg = f"Well-aligned AI-assisted and independent capability across {count} comparable pairs ({avg_gap:+.1f} pts)."

    return {
        "matched_pairs_count": count,
        "minimum_pairs_required": 3,
        "sufficient_evidence": True,
        "average_gap": avg_gap,
        "status_label": status_label,
        "display_message": msg,
        "confidence": confidence,
    }


def compute_student_intelligence(user_id: str) -> dict[str, Any]:
    attempts = fetch_all(
        """
        SELECT a.*, c.title AS challenge_title, c.language, c.difficulty, c.skill_tags_json
        FROM assessment_attempts a
        JOIN challenges c ON c.id = a.challenge_id
        WHERE a.user_id = ?
        ORDER BY a.created_at ASC
        """,
        (user_id,),
    )
    mastery_rows = get_user_skill_mastery(user_id)
    pairs = compute_matched_pairs(attempts)
    gap_summary = evaluate_gap_status(pairs)

    ai_scores = [float(a["overall_score"]) for a in attempts if a["mode"] == "ai_assisted"]
    ind_scores = [float(a["overall_score"]) for a in attempts if a["mode"] in ("independent", "retention")]
    all_code = [float(a["code_score"]) for a in attempts]
    all_expl = [float(a["explanation_score"]) for a in attempts]

    avg_ai = round(sum(ai_scores) / len(ai_scores), 2) if ai_scores else 0.0
    avg_ind = round(sum(ind_scores) / len(ind_scores), 2) if ind_scores else 0.0
    avg_code = round(sum(all_code) / len(all_code), 2) if all_code else 0.0
    avg_expl = round(sum(all_expl) / len(all_expl), 2) if all_expl else 0.0

    # Retention score from spaced mastery or retention attempts
    ret_scores = [float(m["effective_retention"]) for m in mastery_rows]
    avg_retention = round(sum(ret_scores) / len(ret_scores), 2) if ret_scores else (avg_ind if ind_scores else 0.0)

    overall_capability = round(
        0.55 * (avg_ind if ind_scores else avg_code) + 0.25 * avg_expl + 0.20 * avg_retention,
        2,
    ) if attempts else 0.0

    # 5 Capability Dimensions
    hint_penalty = (sum(int(a["hints_used"]) for a in attempts) / max(1, len(attempts))) * 3.0
    logical_reasoning = round(max(0.0, min(100.0, 0.55 * avg_code + 0.45 * avg_expl - hint_penalty)), 2) if attempts else 0.0
    dimensions = [
        {"dimension": "Programming", "score": avg_code},
        {"dimension": "Conceptual Understanding", "score": avg_expl},
        {"dimension": "Logical Reasoning", "score": logical_reasoning},
        {"dimension": "Independent Problem-Solving", "score": avg_ind},
        {"dimension": "Retention", "score": avg_retention},
    ]

    # Build real-DB feature vector for scikit-learn predictor
    latest_diff = DIFFICULTY_NUM.get(attempts[-1]["difficulty"], 2) if attempts else 1
    prior_perf = round(sum(float(a["overall_score"]) for a in attempts[:-1]) / max(1, len(attempts) - 1), 2) if len(attempts) > 1 else overall_capability
    avg_dur = int(sum(int(a["duration_sec"]) for a in attempts) / max(1, len(attempts))) if attempts else 300
    avg_hints = round(sum(int(a["hints_used"]) for a in attempts) / max(1, len(attempts)), 2) if attempts else 0.0

    features = {
        "ai_assisted_score": avg_ai if ai_scores else overall_capability,
        "independent_score": avg_ind if ind_scores else overall_capability,
        "code_correctness": avg_code,
        "explanation_score": avg_expl,
        "difficulty_level": latest_diff,
        "prior_performance": prior_perf,
        "retention_score": avg_retention,
        "attempt_duration_sec": avg_dur,
        "hint_count": avg_hints,
    }
    ml_output = predict_learner_profile(features)

    growth_timeline = [
        {
            "attempt_id": a["id"],
            "date": a["created_at"][:10],
            "label": f"{a['challenge_title'][:18]} ({'AI' if a['mode']=='ai_assisted' else 'IND'})",
            "mode": a["mode"],
            "overall_score": round(float(a["overall_score"]), 2),
            "code_score": round(float(a["code_score"]), 2),
            "explanation_score": round(float(a["explanation_score"]), 2),
        }
        for a in attempts
    ]

    return {
        "overall_capability_score": overall_capability,
        "ai_assisted_avg": avg_ai,
        "independent_avg": avg_ind,
        "retention_avg": avg_retention,
        "total_attempts": len(attempts),
        "gap_summary": gap_summary,
        "matched_pairs": pairs,
        "dimensions": dimensions,
        "skill_mastery": mastery_rows,
        "growth_timeline": growth_timeline,
        "ml_features": features,
        "ml_prediction": ml_output,
        "ml_training_metrics": get_training_metrics(),
        "recent_attempts": list(reversed(attempts[-10:])),
    }


def persist_ml_and_passport(user_id: str) -> dict[str, Any]:
    intel = compute_student_intelligence(user_id)
    now_iso = datetime.now(timezone.utc).isoformat()
    ml_pred = intel["ml_prediction"]

    execute(
        """
        INSERT INTO ml_predictions (
            id, user_id, features_json, next_performance_estimate, personalized_difficulty,
            gap_risk_label, recommended_topics_json, model_version, data_source_tag, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            f"mlp-{uuid.uuid4().hex[:10]}",
            user_id,
            json.dumps(intel["ml_features"]),
            ml_pred["next_performance_estimate"],
            ml_pred["personalized_difficulty"],
            ml_pred["gap_risk_label"],
            json.dumps(ml_pred["recommended_topics"]),
            ml_pred["model_version"],
            ml_pred["data_source_tag"],
            now_iso,
        ),
    )

    verified_skills = [
        {
            "skill_tag": m["skill_tag"],
            "mastery_pct": round(float(m["p_mastery"]) * 100.0, 1),
            "independent_attempts": int(m["independent_attempts_count"]),
            "retention_score": float(m["effective_retention"]),
            "verified": float(m["p_mastery"]) >= 0.60 and int(m["independent_attempts_count"]) >= 1,
        }
        for m in intel["skill_mastery"]
    ]

    existing_passport = fetch_one("SELECT * FROM skill_passports WHERE user_id = ?", (user_id,))
    if existing_passport:
        execute(
            """
            UPDATE skill_passports
            SET overall_capability_score = ?, independent_index = ?, retention_index = ?,
                verified_skills_json = ?, matched_pairs_count = ?, gap_status = ?, updated_at = ?
            WHERE user_id = ?
            """,
            (
                intel["overall_capability_score"],
                intel["independent_avg"],
                intel["retention_avg"],
                json.dumps(verified_skills),
                intel["gap_summary"]["matched_pairs_count"],
                intel["gap_summary"]["status_label"],
                now_iso,
                user_id,
            ),
        )
    else:
        code = f"SP2-{uuid.uuid4().hex[:8].upper()}"
        execute(
            """
            INSERT INTO skill_passports (
                id, user_id, verification_code, overall_capability_score, independent_index,
                retention_index, verified_skills_json, matched_pairs_count, gap_status, issued_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                f"pass-{uuid.uuid4().hex[:10]}",
                user_id,
                code,
                intel["overall_capability_score"],
                intel["independent_avg"],
                intel["retention_avg"],
                json.dumps(verified_skills),
                intel["gap_summary"]["matched_pairs_count"],
                intel["gap_summary"]["status_label"],
                now_iso,
                now_iso,
            ),
        )
    return intel
