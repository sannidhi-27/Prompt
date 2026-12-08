"""Institution Admin Dashboard routes."""

from __future__ import annotations

from fastapi import APIRouter, Depends

from app.database import fetch_all, parse_json_col
from app.security import require_admin
from app.services.skill_intelligence import compute_student_intelligence

router = APIRouter(prefix="/api/admin", tags=["Institution Admin"])


@router.get("/overview")
def admin_overview(admin: dict = Depends(require_admin)) -> dict:
    students = fetch_all(
        "SELECT id, email, full_name, institution, cohort, created_at FROM users WHERE role = 'student' ORDER BY created_at ASC"
    )
    attempts = fetch_all(
        "SELECT a.*, c.language FROM assessment_attempts a JOIN challenges c ON c.id = a.challenge_id"
    )

    student_summaries = []
    gap_buckets = {"insufficient_data": 0, "aligned_capability": 0, "moderate_gap_observed": 0, "significant_gap_observed": 0, "independent_strength": 0}

    for s in students:
        intel = compute_student_intelligence(s["id"])
        status_label = intel["gap_summary"]["status_label"]
        gap_buckets[status_label] = gap_buckets.get(status_label, 0) + 1
        student_summaries.append(
            {
                "id": s["id"],
                "full_name": s["full_name"],
                "email": s["email"],
                "cohort": s["cohort"],
                "overall_capability_score": intel["overall_capability_score"],
                "ai_assisted_avg": intel["ai_assisted_avg"],
                "independent_avg": intel["independent_avg"],
                "retention_avg": intel["retention_avg"],
                "matched_pairs_count": intel["gap_summary"]["matched_pairs_count"],
                "average_gap": intel["gap_summary"]["average_gap"],
                "gap_status": status_label,
                "total_attempts": intel["total_attempts"],
                "ml_gap_risk": intel["ml_prediction"]["gap_risk_label"],
            }
        )

    lang_counts: dict[str, int] = {}
    for a in attempts:
        lang = a["language"]
        lang_counts[lang] = lang_counts.get(lang, 0) + 1

    avg_cap = round(
        sum(st["overall_capability_score"] for st in student_summaries) / max(1, len(student_summaries)),
        2,
    )
    avg_ind = round(
        sum(st["independent_avg"] for st in student_summaries) / max(1, len(student_summaries)),
        2,
    )

    return {
        "institution": admin["institution"],
        "total_students": len(students),
        "total_attempts": len(attempts),
        "cohort_capability_avg": avg_cap,
        "cohort_independent_avg": avg_ind,
        "gap_distribution": [
            {"status": k, "count": v} for k, v in gap_buckets.items()
        ],
        "language_activity": [
            {"language": k, "attempts": v} for k, v in lang_counts.items()
        ],
        "students": student_summaries,
    }


@router.get("/challenges")
def admin_challenges(admin: dict = Depends(require_admin)) -> dict:
    rows = fetch_all("SELECT id, title, language, difficulty, pair_group_id, variant_role, skill_tags_json, source_mode FROM challenges")
    for r in rows:
        r["skill_tags"] = parse_json_col(r.pop("skill_tags_json"), [])
    return {"challenges": rows}
