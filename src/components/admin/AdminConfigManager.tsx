import React, { useState } from 'react';
import {
  Download,
  Upload,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  FileCode,
  Layers,
  Sparkles,
  Database
} from 'lucide-react';
import { campusDataService } from '../../services/campusDataService';
import { defaultGraph } from '../../lib/nav/graph';

export const AdminConfigManager: React.FC = () => {
  const [jsonInput, setJsonInput] = useState('');
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const config = campusDataService.getConfig();

  const handleExport = () => {
    const jsonStr = campusDataService.exportToJson();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `campus.config-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setStatusMessage({ type: 'success', text: 'Configuration exported successfully!' });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setJsonInput(content);
    };
    reader.readAsText(file);
  };

  const handleValidateAndImport = () => {
    if (!jsonInput.trim()) {
      setStatusMessage({ type: 'error', text: 'Please paste or upload JSON config data first.' });
      return;
    }

    const res = campusDataService.importFromJson(jsonInput);
    if (res.success) {
      defaultGraph.rebuild();
      setStatusMessage({ type: 'success', text: 'Configuration imported and validated successfully! 3D and nav models updated.' });
      setJsonInput('');
    } else {
      setStatusMessage({ type: 'error', text: `Validation failed: ${res.error}` });
    }
  };

  const handleResetDefaults = () => {
    campusDataService.resetToDefaults();
    defaultGraph.rebuild();
    setShowResetConfirm(false);
    setStatusMessage({ type: 'success', text: 'Reset to bundled defaults completed successfully.' });
  };

  return (
    <div className="space-y-6">
      {/* Current Config Metrics Summary */}
      <div className="bg-[#050B1F]/90 backdrop-blur-xl border border-cyan-500/30 rounded-2xl p-5 shadow-xl">
        <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
          <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs uppercase font-bold">
            <Database className="w-4 h-4" />
            <span>ACTIVE REPOSITORY DATASET STATUS</span>
          </div>
          <span className="text-xs text-slate-400 font-mono">v2.0 • LocalStorage + In-Memory</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
          <div className="bg-white/5 border border-white/5 rounded-xl p-3">
            <span className="block text-xs text-slate-400 font-mono">BUILDINGS</span>
            <span className="text-xl font-bold font-mono text-white">{config.buildings.length}</span>
          </div>
          <div className="bg-white/5 border border-white/5 rounded-xl p-3">
            <span className="block text-xs text-slate-400 font-mono">ROOMS</span>
            <span className="text-xl font-bold font-mono text-cyan-400">{Object.keys(config.rooms).length}</span>
          </div>
          <div className="bg-white/5 border border-white/5 rounded-xl p-3">
            <span className="block text-xs text-slate-400 font-mono">NAV NODES</span>
            <span className="text-xl font-bold font-mono text-emerald-400">{Object.keys(config.nodes).length}</span>
          </div>
          <div className="bg-white/5 border border-white/5 rounded-xl p-3">
            <span className="block text-xs text-slate-400 font-mono">EDGES</span>
            <span className="text-xl font-bold font-mono text-amber-400">{config.edges.length}</span>
          </div>
          <div className="bg-white/5 border border-white/5 rounded-xl p-3">
            <span className="block text-xs text-slate-400 font-mono">NOTICES</span>
            <span className="text-xl font-bold font-mono text-purple-400">{config.notices.length}</span>
          </div>
        </div>
      </div>

      {/* Export & Reset Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Export Card */}
        <div className="bg-[#050B1F]/90 backdrop-blur-xl border border-cyan-500/30 rounded-2xl p-5 shadow-xl space-y-3">
          <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs uppercase font-bold">
            <Download className="w-4 h-4" />
            <span>BACKUP & EXPORT DATA</span>
          </div>
          <p className="text-xs text-slate-300">
            Download the complete campus configuration as a clean JSON file including all 3D geometries, nodes, edges, timetables, and room records.
          </p>
          <button
            onClick={handleExport}
            className="py-2.5 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-cyan-500/20 transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Download campus.config.json</span>
          </button>
        </div>

        {/* Reset Defaults Card */}
        <div className="bg-[#050B1F]/90 backdrop-blur-xl border border-rose-500/30 rounded-2xl p-5 shadow-xl space-y-3">
          <div className="flex items-center gap-2 text-rose-400 font-mono text-xs uppercase font-bold">
            <RefreshCw className="w-4 h-4" />
            <span>RESET TO FACTORY DEFAULTS</span>
          </div>
          <p className="text-xs text-slate-300">
            Revert all custom nodes, modified room labels, and corridor settings back to the bundled standard dataset.
          </p>
          {showResetConfirm ? (
            <div className="flex items-center gap-2">
              <button
                onClick={handleResetDefaults}
                className="py-2 px-3 rounded-xl bg-rose-500 text-white font-bold text-xs hover:bg-rose-600 transition-all"
              >
                Confirm Reset
              </button>
              <button
                onClick={() => setShowResetConfirm(false)}
                className="py-2 px-3 rounded-xl bg-white/10 text-slate-300 text-xs hover:bg-white/20 transition-all"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowResetConfirm(true)}
              className="py-2.5 px-4 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 font-bold text-xs flex items-center gap-2 transition-all"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Rollback to Default Config</span>
            </button>
          )}
        </div>
      </div>

      {/* JSON Import Section */}
      <div className="bg-[#050B1F]/90 backdrop-blur-xl border border-cyan-500/30 rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-white/10">
          <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs uppercase font-bold">
            <Upload className="w-4 h-4" />
            <span>IMPORT & VALIDATE CAMPUS CONFIGURATION</span>
          </div>
          <label className="py-1 px-3 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 text-xs font-mono cursor-pointer transition-colors">
            Browse File
            <input type="file" accept=".json" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>

        {statusMessage && (
          <div
            className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
              statusMessage.type === 'success'
                ? 'bg-emerald-500/15 border border-emerald-500/40 text-emerald-300'
                : 'bg-rose-500/15 border border-rose-500/40 text-rose-300'
            }`}
          >
            {statusMessage.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            )}
            <span>{statusMessage.text}</span>
          </div>
        )}

        <textarea
          rows={8}
          value={jsonInput}
          onChange={(e) => setJsonInput(e.target.value)}
          placeholder="Paste campus.config.json contents here or upload a file above..."
          className="w-full bg-slate-950/80 border border-slate-700 focus:border-cyan-400 rounded-xl p-3 text-xs font-mono text-slate-100 focus:outline-none"
        />

        <div className="flex justify-end">
          <button
            onClick={handleValidateAndImport}
            className="py-2.5 px-5 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-cyan-500/20 transition-all active:scale-95"
          >
            <Sparkles className="w-4 h-4" />
            <span>Validate Schema & Apply Changes</span>
          </button>
        </div>
      </div>
    </div>
  );
};
