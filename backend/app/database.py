"""Database abstraction for SQLite (local default) and PostgreSQL/Supabase."""

from __future__ import annotations

import json
import sqlite3
from contextlib import contextmanager
from pathlib import Path
from typing import Any, Generator

from app.config import settings


def _get_sqlite_path() -> Path:
    url = settings.DATABASE_URL
    if url.startswith("sqlite:///"):
        raw = url[len("sqlite:///"):]
        path = Path(raw)
        path.parent.mkdir(parents=True, exist_ok=True)
        return path
    return Path(__file__).resolve().parents[1] / "skillproof.db"


@contextmanager
def get_connection() -> Generator[sqlite3.Connection, None, None]:
    path = _get_sqlite_path()
    conn = sqlite3.connect(str(path), check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def init_db() -> None:
    with get_connection() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                email TEXT UNIQUE NOT NULL,
                full_name TEXT NOT NULL,
                password_hash TEXT NOT NULL,
                role TEXT NOT NULL CHECK (role IN ('student', 'admin')),
                institution TEXT NOT NULL DEFAULT 'SkillProof Engineering Institute',
                cohort TEXT NOT NULL DEFAULT 'CS-2026-A',
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS challenges (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                language TEXT NOT NULL CHECK (language IN ('python', 'java', 'c', 'cpp', 'sql')),
                difficulty TEXT NOT NULL CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
                pair_group_id TEXT NOT NULL,
                variant_role TEXT NOT NULL CHECK (variant_role IN ('ai_assisted', 'independent', 'both')),
                statement TEXT NOT NULL,
                constraints TEXT NOT NULL,
                starter_code TEXT NOT NULL,
                tests_json TEXT NOT NULL,
                rubric_concepts_json TEXT NOT NULL,
                skill_tags_json TEXT NOT NULL,
                source_mode TEXT NOT NULL DEFAULT 'vetted_bank',
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS assessment_attempts (
                id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                challenge_id TEXT NOT NULL REFERENCES challenges(id) ON DELETE CASCADE,
                pair_group_id TEXT NOT NULL,
                mode TEXT NOT NULL CHECK (mode IN ('ai_assisted', 'independent', 'retention')),
                submitted_code TEXT NOT NULL,
                explanation_text TEXT NOT NULL DEFAULT '',
                overall_score REAL NOT NULL,
                code_score REAL NOT NULL,
                explanation_score REAL NOT NULL,
                score_breakdown_json TEXT NOT NULL,
                test_results_json TEXT NOT NULL,
                explanation_analysis_json TEXT NOT NULL,
                ai_feedback_json TEXT NOT NULL,
                hints_used INTEGER NOT NULL DEFAULT 0,
                ai_assist_count INTEGER NOT NULL DEFAULT 0,
                ai_chat_log_json TEXT NOT NULL DEFAULT '[]',
                duration_sec INTEGER NOT NULL DEFAULT 0,
                model_mode TEXT NOT NULL DEFAULT 'SIMULATED',
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS skill_mastery (
                id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                skill_tag TEXT NOT NULL,
                p_mastery REAL NOT NULL DEFAULT 0.25,
                p_init REAL NOT NULL DEFAULT 0.25,
                p_learn REAL NOT NULL DEFAULT 0.20,
                p_guess REAL NOT NULL DEFAULT 0.20,
                p_slip REAL NOT NULL DEFAULT 0.10,
                attempts_count INTEGER NOT NULL DEFAULT 0,
                independent_attempts_count INTEGER NOT NULL DEFAULT 0,
                last_practiced_at TEXT NOT NULL,
                next_review_at TEXT NOT NULL,
                retention_score REAL NOT NULL DEFAULT 100.0,
                updated_at TEXT NOT NULL,
                UNIQUE (user_id, skill_tag)
            );

            CREATE TABLE IF NOT EXISTS retention_reviews (
                id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                skill_tag TEXT NOT NULL,
                challenge_id TEXT NOT NULL REFERENCES challenges(id) ON DELETE CASCADE,
                attempt_id TEXT REFERENCES assessment_attempts(id) ON DELETE SET NULL,
                scheduled_for TEXT NOT NULL,
                completed_at TEXT,
                retention_score REAL,
                interval_days INTEGER NOT NULL DEFAULT 3,
                status TEXT NOT NULL CHECK (status IN ('due', 'upcoming', 'completed'))
            );

            CREATE TABLE IF NOT EXISTS ml_predictions (
                id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                features_json TEXT NOT NULL,
                next_performance_estimate REAL NOT NULL,
                personalized_difficulty TEXT NOT NULL,
                gap_risk_label TEXT NOT NULL,
                recommended_topics_json TEXT NOT NULL,
                model_version TEXT NOT NULL,
                data_source_tag TEXT NOT NULL DEFAULT 'synthetic — not real-world accuracy',
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS skill_passports (
                id TEXT PRIMARY KEY,
                user_id TEXT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                verification_code TEXT UNIQUE NOT NULL,
                overall_capability_score REAL NOT NULL DEFAULT 0.0,
                independent_index REAL NOT NULL DEFAULT 0.0,
                retention_index REAL NOT NULL DEFAULT 0.0,
                verified_skills_json TEXT NOT NULL DEFAULT '[]',
                matched_pairs_count INTEGER NOT NULL DEFAULT 0,
                gap_status TEXT NOT NULL DEFAULT 'insufficient_data',
                issued_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS model_benchmark_runs (
                id TEXT PRIMARY KEY,
                model_name TEXT NOT NULL,
                checkpoint TEXT NOT NULL,
                mode TEXT NOT NULL,
                latency_ms REAL,
                schema_valid_rate REAL,
                sample_input TEXT NOT NULL,
                sample_output TEXT NOT NULL,
                source_tag TEXT NOT NULL CHECK (source_tag IN ('measured', 'placeholder')),
                measured_at TEXT NOT NULL
            );
            """
        )


def fetch_one(query: str, params: tuple[Any, ...] = ()) -> dict[str, Any] | None:
    with get_connection() as conn:
        row = conn.execute(query, params).fetchone()
        return dict(row) if row is not None else None


def fetch_all(query: str, params: tuple[Any, ...] = ()) -> list[dict[str, Any]]:
    with get_connection() as conn:
        rows = conn.execute(query, params).fetchall()
        return [dict(r) for r in rows]


def execute(query: str, params: tuple[Any, ...] = ()) -> None:
    with get_connection() as conn:
        conn.execute(query, params)


def parse_json_col(raw: str | Any, default: Any = None) -> Any:
    if raw is None:
        return default
    if not isinstance(raw, str):
        return raw
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        return default
