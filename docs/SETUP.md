# SKILLPROOF 2.0 — Local Setup Guide

## Prerequisites
- Python 3.10+ (tested on Python 3.14)
- Node.js 18+ and npm
- Optional compilers for Java/C/C++ sandbox execution: `javac`/`java`, `gcc`, `g++` (Python and SQL `sqlite3` work out of the box)

## 1. Environment Configuration
```bash
cp .env.example .env
```
By default, `DATABASE_URL` uses local SQLite (`backend/skillproof.db`) with automatic schema creation and idempotent seeding on startup.

## 2. Train ML Pipeline (scikit-learn)
```bash
pip install -r ml/requirements.txt
python ml/generate_dataset.py
python ml/train.py
```
Artifacts are written to `ml/artifacts/skillproof_ml.joblib` and `ml/artifacts/metrics.json` (tagged `synthetic — not real-world accuracy`).

## 3. Start MiniMind Inference Service (Separate Process, Port 8001)
```bash
cd model
pip install -r requirements.txt
uvicorn app:app --host 127.0.0.1 --port 8001 --reload
```
Without `MINIMIND_CHECKPOINT_PATH`, this runs in clearly labelled `SIMULATED` mode. Set `MINIMIND_CHECKPOINT_PATH` (and install `torch`) to enter `CONNECTED` mode.

## 4. Start FastAPI Backend (Port 8000)
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
OpenAPI docs: `http://127.0.0.1:8000/docs`

## 5. Start React Frontend (Port 5173)
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173/Prompt/` in your browser.

## Demo Credentials
- **Student:** `student@skillproof.dev` / `skillproof2026` (seeded with 2 matched pairs so completing the Python AI-assisted + independent pair unlocks the `>= 3` pair threshold live)
- **Admin:** `admin@skillproof.dev` / `admin2026`

## Running Tests
```bash
python -m pytest backend/tests/test_evaluation_engine.py -v
cd frontend && npm test
```
