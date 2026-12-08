"""Student intelligence routes: Dashboard, Skill Gap, Retention, Roadmap, and Skill Passport."""

from __future__ import annotations

import uuid
from datetime import datetime, timedelta, timezone
from fastapi import APIRouter, Depends, HTTPException

from app.database import execute, fetch_all, fetch_one, parse_json_col
from app.security import get_current_user
from app.services.bkt import get_user_skill_mastery
from app.services.skill_intelligence import compute_student_intelligence, persist_ml_and_passport

router = APIRouter(prefix="/api", tags=["Skill Intelligence"])


@router.get("/dashboard")
def get_dashboard(user: dict = Depends(get_current_user)) -> dict:
    intel = compute_student_intelligence(user["id"])
    due_reviews = fetch_all(
        """
        SELECT r.*, c.title AS challenge_title, c.language, c.difficulty
        FROM retention_reviews r
        JOIN challenges c ON c.id = r.challenge_id
        WHERE r.user_id = ? AND r.status IN ('due', 'upcoming')
        ORDER BY r.scheduled_for ASC
        """,
        (user["id"],),
    )
    next_challenge = _pick_recommended_challenge(user["id"], intel["ml_prediction"]["personalized_difficulty"])
    return {
        "user": user,
        "overall_capability_score": intel["overall_capability_score"],
        "ai_assisted_avg": intel["ai_assisted_avg"],
        "independent_avg": intel["independent_avg"],
        "retention_avg": intel["retention_avg"],
        "total_attempts": intel["total_attempts"],
        "gap_summary": intel["gap_summary"],
        "matched_pairs": intel["matched_pairs"],
        "dimensions": intel["dimensions"],
        "skill_mastery": intel["skill_mastery"],
        "growth_timeline": intel["growth_timeline"],
        "ml_prediction": intel["ml_prediction"],
        "recent_attempts": intel["recent_attempts"],
        "due_reviews": due_reviews,
        "recommended_next_challenge": next_challenge,
    }


@router.get("/skill-gap")
def get_skill_gap(user: dict = Depends(get_current_user)) -> dict:
    intel = compute_student_intelligence(user["id"])
    return {
        "gap_summary": intel["gap_summary"],
        "matched_pairs": intel["matched_pairs"],
        "dimensions": intel["dimensions"],
        "ai_assisted_avg": intel["ai_assisted_avg"],
        "independent_avg": intel["independent_avg"],
        "ml_prediction": intel["ml_prediction"],
        "guardrail_policy": {
            "minimum_pairs_required": 3,
            "accusatory_labels_disabled": True,
            "formula": "AI Dependency Gap = AI-Assisted Score − Independent Score (per matched pair)",
        },
    }


@router.get("/retention")
def get_retention(user: dict = Depends(get_current_user)) -> dict:
    mastery = get_user_skill_mastery(user["id"])
    reviews = fetch_all(
        """
        SELECT r.*, c.title AS challenge_title, c.language, c.difficulty
        FROM retention_reviews r
        JOIN challenges c ON c.id = r.challenge_id
        WHERE r.user_id = ?
        ORDER BY CASE r.status WHEN 'due' THEN 0 WHEN 'upcoming' THEN 1 ELSE 2 END, r.scheduled_for ASC
        """,
        (user["id"],),
    )
    avg_ret = round(sum(float(m["effective_retention"]) for m in mastery) / len(mastery), 2) if mastery else 0.0
    return {
        "retention_index": avg_ret,
        "skill_mastery": mastery,
        "reviews": reviews,
    }


@router.post("/retention/schedule")
def schedule_retention_retest(skill_tag: str, challenge_id: str, user: dict = Depends(get_current_user)) -> dict:
    if not fetch_one("SELECT id FROM challenges WHERE id = ?", (challenge_id,)):
        raise HTTPException(status_code=404, detail="Challenge not found.")
    rid = f"ret-{uuid.uuid4().hex[:10]}"
    now_iso = datetime.now(timezone.utc).isoformat()
    execute(
        """
        INSERT INTO retention_reviews (
            id, user_id, skill_tag, challenge_id, attempt_id, scheduled_for,
            completed_at, retention_score, interval_days, status
        ) VALUES (?, ?, ?, ?, NULL, ?, NULL, NULL, 1, 'due')
        """,
        (rid, user["id"], skill_tag, challenge_id, now_iso),
    )
    return {"review_id": rid, "status": "due"}


@router.get("/roadmap")
def get_roadmap(user: dict = Depends(get_current_user)) -> dict:
    intel = compute_student_intelligence(user["id"])
    ml_pred = intel["ml_prediction"]
    rec_diff = ml_pred["personalized_difficulty"]
    weak_dim = ml_pred["primary_weak_dimension"]
    next_challenge = _pick_recommended_challenge(user["id"], rec_diff)

    milestones = [
        {
            "step": 1,
            "title": f"Target Weak Dimension: {weak_dim.replace('_', ' ').title()}",
            "status": "active",
            "detail": ml_pred["recommended_topics"][0] if ml_pred["recommended_topics"] else "Practice independent tracing",
            "target_challenge_id": next_challenge["id"] if next_challenge else None,
            "target_challenge_title": next_challenge["title"] if next_challenge else None,
        },
        {
            "step": 2,
            "title": "Close Matched AI-to-Independent Pairs (>= 3 pairs)",
            "status": "completed" if intel["gap_summary"]["sufficient_evidence"] else "in_progress",
            "detail": f"Currently {intel['gap_summary']['matched_pairs_count']}/3 comparable pairs completed.",
            "target_challenge_id": None,
            "target_challenge_title": None,
        },
        {
            "step": 3,
            "title": f"Advance to {rec_diff.title()} Independent Mastery",
            "status": "upcoming",
            "detail": f"ML next-performance estimate: {ml_pred['next_performance_estimate']}/100 ({ml_pred['data_source_tag']}).",
            "target_challenge_id": next_challenge["id"] if next_challenge else None,
            "target_challenge_title": next_challenge["title"] if next_challenge else None,
        },
    ]

    return {
        "ml_prediction": ml_pred,
        "recommended_topics": ml_pred["recommended_topics"],
        "personalized_difficulty": rec_diff,
        "recommended_challenge": next_challenge,
        "milestones": milestones,
        "skill_mastery": intel["skill_mastery"],
    }


@router.get("/passport")
def get_passport(user: dict = Depends(get_current_user)) -> dict:
    persist_ml_and_passport(user["id"])
    row = fetch_one("SELECT * FROM skill_passports WHERE user_id = ?", (user["id"],))
    if not row:
        raise HTTPException(status_code=404, detail="Skill Passport not initialized.")
    return {
        "passport": {
            "id": row["id"],
            "verification_code": row["verification_code"],
            "holder_name": user["full_name"],
            "holder_email": user["email"],
            "institution": user["institution"],
            "cohort": user["cohort"],
            "overall_capability_score": row["overall_capability_score"],
            "independent_index": row["independent_index"],
            "retention_index": row["retention_index"],
            "verified_skills": parse_json_col(row["verified_skills_json"], []),
            "matched_pairs_count": row["matched_pairs_count"],
            "gap_status": row["gap_status"],
            "issued_at": row["issued_at"],
            "updated_at": row["updated_at"],
        }
    }


@router.get("/passport/verify/{code}")
def verify_passport(code: str) -> dict:
    row = fetch_one(
        """
        SELECT p.*, u.full_name, u.institution, u.cohort
        FROM skill_passports p
        JOIN users u ON u.id = p.user_id
        WHERE p.verification_code = ?
        """,
        (code.strip().upper(),),
    )
    if not row:
        raise HTTPException(status_code=404, detail="Verification code not found.")
    return {
        "verified": True,
        "verification_code": row["verification_code"],
        "holder_name": row["full_name"],
        "institution": row["institution"],
        "cohort": row["cohort"],
        "overall_capability_score": row["overall_capability_score"],
        "independent_index": row["independent_index"],
        "retention_index": row["retention_index"],
        "verified_skills": parse_json_col(row["verified_skills_json"], []),
        "matched_pairs_count": row["matched_pairs_count"],
        "gap_status": row["gap_status"],
        "updated_at": row["updated_at"],
    }


def _pick_recommended_challenge(user_id: str, difficulty: str) -> dict | None:
    attempted_rows = fetch_all(
        "SELECT DISTINCT challenge_id FROM assessment_attempts WHERE user_id = ? AND mode = 'independent'",
        (user_id,),
    )
    done_ids = {r["challenge_id"] for r in attempted_rows}
    candidates = fetch_all(
        "SELECT id, title, language, difficulty, pair_group_id, variant_role, skill_tags_json FROM challenges WHERE variant_role = 'independent'"
    )
    # Prefer matching difficulty and unattempted
    for c in candidates:
        if c["id"] not in done_ids and c["difficulty"] == difficulty:
            c["skill_tags"] = parse_json_col(c.pop("skill_tags_json"), [])
            return c
    for c in candidates:
        if c["id"] not in done_ids:
            c["skill_tags"] = parse_json_col(c.pop("skill_tags_json"), [])
            return c
    if candidates:
        c = candidates[0]
        c["skill_tags"] = parse_json_col(c.pop("skill_tags_json"), [])
        return c
    return None
