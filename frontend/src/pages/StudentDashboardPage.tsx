import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertCircle,
  ArrowRight,
  Award,
  Brain,
  Code2,
  Compass,
  ShieldCheck,
  Sparkles,
  Timer,
} from 'lucide-react';
import { Layout } from '@/components/Layout';
import { apiRequest } from '@/lib/api';
import { GapSummary, MLPrediction, MatchedPair, SkillMasteryRow } from '@/types/api';

interface DashboardData {
  overall_capability_score: number;
  ai_assisted_avg: number;
  independent_avg: number;
  retention_avg: number;
  total_attempts: number;
  gap_summary: GapSummary;
  matched_pairs: MatchedPair[];
  dimensions: { dimension: string; score: number }[];
  skill_mastery: SkillMasteryRow[];
  growth_timeline: { label: string; overall_score: number; code_score: number; explanation_score: number; mode: string }[];
  ml_prediction: MLPrediction;
  recent_attempts: any[];
  due_reviews: any[];
  recommended_next_challenge: any;
}

export const StudentDashboardPage: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest<DashboardData>('/api/dashboard')
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <Layout>
        <div className="py-20 text-center text-sm text-slate-400">Loading verified DB telemetry...</div>
      </Layout>
    );
  }

  if (error || !data) {
    return (
      <Layout>
        <div className="sp-card p-6 text-rose-300 text-sm">{error || 'Unable to load dashboard.'}</div>
      </Layout>
    );
  }

  const gap = data.gap_summary;

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-white">Student Capability Dashboard</h1>
            <p className="text-xs text-slate-400">
              Live database records · {data.total_attempts} evaluations · {gap.matched_pairs_count} matched pair(s)
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/challenges" className="sp-btn-primary text-xs">
              <Sparkles className="h-3.5 w-3.5" />
              New Challenge
            </Link>
            <Link to="/passport" className="sp-btn-secondary text-xs">
              <Award className="h-3.5 w-3.5" />
              Skill Passport
            </Link>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="sp-card p-5">
            <div className="text-xs text-slate-400">Overall Capability</div>
            <div className="mt-1 text-3xl font-extrabold text-white">
              {data.overall_capability_score.toFixed(1)}
              <span className="text-xs font-normal text-slate-500">/100</span>
            </div>
            <div className="mt-2 text-[11px] text-electric-400">Weighted independent + rubric + retention</div>
          </div>

          <div className="sp-card p-5">
            <div className="text-xs text-slate-400">AI-Assisted vs Independent</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-violet-400">{data.ai_assisted_avg.toFixed(1)}</span>
              <span className="text-xs text-slate-500">vs</span>
              <span className="text-2xl font-bold text-electric-400">{data.independent_avg.toFixed(1)}</span>
            </div>
            <div className="mt-2 text-[11px] text-slate-400">
              {gap.average_gap !== null ? `Mean delta: ${gap.average_gap > 0 ? '+' : ''}${gap.average_gap} pts` : 'No matched pairs yet'}
            </div>
          </div>

          <div className="sp-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Transfer Gap Status</span>
              <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-mono text-slate-300">
                {gap.matched_pairs_count}/3 pairs
              </span>
            </div>
            <div className="mt-1.5 text-sm font-bold text-amber-300 uppercase tracking-wide">
              {gap.status_label.replace(/_/g, ' ')}
            </div>
            <div className="mt-1.5 text-[11px] text-slate-400">
              Confidence: <span className="text-slate-200">{gap.confidence}</span>
            </div>
          </div>

          <div className="sp-card p-5">
            <div className="text-xs text-slate-400">Retention Index</div>
            <div className="mt-1 text-3xl font-extrabold text-emerald-400">
              {data.retention_avg.toFixed(1)}
              <span className="text-xs font-normal text-slate-500">%</span>
            </div>
            <div className="mt-2 text-[11px] text-slate-400">
              {data.due_reviews.length} spaced re-test(s) pending
            </div>
          </div>
        </div>

        {/* Ethical Guardrail Banner */}
        <div
          className={`sp-card p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            gap.sufficient_evidence ? 'border-electric-500/40' : 'border-amber-500/40 bg-amber-950/10'
          }`}
        >
          <div className="flex items-start gap-3">
            <AlertCircle
              className={`h-5 w-5 shrink-0 mt-0.5 ${
                gap.sufficient_evidence ? 'text-electric-400' : 'text-amber-400'
              }`}
            />
            <div>
              <div className="text-xs font-bold text-white">
                {gap.sufficient_evidence ? 'Comparable Pair Evidence Verified' : 'Ethical Statistical Guardrail Active'}
              </div>
              <p className="text-xs text-slate-300 mt-0.5">{gap.display_message}</p>
            </div>
          </div>
          <Link to="/skill-gap" className="sp-btn-secondary text-xs shrink-0">
            <Brain className="h-3.5 w-3.5" />
            Inspect Gap Analysis
          </Link>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="sp-card p-5 lg:col-span-2">
            <h2 className="text-sm font-bold text-white mb-1">Matched AI-Assisted vs Independent Pairs</h2>
            <p className="text-xs text-slate-400 mb-4">
              Scores from comparable-but-different challenges sharing identical skill tags
            </p>
            {data.matched_pairs.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.matched_pairs}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="pair_group_id" stroke="#94a3b8" fontSize={11} />
                    <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={11} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#091124', borderColor: '#334155', borderRadius: 12 }}
                    />
                    <Bar dataKey="ai_assisted_score" name="AI-Assisted" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="independent_score" name="Independent" fill="#38BDF8" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-xs text-slate-500">
                Complete an AI-assisted + comparable independent pair to plot comparison.
              </div>
            )}
          </div>

          <div className="sp-card p-5">
            <h2 className="text-sm font-bold text-white mb-1">5-Dimension Capability Radar</h2>
            <p className="text-xs text-slate-400 mb-2">Programming, concepts, logic, independence, retention</p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={data.dimensions}>
                  <PolarGrid stroke="#1e293b" />
                  <PolarAngleAxis dataKey="dimension" stroke="#cbd5e1" fontSize={10} />
                  <Radar dataKey="score" stroke="#38BDF8" fill="#8B5CF6" fillOpacity={0.45} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Growth Timeline & Recommendations */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="sp-card p-5 lg:col-span-2">
            <h2 className="text-sm font-bold text-white mb-1">Skill Growth Over Time</h2>
            <p className="text-xs text-slate-400 mb-4">Chronological assessment trajectory (code + explanation rubric)</p>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.growth_timeline}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="label" stroke="#94a3b8" fontSize={10} />
                  <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={11} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#091124', borderColor: '#334155', borderRadius: 12 }}
                  />
                  <Area
                    type="monotone"
                    dataKey="overall_score"
                    name="Overall Score"
                    stroke="#38BDF8"
                    fill="#38BDF8"
                    fillOpacity={0.2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="sp-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Compass className="h-4 w-4 text-violet-400" />
                ML Recommendation
              </h2>
              <span className="rounded-full bg-amber-500/15 border border-amber-400/30 px-2 py-0.5 text-[10px] text-amber-300">
                {data.ml_prediction.data_source_tag}
              </span>
            </div>

            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3.5 space-y-1.5">
              <div className="text-xs text-slate-400">Next Performance Estimate</div>
              <div className="text-2xl font-extrabold text-electric-400">
                {data.ml_prediction.next_performance_estimate.toFixed(1)}/100
              </div>
              <div className="text-[11px] text-slate-400">
                Recommended Difficulty:{' '}
                <span className="text-violet-300 font-semibold uppercase">
                  {data.ml_prediction.personalized_difficulty}
                </span>
              </div>
            </div>

            {data.recommended_next_challenge && (
              <div className="rounded-xl bg-violet-950/30 border border-violet-500/30 p-3.5 space-y-2">
                <div className="text-[11px] uppercase tracking-wider text-violet-300 font-semibold">
                  Recommended Independent Challenge
                </div>
                <div className="text-sm font-bold text-white">{data.recommended_next_challenge.title}</div>
                <Link
                  to={`/assess/independent/${data.recommended_next_challenge.id}`}
                  className="sp-btn-primary w-full text-xs py-2"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Launch Independent Check
                </Link>
              </div>
            )}

            <Link to="/roadmap" className="sp-btn-secondary w-full text-xs py-2">
              View Full Personalized Roadmap
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* BKT Mastery + Recent History */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="sp-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white">BKT Skill Tag Mastery</h2>
              <Link to="/retention" className="text-xs text-electric-400 hover:underline flex items-center gap-1">
                <Timer className="h-3.5 w-3.5" />
                Retention Schedule
              </Link>
            </div>
            <div className="space-y-2.5">
              {data.skill_mastery.map((m) => (
                <div key={m.id} className="rounded-xl bg-slate-950/60 border border-slate-800 p-3">
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-mono text-slate-200">{m.skill_tag}</span>
                    <span className="text-electric-400 font-semibold">
                      {(m.p_mastery * 100).toFixed(1)}% mastery · {m.effective_retention}% retention
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-violet-500 to-electric-400"
                      style={{ width: `${Math.min(100, m.p_mastery * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="sp-card p-5 space-y-3">
            <h2 className="text-sm font-bold text-white">Recent Evaluation History</h2>
            <div className="space-y-2">
              {data.recent_attempts.map((a) => (
                <Link
                  key={a.id}
                  to={`/reports/${a.id}`}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/60 p-3 hover:border-electric-400/50 transition"
                >
                  <div>
                    <div className="text-xs font-semibold text-white">{a.challenge_title}</div>
                    <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                      <Code2 className="h-3 w-3" />
                      <span>{a.language}</span>
                      <span>·</span>
                      <span className={a.mode === 'ai_assisted' ? 'text-violet-400' : 'text-electric-400'}>
                        {a.mode}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-extrabold text-white">{Number(a.overall_score).toFixed(1)}</div>
                    <div className="text-[10px] text-slate-500">{a.created_at.slice(0, 10)}</div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};
