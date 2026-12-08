export interface ScoreComponent {
  name: string;
  weight: number;
  raw_score: number;
  weighted_contribution: number;
  detail: string;
}

export interface ScoreResult {
  value: number;
  components: ScoreComponent[];
  explanation: string;
}

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: 'student' | 'admin';
  institution: string;
  cohort: string;
  created_at: string;
}

export interface ChallengeTest {
  id: string;
  name: string;
  input_display: string;
  expected_display: string;
}

export interface Challenge {
  id: string;
  title: string;
  language: 'python' | 'java' | 'c' | 'cpp' | 'sql';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  pair_group_id: string;
  variant_role: 'ai_assisted' | 'independent' | 'both';
  statement: string;
  constraints: string[];
  starter_code: string;
  tests: ChallengeTest[];
  rubric_concepts: string[];
  skill_tags: string[];
  source_mode?: string;
  model_mode?: string;
  schema_validated?: boolean;
  fallback_used?: boolean;
  validation_note?: string;
}

export interface TestCaseResult {
  test_id: string;
  name: string;
  input_display?: string;
  passed: boolean;
  expected: string;
  actual: string;
  stderr: string;
  duration_ms: number;
}

export interface TestRunResult {
  language: string;
  sandbox_driver?: string;
  total_tests: number;
  passed_tests: number;
  pass_rate: number;
  compile_error?: string | null;
  tests: TestCaseResult[];
}

export interface ExplanationAnalysis {
  score: ScoreResult;
  concept_coverage: number;
  correctness: number;
  clarity: number;
  covered_concepts: string[];
  missing_concepts: string[];
  follow_up_questions: string[];
  feedback_text?: string;
  model_mode?: string;
}

export interface GapSummary {
  matched_pairs_count: number;
  minimum_pairs_required: number;
  sufficient_evidence: boolean;
  average_gap: number | null;
  status_label: string;
  display_message: string;
  confidence: string;
}

export interface MatchedPair {
  pair_group_id: string;
  challenge_title_ai: string;
  challenge_title_ind: string;
  language: string;
  difficulty: string;
  ai_assisted_score: number;
  independent_score: number;
  gap: number;
  ai_attempt_id: string;
  ind_attempt_id: string;
  paired_at: string;
}

export interface MLPrediction {
  next_performance_estimate: number;
  gap_risk_label: string;
  gap_risk_probabilities: Record<string, number>;
  personalized_difficulty: string;
  primary_weak_dimension: string;
  skill_gaps: { dimension: string; gap_probability: number }[];
  recommended_topics: string[];
  model_version: string;
  data_source_tag: string;
}

export interface SkillMasteryRow {
  id: string;
  skill_tag: string;
  p_mastery: number;
  attempts_count: number;
  independent_attempts_count: number;
  last_practiced_at: string;
  next_review_at: string;
  retention_score: number;
  effective_retention: number;
}
