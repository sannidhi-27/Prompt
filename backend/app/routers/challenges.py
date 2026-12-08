"""Challenge repository routes."""

from __future__ import annotations

from fastapi import APIRouter, HTTPException, Query

from app.database import fetch_all, fetch_one, parse_json_col

router = APIRouter(prefix="/api/challenges", tags=["Challenges"])


def _hydrate_challenge(row: dict) -> dict:
    return {
        "id": row["id"],
        "title": row["title"],
        "language": row["language"],
        "difficulty": row["difficulty"],
        "pair_group_id": row["pair_group_id"],
        "variant_role": row["variant_role"],
        "statement": row["statement"],
        "constraints": parse_json_col(row["constraints"], []),
        "starter_code": row["starter_code"],
        "tests": parse_json_col(row["tests_json"], []),
        "rubric_concepts": parse_json_col(row["rubric_concepts_json"], []),
        "skill_tags": parse_json_col(row["skill_tags_json"], []),
        "source_mode": row["source_mode"],
        "created_at": row["created_at"],
    }


@router.get("")
def list_challenges(
    language: str | None = Query(default=None),
    difficulty: str | None = Query(default=None),
    variant_role: str | None = Query(default=None),
) -> dict:
    clauses = []
    params: list[str] = []
    if language:
        clauses.append("language = ?")
        params.append(language.lower())
    if difficulty:
        clauses.append("difficulty = ?")
        params.append(difficulty.lower())
    if variant_role:
        clauses.append("variant_role = ?")
        params.append(variant_role.lower())

    where = ("WHERE " + " AND ".join(clauses)) if clauses else ""
    rows = fetch_all(f"SELECT * FROM challenges {where} ORDER BY language, difficulty, variant_role", tuple(params))
    return {"challenges": [_hydrate_challenge(r) for r in rows]}


@router.get("/pair/{pair_group_id}")
def get_pair(pair_group_id: str) -> dict:
    rows = fetch_all("SELECT * FROM challenges WHERE pair_group_id = ?", (pair_group_id,))
    if not rows:
        raise HTTPException(status_code=404, detail="Comparable challenge pair not found.")
    return {"pair_group_id": pair_group_id, "variants": [_hydrate_challenge(r) for r in rows]}


@router.get("/{challenge_id}")
def get_challenge(challenge_id: str) -> dict:
    row = fetch_one("SELECT * FROM challenges WHERE id = ?", (challenge_id,))
    if not row:
        raise HTTPException(status_code=404, detail="Challenge not found.")
    return {"challenge": _hydrate_challenge(row)}
