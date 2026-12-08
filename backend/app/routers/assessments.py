"""Assessment execution, hybrid evaluation, and history routes."""

from __future__ import annotations

import json
import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException

from app.database import execute, fetch_all, fetch_one, parse_json_col
from app.schemas import RunTestsRequest, SubmitAssessmentRequest
from app.security import get_current_user
from app.services.bkt import update_bkt_and_retention
from app.services.evaluator import (
    evaluate_code_score,
    evaluate_explanation_rubric,
    evaluate_overall_assessment,
)
from app.services.minimind_proxy import (
    get_minimind_explanation_text,
    get_personalized_feedback,
)
from app.services.sandbox import run_code_against_tests
from app.services.skill_intelligence import persist_ml_and_passport

router = APIRouter(prefix="/api/assessments", tags=["Assessments"])


@router.post("/run-tests")
def run_tests(req: RunTestsRequest, user: dict = Depends(get_current_user)) -> dict:
    challenge = fetch_one("SELECT * FROM challenges WHERE id = ?", (req.challenge_id,))
    if not challenge:
        raise HTTPException(status_code=404, detail="Challenge not found.")
    tests = parse_json_col(challenge["tests_json"], [])
    result = run_code_against_tests(challenge["language"], req.code, tests)
    return {"test_run": result}


@router.post("/submit")
def submit_assessment(req: SubmitAssessmentRequest, user: dict = Depends(get_current_user)) -> dict:
    challenge = fetch_one("SELECT * FROM challenges WHERE id = ?", (req.challenge_id,))
    if not challenge:
        raise HTTPException(status_code=404, detail="Challenge not found.")

    tests = parse_json_col(challenge["tests_json"], [])
    rubric_concepts = parse_json_col(challenge["rubric_concepts_json"], [])
    skill_tags = parse_json_col(challenge["skill_tags_json"], [])

    # 1. Sandboxed code evaluation (deterministic)
    test_run = run_code_against_tests(challenge["language"], req.submitted_code, tests)
    code_score = evaluate_code_score(test_run)

    # 2. Deterministic explanation rubric + MiniMind qualitative text
    expl_eval = evaluate_explanation_rubric(
        explanation_text=req.explanation_text,
        rubric_concepts=rubric_concepts,
        code_pass_rate=test_run["pass_rate"],
    )
    mm_expl = get_minimind_explanation_text(
        language=challenge["language"],
        covered_concepts=expl_eval["covered_concepts"],
        missing_concepts=expl_eval["missing_concepts"],
        explanation_text=req.explanation_text,
    )
    expl_eval["feedback_text"] = mm_expl["feedback_text"]
    if mm_expl["follow_up_questions"]:
        expl_eval["follow_up_questions"] = mm_expl["follow_up_questions"]

    # 3. Overall hybrid score {value, components[], explanation}
    overall_score = evaluate_overall_assessment(code_score, expl_eval["score"])

    # 4. Personalized feedback
    failed_names = [t["name"] for t in test_run["tests"] if not t["passed"]]
    mistake_list = [f"Failed test '{n}' — verify edge conditions." for n in failed_names]
    if expl_eval["missing_concepts"]:
        mistake_list.append(
            f"Explanation omitted concepts: {', '.join(expl_eval['missing_concepts'][:3])}."
        )
    ai_feedback = get_personalized_feedback(
        gap=None,
        weak_topics=skill_tags,
        mistake_explanations=mistake_list,
    )

    attempt_id = f"att-{uuid.uuid4().hex[:10]}"
    now_iso = datetime.now(timezone.utc).isoformat()
    model_mode = mm_expl.get("model_mode", "SIMULATED")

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
            user["id"],
            challenge["id"],
            challenge["pair_group_id"],
            req.mode,
            req.submitted_code,
            req.explanation_text,
            overall_score["value"],
            code_score["value"],
            expl_eval["score"]["value"],
            json.dumps(overall_score),
            json.dumps(test_run),
            json.dumps(expl_eval),
            json.dumps(ai_feedback),
            req.hints_used if req.mode == "ai_assisted" else 0,
            req.ai_assist_count if req.mode == "ai_assisted" else 0,
            json.dumps(req.ai_chat_log if req.mode == "ai_assisted" else []),
            req.duration_sec,
            model_mode,
            now_iso,
        ),
    )

    # 5. Update BKT + Retention + ML Profile + Skill Passport
    bkt_updates = update_bkt_and_retention(
        user_id=user["id"],
        skill_tags=skill_tags,
        challenge_id=challenge["id"],
        attempt_id=attempt_id,
        overall_score=overall_score["value"],
        mode=req.mode,
        retention_review_id=req.retention_review_id,
    )
    updated_intel = persist_ml_and_passport(user["id"])

    # Look up comparable independent counterpart if user just finished AI-assisted
    comparable_counterpart = None
    if req.mode == "ai_assisted":
        comparable_counterpart = fetch_one(
            "SELECT id, title, language, difficulty, pair_group_id FROM challenges WHERE pair_group_id = ? AND variant_role = 'independent'",
            (challenge["pair_group_id"],),
        )

    return {
        "attempt_id": attempt_id,
        "challenge": {
            "id": challenge["id"],
            "title": challenge["title"],
            "language": challenge["language"],
            "difficulty": challenge["difficulty"],
            "pair_group_id": challenge["pair_group_id"],
        },
        "mode": req.mode,
        "overall_score": overall_score,
        "code_score": code_score,
        "explanation_score": expl_eval["score"],
        "test_run": test_run,
        "explanation_analysis": expl_eval,
        "ai_feedback": ai_feedback,
        "bkt_updates": bkt_updates,
        "comparable_independent_challenge": comparable_counterpart,
        "gap_summary": updated_intel["gap_summary"],
        "ml_prediction": updated_intel["ml_prediction"],
    }


@router.get("/history")
def assessment_history(user: dict = Depends(get_current_user)) -> dict:
    rows = fetch_all(
        """
        SELECT a.id, a.challenge_id, a.pair_group_id, a.mode, a.overall_score, a.code_score,
               a.explanation_score, a.hints_used, a.ai_assist_count, a.duration_sec, a.model_mode, a.created_at,
               c.title AS challenge_title, c.language, c.difficulty
        FROM assessment_attempts a
        JOIN challenges c ON c.id = a.challenge_id
        WHERE a.user_id = ?
        ORDER BY a.created_at DESC
        """,
        (user["id"],),
    )
    return {"attempts": rows}


@router.get("/{attempt_id}")
def get_attempt_report(attempt_id: str, user: dict = Depends(get_current_user)) -> dict:
    row = fetch_one(
        """
        SELECT a.*, c.title AS challenge_title, c.language, c.difficulty, c.statement, c.skill_tags_json
        FROM assessment_attempts a
        JOIN challenges c ON c.id = a.challenge_id
        WHERE a.id = ?
        """,
        (attempt_id,),
    )
    if not row:
        raise HTTPException(status_code=404, detail="Assessment report not found.")
    if row["user_id"] != user["id"] and user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Not authorized to view this report.")

    comparable = fetch_one(
        "SELECT id, title, language, difficulty, pair_group_id FROM challenges WHERE pair_group_id = ? AND variant_role = 'independent'",
        (row["pair_group_id"],),
    )

    return {
        "report": {
            "id": row["id"],
            "challenge_id": row["challenge_id"],
            "challenge_title": row["challenge_title"],
            "language": row["language"],
            "difficulty": row["difficulty"],
            "statement": row["statement"],
            "skill_tags": parse_json_col(row["skill_tags_json"], []),
            "pair_group_id": row["pair_group_id"],
            "mode": row["mode"],
            "submitted_code": row["submitted_code"],
            "explanation_text": row["explanation_text"],
            "overall_score": parse_json_col(row["score_breakdown_json"], {"value": row["overall_score"], "components": [], "explanation": ""}),
            "code_score_value": row["code_score"],
            "explanation_score_value": row["explanation_score"],
            "test_run": parse_json_col(row["test_results_json"], {}),
            "explanation_analysis": parse_json_col(row["explanation_analysis_json"], {}),
            "ai_feedback": parse_json_col(row["ai_feedback_json"], {}),
            "hints_used": row["hints_used"],
            "ai_assist_count": row["ai_assist_count"],
            "ai_chat_log": parse_json_col(row["ai_chat_log_json"], []),
            "duration_sec": row["duration_sec"],
            "model_mode": row["model_mode"],
            "created_at": row["created_at"],
            "comparable_independent_challenge": comparable if row["mode"] == "ai_assisted" else None,
        }
    }
