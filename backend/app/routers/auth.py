"""Authentication routes: register, login, current user profile."""

from __future__ import annotations

import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status

from app.database import execute, fetch_one
from app.schemas import LoginRequest, RegisterRequest
from app.security import create_access_token, get_current_user, hash_password, verify_password
from app.services.skill_intelligence import persist_ml_and_passport

router = APIRouter(prefix="/api/auth", tags=["Auth"])


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register(req: RegisterRequest) -> dict:
    email = req.email.strip().lower()
    if fetch_one("SELECT id FROM users WHERE email = ?", (email,)):
        raise HTTPException(status_code=409, detail="An account with this email already exists.")

    uid = f"usr-{uuid.uuid4().hex[:10]}"
    now_iso = datetime.now(timezone.utc).isoformat()
    pw_hash = hash_password(req.password)
    execute(
        """
        INSERT INTO users (id, email, full_name, password_hash, role, institution, cohort, created_at)
        VALUES (?, ?, ?, ?, 'student', ?, ?, ?)
        """,
        (uid, email, req.full_name.strip(), pw_hash, req.institution.strip(), req.cohort.strip(), now_iso),
    )
    persist_ml_and_passport(uid)
    user = fetch_one(
        "SELECT id, email, full_name, role, institution, cohort, created_at FROM users WHERE id = ?",
        (uid,),
    )
    token = create_access_token(user)
    return {"access_token": token, "token_type": "bearer", "user": user}


@router.post("/login")
def login(req: LoginRequest) -> dict:
    email = req.email.strip().lower()
    user = fetch_one("SELECT * FROM users WHERE email = ?", (email,))
    if not user or not verify_password(req.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password.")
    token = create_access_token(user)
    safe_user = {k: v for k, v in user.items() if k != "password_hash"}
    return {"access_token": token, "token_type": "bearer", "user": safe_user}


@router.get("/me")
def me(user: dict = Depends(get_current_user)) -> dict:
    return {"user": user}
