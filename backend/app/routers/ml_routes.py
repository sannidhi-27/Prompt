"""ML Intelligence routes exposing scikit-learn metrics and live student predictions."""

from __future__ import annotations

import sys
from pathlib import Path
from fastapi import APIRouter, Depends

from app.security import get_current_user
from app.services.skill_intelligence import compute_student_intelligence

ROOT_DIR = Path(__file__).resolve().parents[3]
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from ml.predict import get_training_metrics  # noqa: E402
from ml.train import train_and_evaluate  # noqa: E402

router = APIRouter(prefix="/api/ml", tags=["ML Intelligence"])


@router.get("/metrics")
def ml_metrics() -> dict:
    return get_training_metrics()


@router.get("/predict")
def ml_predict_for_student(user: dict = Depends(get_current_user)) -> dict:
    intel = compute_student_intelligence(user["id"])
    return {
        "features": intel["ml_features"],
        "prediction": intel["ml_prediction"],
        "data_source_tag": intel["ml_prediction"]["data_source_tag"],
    }


@router.post("/retrain")
def ml_retrain(user: dict = Depends(get_current_user)) -> dict:
    return train_and_evaluate()
