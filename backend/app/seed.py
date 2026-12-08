"""Idempotent database seeding for SKILLPROOF 2.0."""

from __future__ import annotations

import json
import uuid
from datetime import datetime, timedelta, timezone

from app.challenge_bank import VETTED_CHALLENGES
from app.database import execute, fetch_one
from app.security import hash_password
from app.services.bkt import update_bkt_and_retention
from app.services.evaluator import (
    evaluate_code_score,
    evaluate_explanation_rubric,
    evaluate_overall_assessment,
)
from app.services.skill_intelligence import persist_ml_and_passport


def seed_database() -> None:
    now = datetime.now(timezone.utc)
    now_iso = now.isoformat()

    # 1. Seed vetted challenges
    for chl in VETTED_CHALLENGES:
        existing = fetch_one("SELECT id FROM challenges WHERE id = ?", (chl["id"],))
        if not existing:
            execute(
                """
                INSERT INTO challenges (
                    id, title, language, difficulty, pair_group_id, variant_role,
                    statement, constraints, starter_code, tests_json, rubric_concepts_json,
                    skill_tags_json, source_mode, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    chl["id"],
                    chl["title"],
                    chl["language"],
                    chl["difficulty"],
                    chl["pair_group_id"],
                    chl["variant_role"],
                    chl["statement"],
                    json.dumps(chl["constraints"]),
                    chl["starter_code"],
                    json.dumps(chl["tests"]),
                    json.dumps(chl["rubric_concepts"]),
                    json.dumps(chl["skill_tags"]),
                    chl["source_mode"],
                    now_iso,
                ),
            )

    # 2. Seed demo users
    demo_users = [
        (
            "usr-student-1",
            "student@skillproof.dev",
            "Aarav Nair",
            hash_password("skillproof2026"),
            "student",
            "SkillProof Engineering Institute",
            "CS-2026-A",
        ),
        (
            "usr-student-2",
            "maya@skillproof.dev",
            "Maya Chen",
            hash_password("skillproof2026"),
            "student",
            "SkillProof Engineering Institute",
            "CS-2026-A",
        ),
        (
            "usr-admin-1",
            "admin@skillproof.dev",
            "Dr. Elena Rostova",
            hash_password("admin2026"),
            "admin",
            "SkillProof Engineering Institute",
            "FACULTY",
        ),
    ]
    for uid, email, name, pw_hash, role, inst, cohort in demo_users:
        if not fetch_one("SELECT id FROM users WHERE id = ?", (uid,)):
            execute(
                """
                INSERT INTO users (id, email, full_name, password_hash, role, institution, cohort, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (uid, email, name, pw_hash, role, inst, cohort, now_iso),
            )

    # 3. Seed realistic attempts only if none exist yet for usr-student-1
    if not fetch_one("SELECT id FROM assessment_attempts WHERE user_id = ?", ("usr-student-1",)):
        _seed_student_history("usr-student-1", now, include_third_pair=False)
    if not fetch_one("SELECT id FROM assessment_attempts WHERE user_id = ?", ("usr-student-2",)):
        _seed_student_history("usr-student-2", now, include_third_pair=True)


def _seed_attempt(
    user_id: str,
    challenge: dict,
    mode: str,
    passed_tests: int,
    explanation_text: str,
    hints_used: int,
    ai_assist_count: int,
    duration_sec: int,
    created_at: datetime,
) -> str:
    tests = challenge["tests"]
    total = len(tests)
    test_results = []
    for idx, t in enumerate(tests):
        ok = idx < passed_tests
        test_results.append(
            {
                "test_id": t["id"],
                "name": t["name"],
                "input_display": t.get("input_display", ""),
                "passed": ok,
                "expected": t.get("expected_display", str(t.get("expected"))),
                "actual": t.get("expected_display", str(t.get("expected"))) if ok else "mismatch",
                "stderr": "",
                "duration_ms": 14.2,
            }
        )
    test_run = {
        "language": challenge["language"],
        "total_tests": total,
        "passed_tests": passed_tests,
        "pass_rate": round((passed_tests / max(1, total)) * 100.0, 2),
        "compile_error": None,
        "tests": test_results,
    }
    code_score = evaluate_code_score(test_run)
    expl_eval = evaluate_explanation_rubric(
        explanation_text=explanation_text,
        rubric_concepts=challenge["rubric_concepts"],
        code_pass_rate=test_run["pass_rate"],
    )
    overall = evaluate_overall_assessment(code_score, expl_eval["score"])
    attempt_id = f"att-{uuid.uuid4().hex[:10]}"

    execute(
        """
        INSERT INTO assessment_attempts (
            id, user_id, challenge_id, pair_group_id, mode, submitted_code, explanation_text,
            overall_score, code_score, explanation_score, score_breakdown_json, test_results_json,
            explanation_analysis_json, ai_feedback_json, hints_used, ai_assist_count,
            ai_chat_log_json, duration_sec, model_mode, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            attempt_id,
            user_id,
            challenge["id"],
            challenge["pair_group_id"],
            mode,
            challenge["starter_code"],
            explanation_text,
            overall["value"],
            code_score["value"],
            expl_eval["score"]["value"],
            json.dumps(overall),
            json.dumps(test_run),
            json.dumps(expl_eval),
            json.dumps(
                {
                    "summary": "Seeded baseline evaluation record.",
                    "recommended_topics": ["Edge-case validation", "Complexity justification"],
                    "model_mode": "SIMULATED",
                }
            ),
            hints_used,
            ai_assist_count,
            json.dumps([]),
            duration_sec,
            "SIMULATED",
            created_at.isoformat(),
        ),
    )

    update_bkt_and_retention(
        user_id=user_id,
        skill_tags=challenge["skill_tags"],
        challenge_id=challenge["id"],
        attempt_id=attempt_id,
        overall_score=overall["value"],
        mode=mode,
    )
    return attempt_id


def _seed_student_history(user_id: str, now: datetime, include_third_pair: bool) -> None:
    by_id = {c["id"]: c for c in VETTED_CHALLENGES}

    # Pair 1: Java Intermediate
    _seed_attempt(
        user_id=user_id,
        challenge=by_id["chl-java-int-1-ai"],
        mode="ai_assisted",
        passed_tests=2,
        explanation_text="I used a loop and counter to check strictly greater values in O(n) time and O(1) space.",
        hints_used=1,
        ai_assist_count=2,
        duration_sec=280,
        created_at=now - timedelta(days=5),
    )
    _seed_attempt(
        user_id=user_id,
        challenge=by_id["chl-java-int-1-ind"],
        mode="independent",
        passed_tests=1,
        explanation_text="Used a loop accumulator to add elements below cap.",
        hints_used=0,
        ai_assist_count=0,
        duration_sec=410,
        created_at=now - timedelta(days=4),
    )

    # Pair 2: SQL Intermediate
    _seed_attempt(
        user_id=user_id,
        challenge=by_id["chl-sql-int-1-ai"],
        mode="ai_assisted",
        passed_tests=1,
        explanation_text="Used GROUP BY dept with HAVING AVG(salary) > 80000 and ORDER BY DESC for aggregation.",
        hints_used=1,
        ai_assist_count=1,
        duration_sec=240,
        created_at=now - timedelta(days=3),
    )
    _seed_attempt(
        user_id=user_id,
        challenge=by_id["chl-sql-int-1-ind"],
        mode="independent",
        passed_tests=1,
        explanation_text="Filtered rows with WHERE score >= 70, grouped by category, and applied HAVING COUNT(*) >= 2 with ORDER BY.",
        hints_used=0,
        ai_assist_count=0,
        duration_sec=310,
        created_at=now - timedelta(days=2),
    )

    if include_third_pair:
        _seed_attempt(
            user_id=user_id,
            challenge=by_id["chl-py-int-1-ai"],
            mode="ai_assisted",
            passed_tests=3,
            explanation_text="Used a dictionary hash map to check complement in O(n) time and handle duplicate index checks.",
            hints_used=1,
            ai_assist_count=2,
            duration_sec=260,
            created_at=now - timedelta(days=2),
        )
        _seed_attempt(
            user_id=user_id,
            challenge=by_id["chl-py-int-1-ind"],
            mode="independent",
            passed_tests=2,
            explanation_text="Stored earliest index in a dictionary hash map for O(n) lookup, missed one edge case.",
            hints_used=0,
            ai_assist_count=0,
            duration_sec=390,
            created_at=now - timedelta(days=1),
        )

    # Ensure at least one due spaced retention review exists for student dashboard
    if not fetch_one("SELECT id FROM retention_reviews WHERE user_id = ? AND status = 'due'", (user_id,)):
        execute(
            """
            INSERT INTO retention_reviews (
                id, user_id, skill_tag, challenge_id, attempt_id, scheduled_for,
                completed_at, retention_score, interval_days, status
            ) VALUES (?, ?, ?, ?, NULL, ?, NULL, NULL, 3, 'due')
            """,
            (
                f"ret-{uuid.uuid4().hex[:10]}",
                user_id,
                "arrays",
                "chl-java-int-1-ind",
                (now - timedelta(hours=6)).isoformat(),
            ),
        )

    persist_ml_and_passport(user_id)
