"""ML inference bridge supporting monorepo /ml and packaged backend/ml_artifacts."""

from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import Any

import joblib
import pandas as pd

BACKEND_DIR = Path(__file__).resolve().parents[2]
ROOT_DIR = BACKEND_DIR.parent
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


def _resolve_paths() -> tuple[Path, Path]:
    mono_artifact = ROOT_DIR / "ml" / "artifacts" / "skillproof_ml.joblib"
    mono_metrics = ROOT_DIR / "ml" / "artifacts" / "metrics.json"
    if mono_artifact.exists() and mono_metrics.exists():
        return mono_artifact, mono_metrics
    pkg_artifact = BACKEND_DIR / "ml_artifacts" / "skillproof_ml.joblib"
    pkg_metrics = BACKEND_DIR / "ml_artifacts" / "metrics.json"
    return pkg_artifact, pkg_metrics


def load_bundle() -> dict[str, Any]:
    global _BUNDLE_CACHE
    if _BUNDLE_CACHE is None:
        artifact_path, _ = _resolve_paths()
        if not artifact_path.exists():
            if str(ROOT_DIR) not in sys.path:
                sys.path.insert(0, str(ROOT_DIR))
            from ml.train import train_and_evaluate
            train_and_evaluate()
            artifact_path, _ = _resolve_paths()
        _BUNDLE_CACHE = joblib.load(artifact_path)
    return _BUNDLE_CACHE


def get_training_metrics() -> dict[str, Any]:
    _, metrics_path = _resolve_paths()
    if not metrics_path.exists():
        if str(ROOT_DIR) not in sys.path:
            sys.path.insert(0, str(ROOT_DIR))
        from ml.train import train_and_evaluate
        return train_and_evaluate()
    return json.loads(metrics_path.read_text(encoding="utf-8"))


def predict_learner_profile(features: dict[str, float | int]) -> dict[str, Any]:
    bundle = load_bundle()
    cols = bundle["feature_columns"]
    row = pd.DataFrame([{col: float(features[col]) for col in cols}])

    next_perf = round(max(0.0, min(100.0, float(bundle["perf_model"].predict(row)[0]))), 2)
    gap_risk = str(bundle["gap_model"].predict(row)[0])
    gap_probs = bundle["gap_model"].predict_proba(row)[0]
    gap_probabilities = {str(c): round(float(p), 4) for c, p in zip(bundle["gap_model"].classes_, gap_probs)}

    diff = str(bundle["diff_model"].predict(row)[0])
    weak_dim = str(bundle["weak_dim_model"].predict(row)[0])
    weak_probs = bundle["weak_dim_model"].predict_proba(row)[0]
    skill_gaps = sorted(
        [
            {"dimension": str(c), "gap_probability": round(float(p), 4)}
            for c, p in zip(bundle["weak_dim_model"].classes_, weak_probs)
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


def retrain_models() -> dict[str, Any]:
    global _BUNDLE_CACHE
    if (ROOT_DIR / "ml" / "train.py").exists():
        if str(ROOT_DIR) not in sys.path:
            sys.path.insert(0, str(ROOT_DIR))
        from ml.train import train_and_evaluate
        res = train_and_evaluate()
        _BUNDLE_CACHE = None
        return res
    return get_training_metrics()
