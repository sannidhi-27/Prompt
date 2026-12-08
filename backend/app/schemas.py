"""Pydantic schemas for SKILLPROOF 2.0 API requests, responses, and AI JSON validation."""

from __future__ import annotations

from typing import Any, Literal
from pydantic import BaseModel, Field, field_validator


class ScoreComponent(BaseModel):
    name: str
    weight: float
    raw_score: float
    weighted_contribution: float
    detail: str


class ScoreResult(BaseModel):
    value: float = Field(..., ge=0.0, le=100.0)
    components: list[ScoreComponent]
    explanation: str


class TestCaseSchema(BaseModel):
    id: str
    name: str
    input_display: str
    expected_display: str
    expected: Any
    call: str | None = None
    driver_call: str | None = None
    c_main_body: str | None = None
    cpp_main_body: str | None = None
    setup_sql: str | None = None


class GeneratedChallengeSchema(BaseModel):
    title: str = Field(..., min_length=4, max_length=120)
    language: Literal["python", "java", "c", "cpp", "sql"]
    difficulty: Literal["beginner", "intermediate", "advanced"]
    statement: str = Field(..., min_length=20)
    constraints: list[str] = Field(..., min_length=1)
    starter_code: str = Field(..., min_length=5)
    tests: list[TestCaseSchema] = Field(..., min_length=2)
    skill_tags: list[str] = Field(..., min_length=1)
    rubric_concepts: list[str] = Field(default_factory=list)

    @field_validator("skill_tags")
    @classmethod
    def normalize_tags(cls, value: list[str]) -> list[str]:
        return [v.strip().lower().replace(" ", "_") for v in value if v.strip()]


class RegisterRequest(BaseModel):
    email: str = Field(..., min_length=4)
    full_name: str = Field(..., min_length=2, max_length=80)
    password: str = Field(..., min_length=6, max_length=128)
    institution: str = Field(default="SkillProof Engineering Institute", max_length=120)
    cohort: str = Field(default="CS-2026-A", max_length=40)


class LoginRequest(BaseModel):
    email: str
    password: str


class GenerateChallengeRequest(BaseModel):
    language: Literal["python", "java", "c", "cpp", "sql"] = "python"
    difficulty: Literal["beginner", "intermediate", "advanced"] = "beginner"
    variant_role: Literal["ai_assisted", "independent"] = "ai_assisted"
    pair_group_id: str | None = None
    topic_focus: str | None = None


class AnalyzeExplanationRequest(BaseModel):
    challenge_id: str
    explanation_text: str = Field(..., min_length=1)
    code_pass_rate: float | None = Field(default=None, ge=0.0, le=100.0)


class HintRequest(BaseModel):
    challenge_id: str
    level: int = Field(default=1, ge=1, le=3)
    current_code: str = ""
    failing_test_summary: str = ""


class FeedbackRequest(BaseModel):
    attempt_id: str | None = None
    challenge_id: str | None = None
    mistake_summary: str = ""


class AssistChatRequest(BaseModel):
    challenge_id: str
    message: str = Field(..., min_length=1, max_length=1200)
    current_code: str = ""


class RunTestsRequest(BaseModel):
    challenge_id: str
    code: str = Field(..., min_length=1)


class SubmitAssessmentRequest(BaseModel):
    challenge_id: str
    mode: Literal["ai_assisted", "independent", "retention"]
    submitted_code: str = Field(..., min_length=1)
    explanation_text: str = Field(default="")
    hints_used: int = Field(default=0, ge=0)
    ai_assist_count: int = Field(default=0, ge=0)
    ai_chat_log: list[dict[str, Any]] = Field(default_factory=list)
    duration_sec: int = Field(default=120, ge=0)
    retention_review_id: str | None = None
