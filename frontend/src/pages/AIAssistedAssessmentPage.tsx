import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Bot, Lightbulb, Send, Sparkles } from 'lucide-react';
import { CodeEditorBox } from '@/components/CodeEditorBox';
import { Layout } from '@/components/Layout';
import { apiRequest } from '@/lib/api';
import { Challenge, TestRunResult } from '@/types/api';

export const AIAssistedAssessmentPage: React.FC = () => {
  const { challengeId } = useParams<{ challengeId?: string }>();
  const navigate = useNavigate();

  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [code, setCode] = useState('');
  const [explanation, setExplanation] = useState('');
  const [testRun, setTestRun] = useState<TestRunResult | null>(null);
  const [runningTests, setRunningTests] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintLevel, setHintLevel] = useState(1);
  const [hints, setHints] = useState<{ level: number; hint: string; model_mode: string }[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [chatLog, setChatLog] = useState<{ role: 'user' | 'ai'; text: string; mode?: string }[]>([]);
  const [chatLoading, setChatLoading] = useState(false);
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
            '/api/challenges?variant_role=ai_assisted'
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

  const handleRequestHint = async (lvl: number) => {
    if (!challenge) return;
    try {
      const failing = testRun?.tests.filter((t) => !t.passed).map((t) => t.name).join(', ') || '';
      const res = await apiRequest<{ level: number; hint: string; model_mode: string }>('/api/ai/hint', {
        method: 'POST',
        body: JSON.stringify({
          challenge_id: challenge.id,
          level: lvl,
          current_code: code,
          failing_test_summary: failing,
        }),
      });
      setHints((prev) => [...prev, res]);
      setHintsUsed((h) => h + 1);
      setHintLevel(Math.min(3, lvl + 1));
    } catch (e: any) {
      setError(e.message);
    }
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!challenge || !chatInput.trim()) return;
    const msg = chatInput.trim();
    setChatInput('');
    setChatLog((prev) => [...prev, { role: 'user', text: msg }]);
    setChatLoading(true);
    try {
      const res = await apiRequest<{ reply: string; model_mode: string }>('/api/ai/assist', {
        method: 'POST',
        body: JSON.stringify({
          challenge_id: challenge.id,
          message: msg,
          current_code: code,
        }),
      });
      setChatLog((prev) => [...prev, { role: 'ai', text: res.reply, mode: res.model_mode }]);
    } catch (e: any) {
      setChatLog((prev) => [...prev, { role: 'ai', text: `Error: ${e.message}` }]);
    } finally {
      setChatLoading(false);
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
          mode: 'ai_assisted',
          submitted_code: code,
          explanation_text: explanation,
          hints_used: hintsUsed,
          ai_assist_count: chatLog.filter((m) => m.role === 'user').length,
          ai_chat_log: chatLog,
          duration_sec: duration,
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
      <Layout>
        <div className="py-20 text-center text-sm text-slate-400">
          {error || 'Loading AI-Assisted Assessment Workspace...'}
        </div>
      </Layout>
    );
  }

  return (
    <Layout minimal>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/20 border border-violet-500/40 px-3 py-0.5 text-[11px] font-semibold text-violet-300">
              <Sparkles className="h-3 w-3" />
              AI-Assisted Assessment Mode · Hints & AI Coach Enabled
            </span>
            <h1 className="mt-1.5 text-xl font-extrabold text-white">{challenge.title}</h1>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
            <span>{challenge.language.toUpperCase()}</span>
            <span>·</span>
            <span>{challenge.difficulty}</span>
            <span>·</span>
            <span>pair: {challenge.pair_group_id}</span>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-950/30 p-3 text-xs text-rose-300">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Prompt + AI Assistant + Hints */}
          <div className="lg:col-span-5 space-y-4">
            <div className="sp-card p-5 space-y-3">
              <h2 className="text-sm font-bold text-white">Problem Statement</h2>
              <p className="text-xs text-slate-300 leading-relaxed">{challenge.statement}</p>
              <div className="space-y-1">
                <div className="text-[11px] font-semibold text-slate-400 uppercase">Constraints</div>
                <ul className="list-disc pl-4 space-y-1 text-xs text-slate-400">
                  {challenge.constraints.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {challenge.skill_tags.map((t) => (
                  <span key={t} className="rounded-md bg-slate-950 border border-slate-800 px-2 py-0.5 text-[10px] font-mono text-electric-300">
                    #{t}
                  </span>
                ))}
              </div>
            </div>

            {/* Progressive Adaptive Hints */}
            <div className="sp-card p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Lightbulb className="h-4 w-4 text-amber-400" />
                  Adaptive Hints (3 Progressive Levels)
                </span>
                <button
                  type="button"
                  onClick={() => handleRequestHint(hintLevel)}
                  className="sp-btn-secondary px-3 py-1.5 text-xs"
                >
                  Request Level {hintLevel} Hint
                </button>
              </div>
              {hints.length > 0 && (
                <div className="space-y-2">
                  {hints.map((h, i) => (
                    <div key={i} className="rounded-xl bg-amber-950/20 border border-amber-500/30 p-3 text-xs text-amber-100">
                      <div className="text-[10px] font-mono text-amber-300 mb-1">
                        Level {h.level} · MiniMind mode: {h.model_mode}
                      </div>
                      {h.hint}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* AI Coach Chat */}
            <div className="sp-card p-4 space-y-3">
              <div className="text-xs font-bold text-white flex items-center gap-1.5">
                <Bot className="h-4 w-4 text-violet-400" />
                AI-Assisted Coach (Logged for Comparison)
              </div>
              <div className="max-h-48 overflow-y-auto space-y-2 rounded-xl bg-slate-950/70 p-3 border border-slate-800">
                {chatLog.length === 0 ? (
                  <div className="text-[11px] text-slate-500">
                    Ask for decomposition guidance, edge cases, or syntax help.
                  </div>
                ) : (
                  chatLog.map((m, idx) => (
                    <div
                      key={idx}
                      className={`rounded-lg p-2.5 text-xs ${
                        m.role === 'user'
                          ? 'bg-violet-600/20 text-violet-100 ml-6'
                          : 'bg-slate-900 text-slate-200 mr-6 border border-slate-800'
                      }`}
                    >
                      {m.mode && (
                        <div className="text-[10px] font-mono text-electric-400 mb-0.5">
                          MiniMind: {m.mode}
                        </div>
                      )}
                      {m.text}
                    </div>
                  ))
                )}
              </div>
              <form onSubmit={handleSendChat} className="flex gap-2">
                <input
                  className="sp-input py-2 text-xs"
                  placeholder="Ask the AI assistant..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                />
                <button type="submit" disabled={chatLoading} className="sp-btn-primary px-3 py-2 text-xs">
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>
          </div>

          {/* Right: Code Editor + Explanation + Submit */}
          <div className="lg:col-span-7 space-y-4">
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
                Conceptual Explanation (Scored Deterministically by Concept Rubric)
              </label>
              <p className="text-[11px] text-slate-400">
                Explain your algorithm, data structures, time/space complexity, and edge-case handling in your own words.
              </p>
              <textarea
                rows={4}
                className="sp-input text-xs"
                placeholder="Example: We iterate through the list in O(n) time, check each element using modulo..."
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="sp-btn-primary px-6 py-3 text-sm"
              >
                {submitting ? 'Evaluating & Updating BKT...' : 'Submit & Evaluate AI-Assisted Attempt'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};
