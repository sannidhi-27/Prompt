import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, ShieldCheck, Sparkles } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { apiRequest } from '@/lib/api';

export const PersonalizedRoadmapPage: React.FC = () => {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    apiRequest<any>('/api/roadmap').then(setData);
  }, []);

  if (!data) {
    return (
      <Layout>
        <div className="py-20 text-center text-sm text-slate-400">Building ML-driven learning roadmap...</div>
      </Layout>
    );
  }

  const pred = data.ml_prediction;

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
              <Compass className="h-6 w-6 text-electric-400" />
              Personalized Capability Roadmap
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Powered by scikit-learn GradientBoosting & RandomForest models ({pred.model_version})
            </p>
          </div>
          <span className="rounded-full bg-amber-500/15 border border-amber-400/30 px-3 py-1 text-xs text-amber-300">
            {pred.data_source_tag}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="sp-card p-5">
            <div className="text-xs text-slate-400">Next Performance Estimate</div>
            <div className="mt-1 text-3xl font-extrabold text-electric-400">
              {pred.next_performance_estimate.toFixed(1)}/100
            </div>
          </div>
          <div className="sp-card p-5">
            <div className="text-xs text-slate-400">Personalized Difficulty</div>
            <div className="mt-1 text-2xl font-extrabold uppercase text-violet-400">
              {data.personalized_difficulty}
            </div>
          </div>
          <div className="sp-card p-5">
            <div className="text-xs text-slate-400">Primary Focus Dimension</div>
            <div className="mt-1 text-xl font-bold capitalize text-white">
              {pred.primary_weak_dimension.replace(/_/g, ' ')}
            </div>
          </div>
        </div>

        <div className="sp-card p-5 space-y-4">
          <h2 className="text-sm font-bold text-white">Actionable Milestones</h2>
          <div className="space-y-3">
            {data.milestones.map((m: any) => (
              <div
                key={m.step}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-violet-500/20 px-2 py-0.5 text-[10px] font-mono text-violet-300">
                      STEP 0{m.step}
                    </span>
                    <span className="text-xs uppercase font-semibold text-electric-400">{m.status}</span>
                  </div>
                  <div className="text-sm font-bold text-white">{m.title}</div>
                  <div className="text-xs text-slate-400">{m.detail}</div>
                </div>
                {m.target_challenge_id && (
                  <Link
                    to={`/assess/independent/${m.target_challenge_id}`}
                    className="sp-btn-primary text-xs py-2 shrink-0"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Start: {m.target_challenge_title}
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="sp-card p-5 space-y-3">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-violet-400" />
            Recommended Practice Topics
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {data.recommended_topics.map((topic: string) => (
              <div key={topic} className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5 text-xs text-slate-200">
                {topic}
              </div>
            ))}
          </div>
          {data.recommended_challenge && (
            <div className="pt-2">
              <Link to={`/assess/independent/${data.recommended_challenge.id}`} className="sp-btn-secondary text-xs">
                Open Next Recommended Challenge
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};
