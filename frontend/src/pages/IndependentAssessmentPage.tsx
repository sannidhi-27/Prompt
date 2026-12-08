import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Lock, ShieldCheck } from 'lucide-react';
import { CodeEditorBox } from '@/components/CodeEditorBox';
import { Layout } from '@/components/Layout';
import { apiRequest } from '@/lib/api';
import { Challenge, TestRunResult } from '@/types/api';

export const IndependentAssessmentPage: React.FC = () => {
  const { challengeId } = useParams<{ challengeId?: string }>();
  const [searchParams] = useSearchParams();
  const retentionReviewId = searchParams.get('reviewId');
  const navigate = useNavigate();

  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [code, setCode] = useState('');
  const [explanation, setExplanation] = useState('');
  const [testRun, setTestRun] = useState<TestRunResult | null>(null);
  const [runningTests, setRunningTests] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [startedAt] = useState(() => Date.now());
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        if (challengeId) {
          const res = await apiRequest<{ challenge: Challenge }>(`/api/challenges/${challengeId}`);
          setChallenge(res.challenge);
          setCode(res.challenge.starter_code);
        } else {
          const res = await apiRequest<{ challenges: Challenge[] }>(
            '/api/challenges?variant_role=independent'
          );
          const first = res.challenges[0];
          if (first) {
            setChallenge(first);
            setCode(first.starter_code);
          }
        }
      } catch (e: any) {
        setError(e.message);
      }
    };
    load();
  }, [challengeId]);

  const handleRunTests = async () => {
    if (!challenge) return;
    setRunningTests(true);
    setError('');
    try {
      const res = await apiRequest<{ test_run: TestRunResult }>('/api/assessments/run-tests', {
        method: 'POST',
        body: JSON.stringify({ challenge_id: challenge.id, code }),
      });
      setTestRun(res.test_run);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setRunningTests(false);
    }
  };

  const handleSubmit = async () => {
    if (!challenge) return;
    setSubmitting(true);
    setError('');
    try {
      const duration = Math.max(15, Math.round((Date.now() - startedAt) / 1000));
      const res = await apiRequest<{ attempt_id: string }>('/api/assessments/submit', {
        method: 'POST',
        body: JSON.stringify({
          challenge_id: challenge.id,
          mode: retentionReviewId ? 'retention' : 'independent',
          submitted_code: code,
          explanation_text: explanation,
          hints_used: 0,
          ai_assist_count: 0,
          duration_sec: duration,
          retention_review_id: retentionReviewId,
        }),
      });
      navigate(`/reports/${res.attempt_id}`);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (!challenge) {
    return (
      <Layout minimal>
        <div className="py-20 text-center text-sm text-slate-400">
          {error || 'Loading Independent Assessment Workspace...'}
        </div>
      </Layout>
    );
  }

  return (
    <Layout minimal>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-electric-500/15 border border-electric-400/40 px-3 py-0.5 text-[11px] font-semibold text-electric-300">
              <ShieldCheck className="h-3 w-3" />
              {retentionReviewId ? 'Spaced Retention Re-Test Mode' : 'Independent Verification Mode'} · Zero AI Assistance
            </span>
            <h1 className="mt-1.5 text-xl font-extrabold text-white">{challenge.title}</h1>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 border border-slate-800 px-3 py-1.5 text-xs text-slate-300">
            <Lock className="h-3.5 w-3.5 text-electric-400" />
            AI Hints & Chat Locked
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-950/30 p-3 text-xs text-rose-300">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 space-y-4">
            <div className="sp-card p-5 space-y-3">
              <h2 className="text-sm font-bold text-white">Independent Specification</h2>
              <p className="text-xs text-slate-300 leading-relaxed">{challenge.statement}</p>
              <div className="space-y-1">
                <div className="text-[11px] font-semibold text-slate-400 uppercase">Constraints</div>
                <ul className="list-disc pl-4 space-y-1 text-xs text-slate-400">
                  {challenge.constraints.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-2">
                {challenge.skill_tags.map((t) => (
                  <span key={t} className="rounded-md bg-slate-950 border border-slate-800 px-2 py-0.5 text-[10px] font-mono text-electric-300">
                    #{t}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 space-y-4">
            <CodeEditorBox
              language={challenge.language}
              code={code}
              onChange={setCode}
              onRunTests={handleRunTests}
              running={runningTests}
              testRun={testRun}
            />

            <div className="sp-card p-4 space-y-2">
              <label className="block text-xs font-bold text-white">
                Independent Explanation (Rubric Evaluated)
              </label>
              <textarea
                rows={4}
                className="sp-input text-xs"
                placeholder="Explain your independent solution logic, edge cases, and complexity..."
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
              />
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="sp-btn-primary px-6 py-3 text-sm"
              >
                {submitting ? 'Running Sandboxed Evaluation...' : 'Submit Independent Verification'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};
