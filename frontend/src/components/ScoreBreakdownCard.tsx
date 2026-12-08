import React from 'react';
import { ScoreResult } from '@/types/api';

export const ScoreBreakdownCard: React.FC<{
  title: string;
  score: ScoreResult;
  accent?: 'violet' | 'electric' | 'emerald';
}> = ({ title, score, accent = 'electric' }) => {
  const colorMap = {
    violet: 'text-violet-400 border-violet-500/30',
    electric: 'text-electric-400 border-electric-500/30',
    emerald: 'text-emerald-400 border-emerald-500/30',
  };

  return (
    <div className={`sp-card p-5 border ${colorMap[accent]}`}>
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold text-slate-200">{title}</h3>
        <span className={`text-2xl font-extrabold ${colorMap[accent].split(' ')[0]}`}>
          {score.value.toFixed(1)}
          <span className="text-xs font-normal text-slate-400">/100</span>
        </span>
      </div>
      <p className="text-xs text-slate-400 mb-4">{score.explanation}</p>
      <div className="space-y-2.5">
        {score.components.map((c) => (
          <div key={c.name} className="rounded-xl bg-slate-950/60 border border-slate-800/80 p-3">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-slate-200">
                {c.name} <span className="text-slate-500">({Math.round(c.weight * 100)}%)</span>
              </span>
              <span className="text-electric-400 font-mono">
                {c.raw_score.toFixed(1)} → +{c.weighted_contribution.toFixed(1)}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 to-electric-400"
                style={{ width: `${Math.min(100, Math.max(0, c.raw_score))}%` }}
              />
            </div>
            <p className="mt-1.5 text-[11px] text-slate-400">{c.detail}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
