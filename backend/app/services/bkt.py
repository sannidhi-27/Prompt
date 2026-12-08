"""Bayesian Knowledge Tracing (BKT) and spaced retention scheduler per skill tag."""

from __future__ import annotations

import math
import uuid
from datetime import datetime, timedelta, timezone
from typing import Any

from app.database import execute, fetch_all, fetch_one


DEFAULT_P_INIT = 0.28
DEFAULT_P_LEARN = 0.22
DEFAULT_P_GUESS = 0.20
DEFAULT_P_SLIP = 0.10


def bkt_step(
    p_mastery: float,
    observed_correct: bool,
    p_learn: float = DEFAULT_P_LEARN,
    p_guess: float = DEFAULT_P_GUESS,
    p_slip: float = DEFAULT_P_SLIP,
) -> float:
    p_l = max(0.01, min(0.99, p_mastery))
    if observed_correct:
        num = p_l * (1.0 - p_slip)
        den = num + (1.0 - p_l) * p_guess
    else:
        num = p_l * p_slip
        den = num + (1.0 - p_l) * (1.0 - p_guess)
    posterior = num / den if den > 0 else p_l
    p_next = posterior + (1.0 - posterior) * p_learn
    return round(max(0.01, min(0.99, p_next)), 4)


def compute_retention_decay(last_practiced_iso: str, base_mastery: float) -> float:
    try:
        last_dt = datetime.fromisoformat(last_practiced_iso.replace("Z", "+00:00"))
    except ValueError:
        return round(base_mastery * 100.0, 2)
    now = datetime.now(timezone.utc)
    if last_dt.tzinfo is None:
        last_dt = last_dt.replace(tzinfo=timezone.utc)
    days_elapsed = max(0.0, (now - last_dt).total_seconds() / 86400.0)
    stability = 4.0 + 10.0 * base_mastery
    retention = 100.0 * math.exp(-days_elapsed / stability)
    return round(max(15.0, min(100.0, retention)), 2)


def update_bkt_and_retention(
    user_id: str,
    skill_tags: list[str],
    challenge_id: str,
    attempt_id: str,
    overall_score: float,
    mode: str,
    retention_review_id: str | None = None,
) -> list[dict[str, Any]]:
    now = datetime.now(timezone.utc)
    now_iso = now.isoformat()
    observed_correct = overall_score >= 70.0
    # Independent and retention successes carry stronger BKT learning weight than AI-assisted ones
    effective_learn = 0.25 if mode in ("independent", "retention") else 0.12
    updated_rows: list[dict[str, Any]] = []

    for tag in skill_tags:
        existing = fetch_one(
            "SELECT * FROM skill_mastery WHERE user_id = ? AND skill_tag = ?",
            (user_id, tag),
        )
        if existing:
            new_p = bkt_step(
                float(existing["p_mastery"]),
                observed_correct=observed_correct,
                p_learn=effective_learn,
                p_guess=float(existing["p_guess"]),
                p_slip=float(existing["p_slip"]),
            )
            attempts_cnt = int(existing["attempts_count"]) + 1
            ind_cnt = int(existing["independent_attempts_count"]) + (1 if mode in ("independent", "retention") else 0)
            interval_days = 7 if new_p >= 0.75 else (3 if new_p >= 0.5 else 1)
            next_review_iso = (now + timedelta(days=interval_days)).isoformat()
            retention_val = round(min(100.0, max(overall_score, new_p * 100.0)), 2) if observed_correct else round(max(35.0, overall_score), 2)

            execute(
                """
                UPDATE skill_mastery
                SET p_mastery = ?, attempts_count = ?, independent_attempts_count = ?,
                    last_practiced_at = ?, next_review_at = ?, retention_score = ?, updated_at = ?
                WHERE id = ?
                """,
                (new_p, attempts_cnt, ind_cnt, now_iso, next_review_iso, retention_val, now_iso, existing["id"]),
            )
        else:
            new_p = bkt_step(DEFAULT_P_INIT, observed_correct=observed_correct, p_learn=effective_learn)
            interval_days = 5 if observed_correct else 2
            next_review_iso = (now + timedelta(days=interval_days)).isoformat()
            retention_val = round(min(100.0, max(overall_score, 65.0)), 2) if observed_correct else round(max(35.0, overall_score), 2)
            execute(
                """
                INSERT INTO skill_mastery (
                    id, user_id, skill_tag, p_mastery, p_init, p_learn, p_guess, p_slip,
                    attempts_count, independent_attempts_count, last_practiced_at, next_review_at,
                    retention_score, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    f"sm-{uuid.uuid4().hex[:10]}",
                    user_id,
                    tag,
                    new_p,
                    DEFAULT_P_INIT,
                    DEFAULT_P_LEARN,
                    DEFAULT_P_GUESS,
                    DEFAULT_P_SLIP,
                    1,
                    1 if mode in ("independent", "retention") else 0,
                    now_iso,
                    next_review_iso,
                    retention_val,
                    now_iso,
                ),
            )

        updated_rows.append({"skill_tag": tag, "p_mastery": new_p, "next_review_at": next_review_iso})

    # Complete existing retention review if provided, else schedule next spaced re-test
    if retention_review_id:
        execute(
            """
            UPDATE retention_reviews
            SET status = 'completed', completed_at = ?, retention_score = ?, attempt_id = ?
            WHERE id = ? AND user_id = ?
            """,
            (now_iso, overall_score, attempt_id, retention_review_id, user_id),
        )
    elif skill_tags:
        primary_tag = skill_tags[0]
        interval_days = 3 if observed_correct else 1
        due_iso = (now + timedelta(days=interval_days)).isoformat()
        existing_open = fetch_one(
            "SELECT id FROM retention_reviews WHERE user_id = ? AND skill_tag = ? AND status IN ('due', 'upcoming')",
            (user_id, primary_tag),
        )
        if not existing_open:
            execute(
                """
                INSERT INTO retention_reviews (
                    id, user_id, skill_tag, challenge_id, attempt_id, scheduled_for,
                    completed_at, retention_score, interval_days, status
                ) VALUES (?, ?, ?, ?, ?, ?, NULL, NULL, ?, 'upcoming')
                """,
                (f"ret-{uuid.uuid4().hex[:10]}", user_id, primary_tag, challenge_id, attempt_id, due_iso, interval_days),
            )

    return updated_rows


def get_user_skill_mastery(user_id: str) -> list[dict[str, Any]]:
    rows = fetch_all(
        "SELECT * FROM skill_mastery WHERE user_id = ? ORDER BY p_mastery DESC",
        (user_id,),
    )
    enriched = []
    for r in rows:
        decayed = compute_retention_decay(r["last_practiced_at"], float(r["p_mastery"]))
        r["effective_retention"] = round(0.5 * float(r["retention_score"]) + 0.5 * decayed, 2)
        enriched.append(r)
    return enriched
