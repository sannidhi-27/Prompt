"""ML Intelligence routes exposing scikit-learn metrics and live student predictions."""

from __future__ import annotations

from fastapi import APIRouter, Depends

from app.security import get_current_user
from app.services.ml_runtime import get_training_metrics, retrain_models
from app.services.skill_intelligence import compute_student_intelligence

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
    return retrain_models()
