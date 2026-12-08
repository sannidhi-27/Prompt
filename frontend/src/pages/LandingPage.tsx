import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Brain,
  CheckCircle2,
  Code2,
  Cpu,
  ShieldCheck,
  Sparkles,
  Timer,
} from 'lucide-react';
import { Layout } from '@/components/Layout';
import { useAuth } from '@/context/AuthContext';

export const LandingPage: React.FC = () => {
  const { user } = useAuth();

  return (
    <Layout>
      <div className="space-y-14 py-6">
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="relative overflow-hidden rounded-3xl border border-violet-500/30 bg-gradient-to-br from-[#0B132B] via-[#091124] to-[#121638] p-8 md:p-14 shadow-2xl"
        >
          <div className="max-w-3xl space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-electric-400/40 bg-electric-500/10 px-3.5 py-1 text-xs font-semibold text-electric-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Human Capability Verification Platform · Not an AI-Cheating Detector
            </span>

            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white leading-tight">
              AI Can Do the Work.{' '}
              <span className="bg-gradient-to-r from-violet-400 to-electric-400 bg-clip-text text-transparent">
                Prove You Can Too.
              </span>
            </h1>

            <p className="text-base md:text-lg text-slate-300 leading-relaxed">
              SKILLPROOF 2.0 pairs AI-assisted problem solving with comparable-but-different
              independent challenges, sandboxed automated test execution, deterministic explanation
              rubrics, Bayesian Knowledge Tracing, and ML skill-gap intelligence.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to={user ? '/dashboard' : '/auth'}
                className="sp-btn-primary px-6 py-3 text-sm"
              >
                {user ? 'Open Student Dashboard' : 'Start Verification Demo'}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/challenges" className="sp-btn-secondary px-6 py-3 text-sm">
                Explore Challenge Centre
              </Link>
              <Link to="/model-lab" className="sp-btn-secondary px-5 py-3 text-sm">
                Inspect AI Model Lab
              </Link>
            </div>
          </div>
        </motion.section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              icon: Sparkles,
              title: '1. Matched AI vs. Independent Pairs',
              desc: 'Solve a challenge with adaptive AI assistance, then prove independent transfer on an isomorphic variant with the same skill tags.',
              accent: 'text-violet-400',
            },
            {
              icon: Code2,
              title: '2. Deterministic Hybrid Evaluation',
              desc: 'MiniMind never assigns numeric grades. Sandboxed tests (Python, Java, C, C++, SQL) + concept rubrics compute transparent scores.',
              accent: 'text-electric-400',
            },
            {
              icon: Brain,
              title: '3. Ethical Gap & Retention Intelligence',
              desc: 'Requires >= 3 comparable pairs before reporting a gap, avoids accusatory labels, and tracks spaced retention via BKT & scikit-learn.',
              accent: 'text-emerald-400',
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.title} className="sp-card-hover p-6 space-y-3">
                <Icon className={`h-7 w-7 ${card.accent}`} />
                <h2 className="text-lg font-bold text-white">{card.title}</h2>
                <p className="text-sm text-slate-400 leading-relaxed">{card.desc}</p>
              </div>
            );
          })}
        </section>

        <section className="sp-card p-6 md:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl font-bold text-white">End-to-End Verification Flow</h2>
              <p className="text-sm text-slate-400">
                Every score, BKT mastery update, retention schedule, and Skill Passport badge is persisted in the database.
              </p>
            </div>
            <Link to="/auth" className="sp-btn-primary text-xs">
              Launch Live Demo
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-6 gap-3 text-xs">
            {[
              { icon: Code2, label: 'Pick Language & Generate' },
              { icon: Sparkles, label: 'Solve with AI Help' },
              { icon: ShieldCheck, label: 'Comparable Independent' },
              { icon: CheckCircle2, label: 'Sandboxed Tests + Rubric' },
              { icon: Timer, label: 'BKT & Gap Analysis' },
              { icon: Award, label: 'Skill Passport Updated' },
            ].map((step, i) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.label}
                  className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 flex flex-col items-start gap-2"
                >
                  <div className="flex items-center justify-between w-full">
                    <Icon className="h-4 w-4 text-electric-400" />
                    <span className="font-mono text-[10px] text-slate-500">0{i + 1}</span>
                  </div>
                  <span className="font-semibold text-slate-200">{step.label}</span>
                </div>
              );
            })}
          </div>
          <div className="mt-5 flex items-center gap-2 text-xs text-slate-400">
            <Cpu className="h-4 w-4 text-violet-400" />
            <span>
              Honest AI Telemetry: MiniMind modes are transparently tagged as CONNECTED, SIMULATED, or UNAVAILABLE, and ML predictions carry{' '}
              <code className="text-amber-300">synthetic — not real-world accuracy</code>.
            </span>
          </div>
        </section>
      </div>
    </Layout>
  );
};
