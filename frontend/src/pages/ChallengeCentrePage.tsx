import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Code2, ShieldCheck, Sparkles, Wand2 } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { apiRequest } from '@/lib/api';
import { Challenge } from '@/types/api';

const LANGUAGES = ['all', 'python', 'java', 'c', 'cpp', 'sql'] as const;
const DIFFICULTIES = ['all', 'beginner', 'intermediate', 'advanced'] as const;

export const ChallengeCentrePage: React.FC = () => {
  const navigate = useNavigate();
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [langFilter, setLangFilter] = useState<string>('all');
  const [diffFilter, setDiffFilter] = useState<string>('all');
  const [genLang, setGenLang] = useState<'python' | 'java' | 'c' | 'cpp' | 'sql'>('python');
  const [genDiff, setGenDiff] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner');
  const [generating, setGenerating] = useState(false);
  const [genBanner, setGenBanner] = useState<string>('');
  const [loading, setLoading] = useState(true);

  const loadChallenges = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (langFilter !== 'all') params.set('language', langFilter);
    if (diffFilter !== 'all') params.set('difficulty', diffFilter);
    apiRequest<{ challenges: Challenge[] }>(`/api/challenges?${params.toString()}`)
      .then((res) => setChallenges(res.challenges))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadChallenges();
  }, [langFilter, diffFilter]);

  const handleGenerate = async () => {
    setGenerating(true);
    setGenBanner('');
    try {
      const res = await apiRequest<{ challenge: Challenge }>('/api/ai/generate-challenge', {
        method: 'POST',
        body: JSON.stringify({
          language: genLang,
          difficulty: genDiff,
          variant_role: 'ai_assisted',
        }),
      });
      const ch = res.challenge;
      setGenBanner(
        `Generated "${ch.title}" (Model mode: ${ch.model_mode}, schema_validated=${String(ch.schema_validated)}, fallback_used=${String(ch.fallback_used)}). Launching AI-Assisted Workspace...`
      );
      setTimeout(() => navigate(`/assess/ai-assisted/${ch.id}`), 700);
    } catch (e: any) {
      setGenBanner(e.message || 'Generation failed.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-white">Challenge Centre</h1>
            <p className="text-xs text-slate-400">
              Comparable-but-different pairs across Python, Java, C, C++, and SQL
            </p>
          </div>
        </div>

        {/* AI Challenge Generator */}
        <div className="sp-card p-5 border border-violet-500/30 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Wand2 className="h-4 w-4 text-violet-400" />
            Generate Matched Challenge (MiniMind + Strict JSON Schema Fallback)
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Language</label>
              <select
                value={genLang}
                onChange={(e) => setGenLang(e.target.value as any)}
                className="sp-input py-2 text-xs w-36"
              >
                <option value="python">Python</option>
                <option value="java">Java</option>
                <option value="c">C</option>
                <option value="cpp">C++</option>
                <option value="sql">SQL</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Difficulty</label>
              <select
                value={genDiff}
                onChange={(e) => setGenDiff(e.target.value as any)}
                className="sp-input py-2 text-xs w-40"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
            <button
              type="button"
              onClick={handleGenerate}
              disabled={generating}
              className="sp-btn-primary text-xs py-2.5"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {generating ? 'Generating & Validating JSON...' : 'Generate & Start AI-Assisted'}
            </button>
          </div>
          {genBanner && (
            <div className="rounded-xl bg-violet-950/40 border border-violet-500/40 p-3 text-xs text-violet-200">
              {genBanner}
            </div>
          )}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex flex-wrap gap-1.5">
            {LANGUAGES.map((l) => (
              <button
                key={l}
                onClick={() => setLangFilter(l)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold uppercase transition ${
                  langFilter === l
                    ? 'bg-electric-500/20 text-electric-300 border border-electric-400/40'
                    : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {DIFFICULTIES.map((d) => (
              <button
                key={d}
                onClick={() => setDiffFilter(d)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                  diffFilter === d
                    ? 'bg-violet-500/20 text-violet-300 border border-violet-400/40'
                    : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm text-slate-400">Loading challenges...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {challenges.map((c) => (
              <div key={c.id} className="sp-card-hover p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-mono uppercase text-electric-300">
                      <Code2 className="h-3 w-3" />
                      {c.language} · {c.difficulty}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                        c.variant_role === 'ai_assisted'
                          ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30'
                          : 'bg-electric-500/20 text-electric-300 border border-electric-500/30'
                      }`}
                    >
                      {c.variant_role.replace('_', '-')}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white">{c.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{c.statement}</p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {c.skill_tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-slate-950 border border-slate-800 px-2 py-0.5 font-mono text-[10px] text-slate-400"
                      >
                        #{tag}
                      </span>
                    ))}
                    <span className="rounded-md bg-slate-950 border border-slate-800 px-2 py-0.5 font-mono text-[10px] text-slate-500">
                      pair:{c.pair_group_id}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2 pt-2 border-t border-slate-800/80">
                  {c.variant_role !== 'independent' && (
                    <Link
                      to={`/assess/ai-assisted/${c.id}`}
                      className="sp-btn-primary flex-1 text-xs py-2"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Solve AI-Assisted
                    </Link>
                  )}
                  {c.variant_role !== 'ai_assisted' && (
                    <Link
                      to={`/assess/independent/${c.id}`}
                      className="sp-btn-secondary flex-1 text-xs py-2 border-electric-500/40 text-electric-300"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Prove Independent
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};
