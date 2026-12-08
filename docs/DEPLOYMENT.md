# SKILLPROOF 2.0 — Deployment Guide

## Architecture Overview
1. **Frontend (`/frontend`)**: Static Vite SPA (`base: '/Prompt/'`, `HashRouter`). Deployable to GitHub Pages, Vercel, or Netlify. Set `VITE_API_BASE_URL` to your deployed backend HTTPS URL.
2. **Backend (`/backend`)**: FastAPI service (`uvicorn app.main:app`). Deployable to Render, Railway, Cloud Run, or Fly.io.
3. **Database (`/db`)**: PostgreSQL / Supabase. Run `db/schema.sql` in Supabase SQL Editor and set `DATABASE_URL` in production.
4. **MiniMind Inference (`/model`)**: Separate GPU/CPU FastAPI container (`uvicorn app:app --port 8001`). Mount your MiniMind `.pth` checkpoint via volume and set `MINIMIND_CHECKPOINT_PATH`.
5. **Sandboxed Code Execution in Production**:
   - Local development defaults to `CODE_SANDBOX_DRIVER=local_subprocess` (isolated temp directories + timeouts).
   - For multi-tenant production, deploy a **Piston** (`github.com/engineer-man/piston`) or rootless **Docker** runner with `--network=none --memory=128m --cpus=0.5 --pids-limit=32` and route execution through it.
