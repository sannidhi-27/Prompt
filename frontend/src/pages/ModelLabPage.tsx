import React, { useEffect, useState } from 'react';
import { Activity, Cpu, Database, Link2, Play } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { apiRequest, getApiBaseUrl, setApiBaseUrlOverride } from '@/lib/api';

const SourceBadge: React.FC<{ source: string }> = ({ source }) => (
  <span
    className={`rounded-full px-2 py-0.5 text-[10px] font-mono uppercase ${
      source === 'measured'
        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
        : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
    }`}
  >
    {source}
  </span>
);

export const ModelLabPage: React.FC = () => {
  const [lab, setLab] = useState<any>(null);
  const [mlMetrics, setMlMetrics] = useState<any>(null);
  const [loadError, setLoadError] = useState('');
  const [apiUrlInput, setApiUrlInput] = useState(() => getApiBaseUrl());
  const [runningBench, setRunningBench] = useState(false);
  const [benchMsg, setBenchMsg] = useState('');

  const loadAll = async () => {
    setLoadError('');
    try {
      const [labRes, mlRes] = await Promise.all([
        apiRequest<any>('/api/model-lab/status'),
        apiRequest<any>('/api/ml/metrics'),
      ]);
      setLab(labRes);
      setMlMetrics(mlRes);
    } catch (e: any) {
      setLoadError(e.message || 'Backend API unreachable.');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSaveApiUrl = (e: React.FormEvent) => {
    e.preventDefault();
    setApiBaseUrlOverride(apiUrlInput);
    loadAll();
  };

  const handleBenchmark = async () => {
    setRunningBench(true);
    setBenchMsg('');
    try {
      const res = await apiRequest<any>('/api/model-lab/benchmark', { method: 'POST' });
      setBenchMsg(
        `Measured live call in ${res.benchmark.latency_ms} ms (mode: ${res.benchmark.mode}, schema_valid_rate: ${res.benchmark.schema_valid_rate}%).`
      );
      await loadAll();
    } catch (e: any) {
      setBenchMsg(e.message || 'Sign in first to run and persist a live benchmark.');
    } finally {
      setRunningBench(false);
    }
  };

  if (loadError && !lab) {
    return (
      <Layout>
        <div className="sp-card p-6 space-y-4 max-w-2xl mx-auto">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-extrabold text-white flex items-center gap-2">
              <Cpu className="h-5 w-5 text-violet-400" />
              AI Model Lab
            </h1>
            <span className="rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 px-3 py-0.5 text-xs font-bold">
              Status: UNAVAILABLE
            </span>
          </div>
          <p className="text-xs text-slate-300">{loadError}</p>
          <form onSubmit={handleSaveApiUrl} className="flex flex-wrap gap-2">
            <input
              className="sp-input flex-1 text-xs font-mono"
              value={apiUrlInput}
              onChange={(e) => setApiUrlInput(e.target.value)}
              placeholder="https://your-fastapi-backend.onrender.com"
            />
            <button type="submit" className="sp-btn-primary text-xs">
              <Link2 className="h-3.5 w-3.5" />
              Connect Backend URL
            </button>
          </form>
        </div>
      </Layout>
    );
  }

  if (!lab) {
    return (
      <Layout>
        <div className="py-20 text-center text-sm text-slate-400">Inspecting MiniMind & ML telemetry...</div>
      </Layout>
    );
  }

  const info = lab.model_info;

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
              <Cpu className="h-6 w-6 text-violet-400" />
              AI Model Lab & Honest Telemetry
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Every metric is strictly tagged <code>measured</code> vs <code>placeholder</code> — zero fabricated results.
            </p>
          </div>
          <button onClick={handleBenchmark} disabled={runningBench} className="sp-btn-primary text-xs">
            <Play className="h-3.5 w-3.5" />
            {runningBench ? 'Measuring Live Latency...' : 'Run Live MiniMind Benchmark'}
          </button>
        </div>

        {benchMsg && (
          <div className="rounded-xl border border-electric-400/40 bg-electric-950/30 p-3 text-xs text-electric-200">
            {benchMsg}
          </div>
        )}

        {/* MiniMind Card */}
        <div className="sp-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <div className="text-xs text-slate-400">Model Architecture</div>
              <h2 className="text-lg font-bold text-white">{info.name}</h2>
            </div>
            <span
              className={`rounded-full px-3.5 py-1 text-xs font-bold uppercase ${
                info.mode === 'CONNECTED'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                  : info.mode === 'SIMULATED'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                  : 'bg-rose-500/20 text-rose-300 border border-rose-400/40'
              }`}
            >
              Status: {info.mode}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 space-y-1.5">
              <div className="flex items-center justify-between text-slate-400">
                <span>Checkpoint</span>
                <SourceBadge source={info.checkpoint.source} />
              </div>
              <div className="font-mono text-slate-200 break-all">{info.checkpoint.value}</div>
            </div>

            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 space-y-1.5">
              <div className="flex items-center justify-between text-slate-400">
                <span>Parameters</span>
                <SourceBadge source={info.parameters.source} />
              </div>
              <div className="font-mono text-slate-200">{info.parameters.value}</div>
            </div>

            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 space-y-1.5">
              <div className="flex items-center justify-between text-slate-400">
                <span>End-to-End Latency</span>
                <SourceBadge source={info.latency_ms.source} />
              </div>
              <div className="font-mono text-electric-300">
                {typeof info.latency_ms.value === 'number' ? `${info.latency_ms.value} ms` : info.latency_ms.value}
              </div>
            </div>

            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 space-y-1.5">
              <div className="flex items-center justify-between text-slate-400">
                <span>Fine-Tuning Status</span>
                <SourceBadge source={info.fine_tuning_status.source} />
              </div>
              <div className="text-slate-200">{info.fine_tuning_status.value}</div>
            </div>

            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 space-y-1.5">
              <div className="flex items-center justify-between text-slate-400">
                <span>LoRA Dataset Template</span>
                <SourceBadge source={info.dataset_info.source} />
              </div>
              <div className="font-mono text-slate-200">
                {info.dataset_info.path} ({info.dataset_info.template_examples} rows)
              </div>
            </div>

            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 space-y-1.5">
              <div className="flex items-center justify-between text-slate-400">
                <span>Eval Loss / Perplexity</span>
                <SourceBadge source={info.metrics.eval_loss.source} />
              </div>
              <div className="font-mono text-slate-200">
                loss: {info.metrics.eval_loss.value} · ppl: {info.metrics.perplexity.value}
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-200">LoRA Training Config</span>
              <SourceBadge source={info.training_config.source} />
            </div>
            <pre className="font-mono text-[11px] text-slate-400 overflow-x-auto">
              {JSON.stringify(info.training_config, null, 2)}
            </pre>
          </div>
        </div>

        {/* Live Sample I/O */}
        <div className="sp-card p-5 space-y-3">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Activity className="h-4 w-4 text-electric-400" />
            Measured Sample I/O & Benchmark Runs
          </h2>
          {lab.recent_benchmarks.length === 0 ? (
            <div className="text-xs text-slate-400">
              No live benchmark runs recorded yet (`not measured`). Click "Run Live MiniMind Benchmark" above to record a real measured run.
            </div>
          ) : (
            <div className="space-y-2">
              {lab.recent_benchmarks.map((b: any) => (
                <div key={b.id} className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-electric-300">
                      mode={b.mode} · latency={b.latency_ms} ms · schema_valid={b.schema_valid_rate}%
                    </span>
                    <SourceBadge source={b.source_tag} />
                  </div>
                  <div className="text-slate-400">Input: {b.sample_input}</div>
                  <div className="text-slate-200 font-mono text-[11px]">Output: {b.sample_output}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* scikit-learn ML Metrics */}
        {mlMetrics && (
          <div className="sp-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Database className="h-4 w-4 text-emerald-400" />
                scikit-learn Pipeline Held-Out Test Metrics
              </h2>
              <span className="rounded-full bg-amber-500/15 border border-amber-400/30 px-3 py-0.5 text-[11px] text-amber-300">
                {mlMetrics.data_source_tag}
              </span>
            </div>
            <div className="text-xs text-slate-400">
              Dataset: <code>{mlMetrics.dataset.path}</code> · {mlMetrics.dataset.train_rows} train / {mlMetrics.dataset.test_rows} test ({mlMetrics.dataset.split_ratio})
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              {Object.entries(mlMetrics.metrics).map(([name, m]: [string, any]) => (
                <div key={name} className="rounded-xl bg-slate-950/70 border border-slate-800 p-3.5 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-white">{name.replace(/_/g, ' ')}</span>
                    <SourceBadge source={m.source} />
                  </div>
                  <div className="text-[11px] text-slate-400">{m.algorithm}</div>
                  <div className="font-mono text-electric-300 pt-1">
                    {m.r2 !== undefined ? `R²: ${m.r2} · MAE: ${m.mae}` : `Acc: ${m.accuracy} · F1: ${m.macro_f1}`}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};
