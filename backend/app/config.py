"""Application configuration loaded from environment variables."""

from __future__ import annotations

import os
from pathlib import Path
from dotenv import load_dotenv

ROOT_DIR = Path(__file__).resolve().parents[2]
load_dotenv(ROOT_DIR / ".env")


class Settings:
    APP_NAME: str = "SKILLPROOF 2.0 API"
    APP_VERSION: str = "2.0.0"
    APP_ENV: str = os.getenv("APP_ENV", "development")
    JWT_SECRET: str = os.getenv("JWT_SECRET", "skillproof-dev-secret-change-in-prod-2026")
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = int(os.getenv("JWT_EXPIRE_MINUTES", "1440"))
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL",
        "sqlite:////tmp/skillproof.db"
        if os.getenv("VERCEL")
        else f"sqlite:///{(ROOT_DIR / 'backend' / 'skillproof.db').as_posix()}",
    )
    CORS_ORIGINS: list[str] = [
        o.strip()
        for o in os.getenv(
            "CORS_ORIGINS",
            "http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173",
        ).split(",")
        if o.strip()
    ]
    MINIMIND_SERVICE_URL: str = os.getenv("MINIMIND_SERVICE_URL", "http://127.0.0.1:8001").rstrip("/")
    MINIMIND_TIMEOUT_SECONDS: float = float(os.getenv("MINIMIND_TIMEOUT_SECONDS", "8"))
    CODE_EXEC_TIMEOUT_SECONDS: int = int(os.getenv("CODE_EXEC_TIMEOUT_SECONDS", "5"))
    CODE_SANDBOX_DRIVER: str = os.getenv("CODE_SANDBOX_DRIVER", "local_subprocess")


settings = Settings()
