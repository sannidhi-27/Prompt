"""AI Module routes behind /api/ai/* (proxying MiniMind + deterministic validation/rubric)."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException

from app.database import fetch_one, parse_json_col
from app.schemas import (
    AnalyzeExplanationRequest,
    AssistChatRequest,
    FeedbackRequest,
    GenerateChallengeRequest,
    HintRequest,
)
from app.security import get_current_user
from app.services.evaluator import evaluate_explanation_rubric
from app.services.minimind_proxy import (
    generate_validated_challenge,
    get_adaptive_hint,
    get_minimind_explanation_text,
    get_personalized_feedback,
    run_ai_assist_chat,
)
from app.services.skill_intelligence import compute_student_intelligence

router = APIRouter(prefix="/api/ai", tags=["AI Modules"])


@router.post("/generate-challenge")
def generate_challenge(req: GenerateChallengeRequest, user: dict = Depends(get_current_user)) -> dict:
    result = generate_validated_challenge(
        language=req.language,
        difficulty=req.difficulty,
        variant_role=req.variant_role,
        pair_group_id=req.pair_group_id,
        topic_focus=req.topic_focus,
    )
    return {"challenge": result}


@router.post("/analyze-explanation")
def analyze_explanation(req: AnalyzeExplanationRequest, user: dict = Depends(get_current_user)) -> dict:
    row = fetch_one("SELECT * FROM challenges WHERE id = ?", (req.challenge_id,))
    if not row:
        raise HTTPException(status_code=404, detail="Challenge not found.")
    concepts = parse_json_col(row["rubric_concepts_json"], [])
    rubric_eval = evaluate_explanation_rubric(
        explanation_text=req.explanation_text,
        rubric_concepts=concepts,
        code_pass_rate=req.code_pass_rate,
    )
    mm_text = get_minimind_explanation_text(
        language=row["language"],
        covered_concepts=rubric_eval["covered_concepts"],
        missing_concepts=rubric_eval["missing_concepts"],
        explanation_text=req.explanation_text,
    )
    return {
        **rubric_eval,
        "feedback_text": mm_text["feedback_text"],
        "follow_up_questions": mm_text["follow_up_questions"] or rubric_eval["follow_up_questions"],
        "model_mode": mm_text["model_mode"],
        "latency_ms": mm_text["latency_ms"],
    }


@router.post("/hint")
def adaptive_hint(req: HintRequest, user: dict = Depends(get_current_user)) -> dict:
    row = fetch_one("SELECT * FROM challenges WHERE id = ?", (req.challenge_id,))
    if not row:
        raise HTTPException(status_code=404, detail="Challenge not found.")
    return get_adaptive_hint(
        challenge=row,
        level=req.level,
        current_code=req.current_code,
        failing_summary=req.failing_test_summary,
    )


@router.post("/feedback")
def personalized_feedback(req: FeedbackRequest, user: dict = Depends(get_current_user)) -> dict:
    intel = compute_student_intelligence(user["id"])
    gap = intel["gap_summary"].get("average_gap")
    weak_topics = intel["ml_prediction"].get("recommended_topics", [])
    mistakes = [req.mistake_summary] if req.mistake_summary else []
    return get_personalized_feedback(gap=gap, weak_topics=weak_topics, mistake_explanations=mistakes)


@router.post("/assist")
def ai_assist(req: AssistChatRequest, user: dict = Depends(get_current_user)) -> dict:
    row = fetch_one("SELECT * FROM challenges WHERE id = ?", (req.challenge_id,))
    if not row:
        raise HTTPException(status_code=404, detail="Challenge not found.")
    return run_ai_assist_chat(challenge=row, message=req.message, current_code=req.current_code)
