import React, { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, Brain, ShieldAlert } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { apiRequest } from '@/lib/api';
import { GapSummary, MLPrediction, MatchedPair } from '@/types/api';

export const SkillGapPage: React.FC = () => {
  const [data, setData] = useState<{
    gap_summary: GapSummary;
    matched_pairs: MatchedPair[];
    dimensions: { dimension: string; score: number }[];
    ai_assisted_avg: number;
    independent_avg: number;
    ml_prediction: MLPrediction;
    guardrail_policy: { minimum_pairs_required: number; accusatory_labels_disabled: boolean; formula: string };
  } | null>(null);

  useEffect(() => {
    apiRequest<any>('/api/skill-gap').then(setData);
  }, []);

  if (!data) {
    return (
      <Layout>
        <div className="py-20 text-center text-sm text-slate-400">Analyzing matched capability pairs...</div>
      </Layout>
    );
  }

  const gap = data.gap_summary;

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <Brain className="h-6 w-6 text-violet-400" />
            AI Dependency & Skill Gap Analysis
          </h1>
          <p className="text-xs text-slate-400 mt-1">{data.guardrail_policy.formula}</p>
        </div>

        <div className="sp-card p-5 border border-violet-500/30 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-bold text-white flex items-center gap-2">
              {gap.sufficient_evidence ? (
                <ShieldAlert className="h-4 w-4 text-electric-400" />
              ) : (
                <AlertTriangle className="h-4 w-4 text-amber-400" />
              )}
              Status: {gap.status_label.replace(/_/g, ' ').toUpperCase()}
            </span>
            <span className="rounded-full bg-slate-800 px-3 py-0.5 text-xs font-mono text-slate-300">
              Pairs: {gap.matched_pairs_count} / {gap.minimum_pairs_required} required · Confidence: {gap.confidence}
            </span>
          </div>
          <p className="text-xs text-slate-300">{gap.display_message}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="sp-card p-5">
            <h2 className="text-sm font-bold text-white mb-4">Matched Pair Delta (AI-Assisted vs Independent)</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.matched_pairs}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="pair_group_id" stroke="#94a3b8" fontSize={11} />
                  <YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={11} />
                  <Tooltip contentStyle={{ backgroundColor: '#091124', borderColor: '#334155', borderRadius: 12 }} />
                  <Bar dataKey="ai_assisted_score" name="AI-Assisted" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="independent_score" name="Independent" fill="#38BDF8" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="sp-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white">ML Weak-Dimension Risk Estimate</h2>
              <span className="rounded-full bg-amber-500/15 border border-amber-400/30 px-2 py-0.5 text-[10px] text-amber-300">
                {data.ml_prediction.data_source_tag}
              </span>
            </div>
            <div className="space-y-2.5">
              {data.ml_prediction.skill_gaps.map((sg) => (
                <div key={sg.dimension} className="rounded-xl bg-slate-950/70 border border-slate-800 p-3">
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="capitalize text-slate-200">{sg.dimension.replace(/_/g, ' ')}</span>
                    <span className="font-mono text-electric-400">{(sg.gap_probability * 100).toFixed(1)}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-violet-500 to-electric-400"
                      style={{ width: `${sg.gap_probability * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Matched Pairs Table */}
        <div className="sp-card p-5 overflow-x-auto">
          <h2 className="text-sm font-bold text-white mb-3">Matched Comparable Challenge Pairs</h2>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2 pr-4">Pair Group</th>
                <th className="py-2 pr-4">Language / Diff</th>
                <th className="py-2 pr-4">AI-Assisted</th>
                <th className="py-2 pr-4">Independent</th>
                <th className="py-2">Observed Gap</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {data.matched_pairs.map((p) => (
                <tr key={p.pair_group_id}>
                  <td className="py-3 pr-4 font-mono text-slate-200">{p.pair_group_id}</td>
                  <td className="py-3 pr-4 text-slate-300">
                    {p.language} · {p.difficulty}
                  </td>
                  <td className="py-3 pr-4 text-violet-300 font-semibold">{p.ai_assisted_score}</td>
                  <td className="py-3 pr-4 text-electric-300 font-semibold">{p.independent_score}</td>
                  <td className={`py-3 font-mono font-bold ${p.gap >= 15 ? 'text-amber-300' : 'text-emerald-300'}`}>
                    {p.gap > 0 ? `+${p.gap}` : p.gap} pts
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
};
