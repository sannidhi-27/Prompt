# SKILLPROOF 2.0 ML Dataset Documentation

> **IMPORTANT DISCLAIMER:** `synthetic — not real-world accuracy`
> This dataset is synthetically generated from parametric educational assumptions for pipeline demonstration, feature engineering validation, and reproducible offline training. Reported test-split metrics reflect performance on the synthetic holdout set only and do NOT represent real-world student populations.

## Dataset File
- Path: `ml/data/synthetic_skill_dataset.csv`
- Rows: 600 synthetic learner capability snapshots
- Split: 80% train (480 rows) / 20% held-out test (120 rows), `random_state=42`, stratified on `gap_risk_label`

## Input Features
| Feature | Type | Range | Description |
| :--- | :--- | :--- | :--- |
| `ai_assisted_score` | float | 0–100 | Recent average score on AI-assisted challenges |
| `independent_score` | float | 0–100 | Recent average score on independent challenges |
| `code_correctness` | float | 0–100 | Automated test pass percentage on independent attempts |
| `explanation_score` | float | 0–100 | Deterministic rubric score on concept explanation |
| `difficulty_level` | int | 1–3 | 1=beginner, 2=intermediate, 3=advanced |
| `prior_performance` | float | 0–100 | Rolling historical capability score prior to latest pair |
| `retention_score` | float | 0–100 | Spaced re-test retention percentage |
| `attempt_duration_sec` | int | 60–3600 | Average time spent per independent challenge |
| `hint_count` | int | 0–6 | Average adaptive hints requested during AI-assisted work |

## Targets
1. `next_performance_estimate` (float, 0–100): Estimated independent score on the next comparable challenge.
2. `gap_risk_label` (categorical): `aligned` (gap < 12), `gap_observed_moderate` (12 <= gap < 25), `gap_observed_high` (gap >= 25).
3. `personalized_difficulty` (categorical): `beginner`, `intermediate`, `advanced`.
4. `primary_weak_dimension` (categorical): `programming`, `conceptual_understanding`, `logical_reasoning`, `retention`.
