# SKILLPROOF 2.0 — API Reference

Interactive OpenAPI / Swagger UI is served automatically by FastAPI at:
- `http://127.0.0.1:8000/docs`
- `http://127.0.0.1:8000/openapi.json`

## Authentication (`/api/auth`)
- `POST /api/auth/register` — Register student account, initialize ML & Skill Passport, return JWT.
- `POST /api/auth/login` — Authenticate and return JWT bearer token.
- `GET /api/auth/me` — Return authenticated user profile.

## Challenges (`/api/challenges`)
- `GET /api/challenges?language=&difficulty=&variant_role=` — Filter vetted & generated challenges.
- `GET /api/challenges/{id}` — Retrieve full challenge specification, starter code, tests, rubric concepts.
- `GET /api/challenges/pair/{pair_group_id}` — Retrieve matched AI-assisted & independent pair.

## AI Modules (`/api/ai`)
- `POST /api/ai/generate-challenge` — Calls MiniMind service; validates JSON against `GeneratedChallengeSchema`; falls back to vetted bank on invalid/weak output.
- `POST /api/ai/analyze-explanation` — Runs deterministic rubric (`concept_coverage`, `correctness`, `clarity`) + MiniMind feedback text.
- `POST /api/ai/hint` — Returns progressive adaptive hint (levels 1–3; never exposes full answer early).
- `POST /api/ai/feedback` — Returns mistake explanations, recommended topics, and learning plan.
- `POST /api/ai/assist` — Interactive AI-Assisted workspace coach chat.

## Assessments & Hybrid Evaluation (`/api/assessments`)
- `POST /api/assessments/run-tests` — Runs sandboxed code tests (`python`, `java`, `c`, `cpp`, `sql`) with per-test pass/fail.
- `POST /api/assessments/submit` — Full hybrid evaluation (`{value, components[], explanation}`), BKT mastery update, retention scheduling, ML prediction update, Skill Passport update.
- `GET /api/assessments/history` — Chronological attempt list.
- `GET /api/assessments/{attempt_id}` — Detailed evaluation report.

## Skill Intelligence, Retention, Roadmap & Passport (`/api`)
- `GET /api/dashboard` — Aggregated student KPIs, matched pairs, 5 capability dimensions, BKT mastery, growth timeline, ML recommendation, due reviews.
- `GET /api/skill-gap` — Matched pair delta, ethical `>= 3` pairs guardrail, ML gap risk.
- `GET /api/retention` — BKT mastery, exponential retention decay, spaced re-test queue.
- `GET /api/roadmap` — ML next-performance estimate, personalized difficulty, milestones.
- `GET /api/passport` & `GET /api/passport/verify/{code}` — Verifiable Skill Passport credential.

## ML & AI Model Lab (`/api/ml`, `/api/model-lab`)
- `GET /api/ml/metrics` — Real held-out test metrics on `ml/data/synthetic_skill_dataset.csv` (`synthetic — not real-world accuracy`).
- `GET /api/ml/predict` — Live scikit-learn predictions from student's real DB features.
- `POST /api/ml/retrain` — Re-run scikit-learn 80/20 split training & metric export.
- `GET /api/model-lab/status` — MiniMind mode (`CONNECTED | SIMULATED | UNAVAILABLE`), checkpoint, params, `measured` vs `placeholder` tags.
- `POST /api/model-lab/benchmark` — Executes a live timed request and persists a `measured` latency + schema pass rate row.

## Institution Admin (`/api/admin`)
- `GET /api/admin/overview` — Cohort capability averages, gap distribution, language activity, student roster (requires `admin` role).
