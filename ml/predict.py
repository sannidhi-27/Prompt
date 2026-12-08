"""Inference helper for SKILLPROOF 2.0 scikit-learn skill intelligence models."""

import json
from pathlib import Path
from typing import Any
import joblib
import pandas as pd

ARTIFACT_PATH = Path(__file__).resolve().parent / "artifacts" / "skillproof_ml.joblib"
METRICS_PATH = Path(__file__).resolve().parent / "artifacts" / "metrics.json"
DATA_SOURCE_TAG = "synthetic — not real-world accuracy"

DIMENSION_TO_TOPICS = {
    "programming": [
        "Boundary & edge-case test design",
        "Independent implementation without starter scaffolding",
        "Time & space complexity refinement",
    ],
    "conceptual_understanding": [
        "Explain invariants and algorithm steps in plain prose",
        "Trace state transitions manually before coding",
        "Compare alternative data structures",
    ],
    "logical_reasoning": [
        "Break problems into deterministic sub-cases",
        "Loop invariants and dry-run trace tables",
        "Debugging logic faults without AI hints",
    ],
    "retention": [
        "Complete due spaced re-test challenges",
        "Re-implement core patterns from memory after 72h",
        "Short concept recall drills",
    ],
}

_BUNDLE_CACHE: dict[str, Any] | None = None


def load_bundle() -> dict[str, Any]:
    global _BUNDLE_CACHE
    if _BUNDLE_CACHE is None:
        if not ARTIFACT_PATH.exists():
            from ml.train import train_and_evaluate
            train_and_evaluate()
        _BUNDLE_CACHE = joblib.load(ARTIFACT_PATH)
    return _BUNDLE_CACHE


def get_training_metrics() -> dict[str, Any]:
    if not METRICS_PATH.exists():
        from ml.train import train_and_evaluate
        return train_and_evaluate()
    return json.loads(METRICS_PATH.read_text(encoding="utf-8"))


def predict_learner_profile(features: dict[str, float | int]) -> dict[str, Any]:
    bundle = load_bundle()
    cols = bundle["feature_columns"]
    row = pd.DataFrame([{col: float(features[col]) for col in cols}])

    next_perf = float(bundle["perf_model"].predict(row)[0])
    next_perf = round(max(0.0, min(100.0, next_perf)), 2)

    gap_risk = str(bundle["gap_model"].predict(row)[0])
    gap_probs = bundle["gap_model"].predict_proba(row)[0]
    gap_classes = bundle["gap_model"].classes_
    gap_probabilities = {str(c): round(float(p), 4) for c, p in zip(gap_classes, gap_probs)}

    diff = str(bundle["diff_model"].predict(row)[0])
    weak_dim = str(bundle["weak_dim_model"].predict(row)[0])

    weak_probs = bundle["weak_dim_model"].predict_proba(row)[0]
    weak_classes = bundle["weak_dim_model"].classes_
    skill_gaps = sorted(
        [
            {"dimension": str(c), "gap_probability": round(float(p), 4)}
            for c, p in zip(weak_classes, weak_probs)
        ],
        key=lambda x: x["gap_probability"],
        reverse=True,
    )

    return {
        "next_performance_estimate": next_perf,
        "gap_risk_label": gap_risk,
        "gap_risk_probabilities": gap_probabilities,
        "personalized_difficulty": diff,
        "primary_weak_dimension": weak_dim,
        "skill_gaps": skill_gaps,
        "recommended_topics": DIMENSION_TO_TOPICS.get(weak_dim, DIMENSION_TO_TOPICS["programming"]),
        "model_version": bundle["model_version"],
        "data_source_tag": DATA_SOURCE_TAG,
    }
