import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, HelpCircle, ShieldCheck, XCircle } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { ScoreBreakdownCard } from '@/components/ScoreBreakdownCard';
import { apiRequest } from '@/lib/api';

export const EvaluationReportPage: React.FC = () => {
  const { attemptId } = useParams<{ attemptId?: string }>();
  const [report, setReport] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const hist = await apiRequest<{ attempts: any[] }>('/api/assessments/history');
        setHistory(hist.attempts);
        const targetId = attemptId || hist.attempts[0]?.id;
        if (targetId) {
          const res = await apiRequest<{ report: any }>(`/api/assessments/${targetId}`);
          setReport(res.report);
        }
      } catch (e: any) {
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [attemptId]);

  if (loading) {
    return (
      <Layout>
        <div className="py-20 text-center text-sm text-slate-400">Loading evaluation report...</div>
      </Layout>
    );
  }

  if (error || !report) {
    return (
      <Layout>
        <div className="sp-card p-6 text-sm text-slate-300">
          {error || 'No assessment attempts recorded yet. Visit the Challenge Centre to start.'}
        </div>
      </Layout>
    );
  }

  const expl = report.explanation_analysis;
  const testRun = report.test_run;
  const feedback = report.ai_feedback;

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-electric-400">
              <span>{report.language.toUpperCase()}</span>
              <span>·</span>
              <span>{report.mode}</span>
              <span>·</span>
              <span>MiniMind: {report.model_mode}</span>
            </div>
            <h1 className="text-2xl font-extrabold text-white mt-1">
              Evaluation Report — {report.challenge_title}
            </h1>
          </div>

          <div className="flex flex-wrap gap-2">
            {report.comparable_independent_challenge && (
              <Link
                to={`/assess/independent/${report.comparable_independent_challenge.id}`}
                className="sp-btn-primary text-xs"
              >
                <ShieldCheck className="h-4 w-4" />
                Prove Independent on Comparable Variant
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
            <Link to="/dashboard" className="sp-btn-secondary text-xs">
              Back to Dashboard
            </Link>
          </div>
        </div>

        {/* Score Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <ScoreBreakdownCard title="Overall Hybrid Score" score={report.overall_score} accent="electric" />
          {expl?.score && (
            <ScoreBreakdownCard title="Deterministic Explanation Rubric" score={expl.score} accent="violet" />
          )}
        </div>

        {/* Per-Test Sandboxed Execution Results */}
        {testRun?.tests && (
          <div className="sp-card p-5 space-y-3">
            <h2 className="text-sm font-bold text-white">
              Sandboxed Automated Test Cases ({testRun.passed_tests}/{testRun.total_tests} Passed)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {testRun.tests.map((t: any) => (
                <div
                  key={t.test_id}
                  className={`rounded-xl border p-3.5 text-xs ${
                    t.passed ? 'border-emerald-500/30 bg-emerald-950/20' : 'border-rose-500/30 bg-rose-950/20'
                  }`}
                >
                  <div className="flex items-center justify-between font-semibold mb-1.5">
                    <span className="flex items-center gap-1.5 text-white">
                      {t.passed ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <XCircle className="h-4 w-4 text-rose-400" />
                      )}
                      {t.name}
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">{t.duration_ms}ms</span>
                  </div>
                  <div className="font-mono text-[11px] text-slate-400">Expected: {t.expected}</div>
                  <div className="font-mono text-[11px] text-slate-200">Actual: {t.actual}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Missing Concepts, Follow-Up & Feedback */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="sp-card p-5 space-y-3">
            <h2 className="text-sm font-bold text-white">Explanation Critique & Missing Concepts</h2>
            <p className="text-xs text-slate-300 leading-relaxed">{expl?.feedback_text}</p>
            <div className="flex flex-wrap gap-1.5">
              {(expl?.covered_concepts || []).map((c: string) => (
                <span key={c} className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] text-emerald-300">
                  ✓ {c}
                </span>
              ))}
              {(expl?.missing_concepts || []).map((c: string) => (
                <span key={c} className="rounded-full bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-[11px] text-amber-300">
                  Missing: {c}
                </span>
              ))}
            </div>
            {(expl?.follow_up_questions || []).length > 0 && (
              <div className="pt-2 space-y-1.5">
                <div className="text-[11px] font-semibold uppercase text-slate-400 flex items-center gap-1">
                  <HelpCircle className="h-3.5 w-3.5 text-electric-400" />
                  Follow-Up Check Questions
                </div>
                <ul className="list-disc pl-4 space-y-1 text-xs text-slate-300">
                  {expl.follow_up_questions.map((q: string) => (
                    <li key={q}>{q}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="sp-card p-5 space-y-3">
            <h2 className="text-sm font-bold text-white">Personalized Learning Plan</h2>
            <p className="text-xs text-slate-300">{feedback?.summary}</p>
            {feedback?.recommended_topics && (
              <div className="flex flex-wrap gap-1.5">
                {feedback.recommended_topics.map((t: string) => (
                  <span key={t} className="rounded-lg bg-violet-500/15 border border-violet-500/30 px-2.5 py-1 text-[11px] text-violet-300">
                    {t}
                  </span>
                ))}
              </div>
            )}
            {feedback?.learning_plan && (
              <ol className="list-decimal pl-4 space-y-1 text-xs text-slate-300">
                {feedback.learning_plan.map((step: string) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            )}
          </div>
        </div>

        {/* Switch Report */}
        {history.length > 1 && (
          <div className="sp-card p-4">
            <div className="text-xs font-bold text-slate-300 mb-2">Other Recorded Reports</div>
            <div className="flex flex-wrap gap-2">
              {history.slice(0, 8).map((h) => (
                <Link
                  key={h.id}
                  to={`/reports/${h.id}`}
                  className={`rounded-lg px-3 py-1.5 text-xs border transition ${
                    h.id === report.id
                      ? 'border-electric-400 bg-electric-500/15 text-white'
                      : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-white'
                  }`}
                >
                  {h.challenge_title} ({Number(h.overall_score).toFixed(0)})
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};
