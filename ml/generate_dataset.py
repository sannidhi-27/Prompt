"""Generate documented synthetic dataset for SKILLPROOF 2.0 scikit-learn pipeline.

DISCLAIMER: synthetic — not real-world accuracy.
"""

from pathlib import Path
import numpy as np
import pandas as pd

DATA_SOURCE_TAG = "synthetic — not real-world accuracy"


def generate_synthetic_dataset(n_samples: int = 600, seed: int = 42) -> pd.DataFrame:
    rng = np.random.default_rng(seed)

    prior_performance = np.clip(rng.normal(66, 16, n_samples), 20, 98)
    difficulty_level = rng.choice([1, 2, 3], size=n_samples, p=[0.35, 0.45, 0.20])
    hint_count = np.clip(rng.poisson(1.8, n_samples), 0, 6)

    # AI-assisted scores tend to be higher and less sensitive to difficulty
    ai_assisted_score = np.clip(
        0.55 * prior_performance + 38 - 3.0 * (difficulty_level - 1) + rng.normal(0, 6.5, n_samples),
        30,
        100,
    )

    # Independent capability reflects true conceptual mastery + retention - penalty from heavy hint reliance
    latent_transfer = np.clip(
        0.78 * prior_performance + 10 - 5.5 * (difficulty_level - 1) - 2.8 * hint_count + rng.normal(0, 8.5, n_samples),
        12,
        99,
    )

    code_correctness = np.clip(latent_transfer + rng.normal(2, 7.0, n_samples), 0, 100)
    explanation_score = np.clip(latent_transfer - 3 + rng.normal(0, 8.0, n_samples), 0, 100)
    independent_score = np.clip(0.65 * code_correctness + 0.35 * explanation_score, 0, 100)

    retention_score = np.clip(
        0.60 * independent_score + 0.30 * prior_performance + rng.normal(4, 9.0, n_samples),
        15,
        100,
    )

    attempt_duration_sec = np.clip(
        (420 + 240 * difficulty_level - 3.5 * independent_score + rng.normal(0, 95, n_samples)).astype(int),
        90,
        3200,
    )

    gap = ai_assisted_score - independent_score

    gap_risk_label = np.where(
        gap >= 25,
        "gap_observed_high",
        np.where(gap >= 12, "gap_observed_moderate", "aligned"),
    )

    # Next performance estimate models expected independent performance after targeted practice
    next_performance_estimate = np.clip(
        0.50 * independent_score
        + 0.22 * retention_score
        + 0.20 * explanation_score
        + 0.08 * prior_performance
        + rng.normal(2.5, 4.5, n_samples),
        10,
        100,
    )

    personalized_difficulty = np.where(
        (independent_score >= 78) & (retention_score >= 70),
        "advanced",
        np.where(independent_score >= 52, "intermediate", "beginner"),
    )

    # Identify which dimension needs focus most
    dims = np.vstack([
        code_correctness,
        explanation_score,
        0.5 * (code_correctness + explanation_score) - 2.5 * hint_count,
        retention_score,
    ])
    dim_names = np.array(["programming", "conceptual_understanding", "logical_reasoning", "retention"])
    primary_weak_dimension = dim_names[np.argmin(dims, axis=0)]

    df = pd.DataFrame(
        {
            "ai_assisted_score": np.round(ai_assisted_score, 2),
            "independent_score": np.round(independent_score, 2),
            "code_correctness": np.round(code_correctness, 2),
            "explanation_score": np.round(explanation_score, 2),
            "difficulty_level": difficulty_level,
            "prior_performance": np.round(prior_performance, 2),
            "retention_score": np.round(retention_score, 2),
            "attempt_duration_sec": attempt_duration_sec,
            "hint_count": hint_count,
            "next_performance_estimate": np.round(next_performance_estimate, 2),
            "gap_risk_label": gap_risk_label,
            "personalized_difficulty": personalized_difficulty,
            "primary_weak_dimension": primary_weak_dimension,
            "data_source_tag": DATA_SOURCE_TAG,
        }
    )
    return df


if __name__ == "__main__":
    out_dir = Path(__file__).resolve().parent / "data"
    out_dir.mkdir(parents=True, exist_ok=True)
    out_path = out_dir / "synthetic_skill_dataset.csv"
    df = generate_synthetic_dataset()
    df.to_csv(out_path, index=False)
    print(f"Generated {len(df)} rows at {out_path} ({DATA_SOURCE_TAG})")
