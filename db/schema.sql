-- SKILLPROOF 2.0 PostgreSQL / Supabase Schema
-- Human Capability Verification Platform

CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('student', 'admin')),
    institution TEXT NOT NULL DEFAULT 'AMC Engineering Cohort',
    cohort TEXT NOT NULL DEFAULT 'CS-2026',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS challenges (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    language TEXT NOT NULL CHECK (language IN ('python', 'java', 'c', 'cpp', 'sql')),
    difficulty TEXT NOT NULL CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
    pair_group_id TEXT NOT NULL,
    variant_role TEXT NOT NULL CHECK (variant_role IN ('ai_assisted', 'independent', 'both')),
    statement TEXT NOT NULL,
    constraints JSONB NOT NULL DEFAULT '[]'::jsonb,
    starter_code TEXT NOT NULL,
    tests_json JSONB NOT NULL DEFAULT '[]'::jsonb,
    rubric_concepts_json JSONB NOT NULL DEFAULT '[]'::jsonb,
    skill_tags_json JSONB NOT NULL DEFAULT '[]'::jsonb,
    source_mode TEXT NOT NULL DEFAULT 'vetted_bank',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS assessment_attempts (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    challenge_id TEXT NOT NULL REFERENCES challenges(id) ON DELETE CASCADE,
    pair_group_id TEXT NOT NULL,
    mode TEXT NOT NULL CHECK (mode IN ('ai_assisted', 'independent', 'retention')),
    submitted_code TEXT NOT NULL,
    explanation_text TEXT NOT NULL DEFAULT '',
    overall_score DOUBLE PRECISION NOT NULL,
    code_score DOUBLE PRECISION NOT NULL,
    explanation_score DOUBLE PRECISION NOT NULL,
    score_breakdown_json JSONB NOT NULL,
    test_results_json JSONB NOT NULL DEFAULT '[]'::jsonb,
    explanation_analysis_json JSONB NOT NULL,
    ai_feedback_json JSONB NOT NULL,
    hints_used INTEGER NOT NULL DEFAULT 0,
    ai_assist_count INTEGER NOT NULL DEFAULT 0,
    ai_chat_log_json JSONB NOT NULL DEFAULT '[]'::jsonb,
    duration_sec INTEGER NOT NULL DEFAULT 0,
    model_mode TEXT NOT NULL DEFAULT 'SIMULATED',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS skill_mastery (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    skill_tag TEXT NOT NULL,
    p_mastery DOUBLE PRECISION NOT NULL DEFAULT 0.25,
    p_init DOUBLE PRECISION NOT NULL DEFAULT 0.25,
    p_learn DOUBLE PRECISION NOT NULL DEFAULT 0.20,
    p_guess DOUBLE PRECISION NOT NULL DEFAULT 0.20,
    p_slip DOUBLE PRECISION NOT NULL DEFAULT 0.10,
    attempts_count INTEGER NOT NULL DEFAULT 0,
    independent_attempts_count INTEGER NOT NULL DEFAULT 0,
    last_practiced_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    next_review_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    retention_score DOUBLE PRECISION NOT NULL DEFAULT 100.0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, skill_tag)
);

CREATE TABLE IF NOT EXISTS retention_reviews (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    skill_tag TEXT NOT NULL,
    challenge_id TEXT NOT NULL REFERENCES challenges(id) ON DELETE CASCADE,
    attempt_id TEXT REFERENCES assessment_attempts(id) ON DELETE SET NULL,
    scheduled_for TIMESTAMPTZ NOT NULL,
    completed_at TIMESTAMPTZ,
    retention_score DOUBLE PRECISION,
    interval_days INTEGER NOT NULL DEFAULT 3,
    status TEXT NOT NULL CHECK (status IN ('due', 'upcoming', 'completed'))
);

CREATE TABLE IF NOT EXISTS ml_predictions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    features_json JSONB NOT NULL,
    next_performance_estimate DOUBLE PRECISION NOT NULL,
    personalized_difficulty TEXT NOT NULL,
    gap_risk_label TEXT NOT NULL,
    recommended_topics_json JSONB NOT NULL,
    model_version TEXT NOT NULL,
    data_source_tag TEXT NOT NULL DEFAULT 'synthetic — not real-world accuracy',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS skill_passports (
    id TEXT PRIMARY KEY,
    user_id TEXT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    verification_code TEXT UNIQUE NOT NULL,
    overall_capability_score DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    independent_index DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    retention_index DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    verified_skills_json JSONB NOT NULL DEFAULT '[]'::jsonb,
    matched_pairs_count INTEGER NOT NULL DEFAULT 0,
    gap_status TEXT NOT NULL DEFAULT 'insufficient_data',
    issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS model_benchmark_runs (
    id TEXT PRIMARY KEY,
    model_name TEXT NOT NULL,
    checkpoint TEXT NOT NULL,
    mode TEXT NOT NULL,
    latency_ms DOUBLE PRECISION,
    schema_valid_rate DOUBLE PRECISION,
    sample_input TEXT NOT NULL,
    sample_output TEXT NOT NULL,
    source_tag TEXT NOT NULL CHECK (source_tag IN ('measured', 'placeholder')),
    measured_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_attempts_user_created ON assessment_attempts(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_attempts_pair_group ON assessment_attempts(user_id, pair_group_id);
CREATE INDEX IF NOT EXISTS idx_skill_mastery_user ON skill_mastery(user_id);
CREATE INDEX IF NOT EXISTS idx_retention_user_status ON retention_reviews(user_id, status);
