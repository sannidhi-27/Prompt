import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, Copy, Printer, Search, ShieldCheck } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { apiRequest } from '@/lib/api';

export const SkillPassportPage: React.FC = () => {
  const [passport, setPassport] = useState<any>(null);
  const [verifyCode, setVerifyCode] = useState('');
  const [verifyResult, setVerifyResult] = useState<any>(null);
  const [verifyError, setVerifyError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    apiRequest<{ passport: any }>('/api/passport').then((res) => {
      setPassport(res.passport);
      setVerifyCode(res.passport.verification_code);
    });
  }, []);

  const handleCopyJson = () => {
    if (!passport) return;
    navigator.clipboard.writeText(JSON.stringify(passport, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifyError('');
    setVerifyResult(null);
    try {
      const res = await apiRequest<any>(`/api/passport/verify/${verifyCode.trim()}`);
      setVerifyResult(res);
    } catch (err: any) {
      setVerifyError(err.message || 'Verification failed');
    }
  };

  if (!passport) {
    return (
      <Layout>
        <div className="py-20 text-center text-sm text-slate-400">Generating verified Skill Passport...</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
              <Award className="h-6 w-6 text-electric-400" />
              Verified Skill Passport
            </h1>
            <p className="text-xs text-slate-400">
              Cryptographically keyed human capability credential backed by sandboxed tests & BKT mastery
            </p>
          </div>
          <div className="flex gap-2">
            <button onClick={handleCopyJson} className="sp-btn-secondary text-xs">
              <Copy className="h-3.5 w-3.5" />
              {copied ? 'Copied JSON!' : 'Export JSON'}
            </button>
            <button onClick={() => window.print()} className="sp-btn-primary text-xs">
              <Printer className="h-3.5 w-3.5" />
              Print Credential
            </button>
          </div>
        </div>

        {/* Credential Card */}
        <div className="rounded-3xl border border-electric-400/40 bg-gradient-to-br from-[#0B142E] via-[#0B1328] to-[#191338] p-6 md:p-8 shadow-2xl space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
            <div>
              <div className="text-xs font-mono uppercase tracking-widest text-electric-400">
                SKILLPROOF 2.0 · HUMAN CAPABILITY CREDENTIAL
              </div>
              <h2 className="text-2xl font-extrabold text-white mt-1">{passport.holder_name}</h2>
              <div className="text-xs text-slate-400">
                {passport.institution} · Cohort {passport.cohort}
              </div>
            </div>
            <div className="rounded-2xl bg-slate-950/80 border border-slate-800 px-4 py-3 text-right">
              <div className="text-[10px] uppercase tracking-wider text-slate-500">Verification Code</div>
              <div className="font-mono text-base font-bold text-violet-300">{passport.verification_code}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-slate-950/60 border border-slate-800 p-4">
              <div className="text-xs text-slate-400">Capability Score</div>
              <div className="text-2xl font-extrabold text-white mt-1">
                {Number(passport.overall_capability_score).toFixed(1)}
              </div>
            </div>
            <div className="rounded-2xl bg-slate-950/60 border border-slate-800 p-4">
              <div className="text-xs text-slate-400">Independent Index</div>
              <div className="text-2xl font-extrabold text-electric-400 mt-1">
                {Number(passport.independent_index).toFixed(1)}
              </div>
            </div>
            <div className="rounded-2xl bg-slate-950/60 border border-slate-800 p-4">
              <div className="text-xs text-slate-400">Retention Index</div>
              <div className="text-2xl font-extrabold text-emerald-400 mt-1">
                {Number(passport.retention_index).toFixed(1)}%
              </div>
            </div>
            <div className="rounded-2xl bg-slate-950/60 border border-slate-800 p-4">
              <div className="text-xs text-slate-400">Matched Pairs</div>
              <div className="text-2xl font-extrabold text-violet-400 mt-1">
                {passport.matched_pairs_count}
              </div>
              <div className="text-[10px] text-slate-400 uppercase">{passport.gap_status.replace(/_/g, ' ')}</div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Verified & In-Progress Skill Tags (BKT)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {passport.verified_skills.map((sk: any) => (
                <div
                  key={sk.skill_tag}
                  className={`rounded-xl border p-3.5 text-xs ${
                    sk.verified
                      ? 'border-emerald-500/40 bg-emerald-950/15'
                      : 'border-slate-800 bg-slate-950/60'
                  }`}
                >
                  <div className="flex items-center justify-between font-semibold">
                    <span className="font-mono text-white">#{sk.skill_tag}</span>
                    {sk.verified ? (
                      <span className="inline-flex items-center gap-1 text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Verified
                      </span>
                    ) : (
                      <span className="text-slate-500">Building</span>
                    )}
                  </div>
                  <div className="mt-1.5 text-[11px] text-slate-400">
                    Mastery: {sk.mastery_pct}% · Ind. runs: {sk.independent_attempts} · Retention: {sk.retention_score}%
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Public Verification Lookup */}
        <div className="sp-card p-5 space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-electric-400" />
            Verify a Passport Code
          </h3>
          <form onSubmit={handleVerify} className="flex flex-wrap gap-2">
            <input
              className="sp-input max-w-xs font-mono text-xs"
              value={verifyCode}
              onChange={(e) => setVerifyCode(e.target.value)}
              placeholder="SP2-XXXXXXXX"
            />
            <button type="submit" className="sp-btn-secondary text-xs">
              <Search className="h-3.5 w-3.5" />
              Verify Credential
            </button>
          </form>
          {verifyError && <div className="text-xs text-rose-300">{verifyError}</div>}
          {verifyResult && (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3 text-xs text-emerald-200">
              Verified holder: <strong>{verifyResult.holder_name}</strong> ({verifyResult.institution}) · Capability:{' '}
              {verifyResult.overall_capability_score} · Independent Index: {verifyResult.independent_index}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};
