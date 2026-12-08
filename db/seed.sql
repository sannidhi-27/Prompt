-- SKILLPROOF 2.0 Seed Data (PostgreSQL / Supabase)
-- Demo accounts (passwords hashed identically by backend seed script if using PBKDF2):
--   Student: student@skillproof.dev / skillproof2026
--   Admin:   admin@skillproof.dev   / admin2026
-- Note: Backend auto-seeds on startup via backend/app/seed.py with cryptographically hashed passwords.
-- This SQL file provides equivalent institutional baseline rows for Supabase / Postgres SQL editors.

INSERT INTO users (id, email, full_name, password_hash, role, institution, cohort)
VALUES
  ('usr-student-1', 'student@skillproof.dev', 'Aarav Nair', 'pbkdf2_sha256$demo_placeholder_run_backend_seed', 'student', 'SkillProof Engineering Institute', 'CS-2026-A'),
  ('usr-student-2', 'maya@skillproof.dev', 'Maya Chen', 'pbkdf2_sha256$demo_placeholder_run_backend_seed', 'student', 'SkillProof Engineering Institute', 'CS-2026-A'),
  ('usr-admin-1', 'admin@skillproof.dev', 'Dr. Elena Rostova', 'pbkdf2_sha256$demo_placeholder_run_backend_seed', 'admin', 'SkillProof Engineering Institute', 'FACULTY')
ON CONFLICT (email) DO NOTHING;
