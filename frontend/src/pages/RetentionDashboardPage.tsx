import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CheckCircle2, Clock, Play, Timer } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { apiRequest } from '@/lib/api';
import { SkillMasteryRow } from '@/types/api';

export const RetentionDashboardPage: React.FC = () => {
  const [data, setData] = useState<{
    retention_index: number;
    skill_mastery: SkillMasteryRow[];
    reviews: any[];
  } | null>(null);

  useEffect(() => {
    apiRequest<any>('/api/retention').then(setData);
  }, []);

  if (!data) {
    return (
      <Layout>
        <div className="py-20 text-center text-sm text-slate-400">Loading retention schedule...</div>
      </Layout>
    );
  }

  const chartData = data.skill_mastery.map((m) => ({
    skill: m.skill_tag,
    mastery: Number((m.p_mastery * 100).toFixed(1)),
    retention: m.effective_retention,
  }));

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
              <Timer className="h-6 w-6 text-emerald-400" />
              Knowledge Retention & BKT Dashboard
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Bayesian Knowledge Tracing mastery + exponential spaced retention tracking
            </p>
          </div>
          <div className="sp-card px-5 py-3 text-right">
            <div className="text-[11px] text-slate-400">Overall Retention Index</div>
            <div className="text-2xl font-extrabold text-emerald-400">{data.retention_index.toFixed(1)}%</div>
          </div>
        </div>

        <div className="sp-card p-5">
          <h2 className="text-sm font-bold text-white mb-4">BKT Mastery vs. Decayed Retention by Skill Tag</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="skill" stroke="#94a3b8" fontSize={11} />
                <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#091124', borderColor: '#334155', borderRadius: 12 }} />
                <Bar dataKey="mastery" name="BKT Mastery %" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
                <Bar dataKey="retention" name="Effective Retention %" fill="#10B981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="sp-card p-5 space-y-3">
          <h2 className="text-sm font-bold text-white">Spaced Re-Test Queue</h2>
          <div className="space-y-2.5">
            {data.reviews.map((r) => (
              <div
                key={r.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        r.status === 'due'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                          : r.status === 'completed'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {r.status}
                    </span>
                    <span className="font-mono text-xs text-electric-300">#{r.skill_tag}</span>
                  </div>
                  <div className="text-sm font-bold text-white">{r.challenge_title}</div>
                  <div className="text-[11px] text-slate-400 flex items-center gap-2">
                    <Clock className="h-3 w-3" />
                    Scheduled: {r.scheduled_for.slice(0, 10)} · Interval: {r.interval_days}d
                  </div>
                </div>
                {r.status !== 'completed' ? (
                  <Link
                    to={`/assess/independent/${r.challenge_id}?reviewId=${r.id}`}
                    className="sp-btn-primary text-xs py-2"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Take Spaced Re-Test
                  </Link>
                ) : (
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" />
                    Score: {Number(r.retention_score).toFixed(1)}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
};
