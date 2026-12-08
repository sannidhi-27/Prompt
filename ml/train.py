"""Train scikit-learn models for SKILLPROOF 2.0 and record real held-out test metrics.

IMPORTANT: Trained on synthetic data — labelled 'synthetic — not real-world accuracy'.
"""

import json
from datetime import datetime, timezone
from pathlib import Path
import joblib
import pandas as pd
from sklearn.ensemble import GradientBoostingRegressor, RandomForestClassifier
from sklearn.metrics import accuracy_score, f1_score, mean_absolute_error, r2_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

try:
    from ml.generate_dataset import DATA_SOURCE_TAG, generate_synthetic_dataset
except ImportError:
    from generate_dataset import DATA_SOURCE_TAG, generate_synthetic_dataset

FEATURE_COLUMNS = [
    "ai_assisted_score",
    "independent_score",
    "code_correctness",
    "explanation_score",
    "difficulty_level",
    "prior_performance",
    "retention_score",
    "attempt_duration_sec",
    "hint_count",
]


def train_and_evaluate() -> dict:
    ml_dir = Path(__file__).resolve().parent
    data_path = ml_dir / "data" / "synthetic_skill_dataset.csv"
    artifacts_dir = ml_dir / "artifacts"
    artifacts_dir.mkdir(parents=True, exist_ok=True)

    if not data_path.exists():
        data_path.parent.mkdir(parents=True, exist_ok=True)
        df = generate_synthetic_dataset()
        df.to_csv(data_path, index=False)
    else:
        df = pd.read_csv(data_path)

    X = df[FEATURE_COLUMNS]
    y_next_perf = df["next_performance_estimate"]
    y_gap_risk = df["gap_risk_label"]
    y_diff = df["personalized_difficulty"]
    y_weak_dim = df["primary_weak_dimension"]

    (
        X_train,
        X_test,
        y_perf_train,
        y_perf_test,
        y_gap_train,
        y_gap_test,
        y_diff_train,
        y_diff_test,
        y_dim_train,
        y_dim_test,
    ) = train_test_split(
        X,
        y_next_perf,
        y_gap_risk,
        y_diff,
        y_weak_dim,
        test_size=0.2,
        random_state=42,
        stratify=y_gap_risk,
    )

    perf_model = Pipeline(
        [
            ("scaler", StandardScaler()),
            ("regressor", GradientBoostingRegressor(random_state=42, n_estimators=120, max_depth=3)),
        ]
    )
    perf_model.fit(X_train, y_perf_train)
    perf_pred = perf_model.predict(X_test)

    gap_model = Pipeline(
        [
            ("scaler", StandardScaler()),
            ("clf", RandomForestClassifier(random_state=42, n_estimators=150, max_depth=8)),
        ]
    )
    gap_model.fit(X_train, y_gap_train)
    gap_pred = gap_model.predict(X_test)

    diff_model = Pipeline(
        [
            ("scaler", StandardScaler()),
            ("clf", RandomForestClassifier(random_state=42, n_estimators=150, max_depth=8)),
        ]
    )
    diff_model.fit(X_train, y_diff_train)
    diff_pred = diff_model.predict(X_test)

    weak_dim_model = Pipeline(
        [
            ("scaler", StandardScaler()),
            ("clf", RandomForestClassifier(random_state=42, n_estimators=150, max_depth=8)),
        ]
    )
    weak_dim_model.fit(X_train, y_dim_train)
    dim_pred = weak_dim_model.predict(X_test)

    bundle = {
        "feature_columns": FEATURE_COLUMNS,
        "perf_model": perf_model,
        "gap_model": gap_model,
        "diff_model": diff_model,
        "weak_dim_model": weak_dim_model,
        "model_version": "skillproof-sklearn-v2.0",
        "data_source_tag": DATA_SOURCE_TAG,
    }
    joblib_path = artifacts_dir / "skillproof_ml.joblib"
    joblib.dump(bundle, joblib_path)

    metrics = {
        "model_version": "skillproof-sklearn-v2.0",
        "trained_at": datetime.now(timezone.utc).isoformat(),
        "data_source_tag": DATA_SOURCE_TAG,
        "metric_source": "measured",
        "dataset": {
            "path": "ml/data/synthetic_skill_dataset.csv",
            "total_rows": int(len(df)),
            "train_rows": int(len(X_train)),
            "test_rows": int(len(X_test)),
            "split_ratio": "80/20 stratified on gap_risk_label",
            "features": FEATURE_COLUMNS,
        },
        "metrics": {
            "next_performance_regressor": {
                "algorithm": "GradientBoostingRegressor",
                "r2": round(float(r2_score(y_perf_test, perf_pred)), 4),
                "mae": round(float(mean_absolute_error(y_perf_test, perf_pred)), 4),
                "source": "measured",
            },
            "gap_risk_classifier": {
                "algorithm": "RandomForestClassifier",
                "accuracy": round(float(accuracy_score(y_gap_test, gap_pred)), 4),
                "macro_f1": round(float(f1_score(y_gap_test, gap_pred, average="macro")), 4),
                "source": "measured",
            },
            "personalized_difficulty_classifier": {
                "algorithm": "RandomForestClassifier",
                "accuracy": round(float(accuracy_score(y_diff_test, diff_pred)), 4),
                "macro_f1": round(float(f1_score(y_diff_test, diff_pred, average="macro")), 4),
                "source": "measured",
            },
            "weak_dimension_classifier": {
                "algorithm": "RandomForestClassifier",
                "accuracy": round(float(accuracy_score(y_dim_test, dim_pred)), 4),
                "macro_f1": round(float(f1_score(y_dim_test, dim_pred, average="macro")), 4),
                "source": "measured",
            },
        },
    }

    metrics_path = artifacts_dir / "metrics.json"
    metrics_path.write_text(json.dumps(metrics, indent=2), encoding="utf-8")
    return metrics


if __name__ == "__main__":
    result = train_and_evaluate()
    print(json.dumps(result, indent=2))
