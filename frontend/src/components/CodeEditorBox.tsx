import React from 'react';
import { CheckCircle2, Play, Terminal, XCircle } from 'lucide-react';
import { TestRunResult } from '@/types/api';

interface Props {
  language: string;
  code: string;
  onChange: (val: string) => void;
  onRunTests: () => void;
  running: boolean;
  testRun: TestRunResult | null;
  readOnly?: boolean;
}

export const CodeEditorBox: React.FC<Props> = ({
  language,
  code,
  onChange,
  onRunTests,
  running,
  testRun,
  readOnly = false,
}) => {
  return (
    <div className="space-y-4">
      <div className="sp-card overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-800 bg-[#080F22] px-4 py-2.5">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4 text-electric-400" />
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              {language} Sandbox Editor
            </span>
          </div>
          <button
            type="button"
            onClick={onRunTests}
            disabled={running}
            className="inline-flex items-center gap-1.5 rounded-lg bg-electric-500/20 border border-electric-400/40 px-3 py-1.5 text-xs font-semibold text-electric-300 hover:bg-electric-500/30 transition disabled:opacity-50"
          >
            <Play className="h-3.5 w-3.5" />
            {running ? 'Running Sandbox...' : 'Run Automated Tests'}
          </button>
        </div>
        <textarea
          value={code}
          onChange={(e) => onChange(e.target.value)}
          readOnly={readOnly}
          spellCheck={false}
          rows={14}
          className="w-full resize-y bg-[#050914] p-4 font-mono text-sm leading-relaxed text-slate-100 focus:outline-none"
        />
      </div>

      {testRun && (
        <div className="sp-card p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-semibold text-slate-200">
              Sandboxed Test Results ({testRun.passed_tests}/{testRun.total_tests} passed · {testRun.pass_rate}%)
            </div>
            <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-mono text-slate-400">
              driver: {testRun.sandbox_driver || 'local_subprocess'}
            </span>
          </div>
          {testRun.compile_error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-950/30 p-3 font-mono text-xs text-rose-300 whitespace-pre-wrap">
              {testRun.compile_error}
            </div>
          )}
          <div className="space-y-2">
            {testRun.tests.map((t) => (
              <div
                key={t.test_id}
                className={`rounded-xl border p-3 text-xs ${
                  t.passed
                    ? 'border-emerald-500/30 bg-emerald-950/20'
                    : 'border-rose-500/30 bg-rose-950/20'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-semibold">
                    {t.passed ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                    ) : (
                      <XCircle className="h-4 w-4 text-rose-400" />
                    )}
                    <span className="text-slate-100">{t.name}</span>
                  </div>
                  <span className="font-mono text-[11px] text-slate-400">{t.duration_ms} ms</span>
                </div>
                <div className="mt-2 grid grid-cols-1 md:grid-cols-3 gap-2 font-mono text-[11px]">
                  {t.input_display && (
                    <div className="text-slate-400">
                      <span className="text-slate-500">Input:</span> {t.input_display}
                    </div>
                  )}
                  <div className="text-emerald-300">
                    <span className="text-slate-500">Expected:</span> {t.expected}
                  </div>
                  <div className={t.passed ? 'text-emerald-300' : 'text-rose-300'}>
                    <span className="text-slate-500">Actual:</span> {t.actual}
                  </div>
                </div>
                {t.stderr && (
                  <div className="mt-1.5 font-mono text-[11px] text-rose-300">{t.stderr}</div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
