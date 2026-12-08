# SKILLPROOF 2.0 — Human Capability Verification Platform

> **"AI Can Do the Work. Prove You Can Too."**

SKILLPROOF 2.0 is a Human Capability Verification Platform (not an AI-cheating detector). It measures the transfer gap between AI-assisted and independent performance across matched comparable-but-different challenges, evaluates code deterministically in a sandboxed runner, scores conceptual explanations via a transparent rubric, traces mastery with Bayesian Knowledge Tracing (BKT), and provides scikit-learn skill recommendations alongside an honest MiniMind inference service.

## Monorepo Layout
- `/frontend` — React + TypeScript + Tailwind + Recharts (Vite, `base: '/Prompt/'`, `HashRouter`)
- `/backend` — FastAPI API (auth, challenges, `/api/ai/*` proxy, sandboxed evaluation, BKT, ML, Model Lab, Admin)
- `/model` — MiniMind inference microservice (`CONNECTED` / `SIMULATED` / `UNAVAILABLE`) + LoRA fine-tuning script & template dataset
- `/ml` — scikit-learn training pipeline + documented synthetic dataset (`synthetic — not real-world accuracy`) + 80/20 split metrics
- `/db` — PostgreSQL/Supabase schema, migrations, and seed SQL
- `/docs` — API docs, local setup guide, and production deployment guide

## Quick Start
See [docs/SETUP.md](docs/SETUP.md), [docs/API.md](docs/API.md), and [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).
