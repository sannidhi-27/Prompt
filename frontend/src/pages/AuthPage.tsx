import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, Link2, Shield, UserPlus } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { useAuth } from '@/context/AuthContext';
import { getApiBaseUrl, setApiBaseUrlOverride } from '@/lib/api';

export const AuthPage: React.FC = () => {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('student@skillproof.dev');
  const [password, setPassword] = useState('skillproof2026');
  const [fullName, setFullName] = useState('');
  const [institution, setInstitution] = useState('SkillProof Engineering Institute');
  const [cohort, setCohort] = useState('CS-2026-A');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [apiUrl, setApiUrl] = useState(() => getApiBaseUrl());
  const [apiSaved, setApiSaved] = useState(false);

  const handleSaveApi = () => {
    setApiBaseUrlOverride(apiUrl);
    setApiSaved(true);
    setError('');
    setTimeout(() => setApiSaved(false), 1800);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user =
        mode === 'login'
          ? await login(email, password)
          : await register({ email, full_name: fullName, password, institution, cohort });
      navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  const quickFill = (demoEmail: string, demoPass: string) => {
    setMode('login');
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  };

  return (
    <Layout>
      <div className="mx-auto max-w-md py-10 space-y-6">
        <div className="sp-card p-6 md:p-8 space-y-6">
          <div className="flex rounded-xl bg-slate-950 p-1 border border-slate-800">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`flex-1 rounded-lg py-2 text-xs font-semibold transition ${
                mode === 'login' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`flex-1 rounded-lg py-2 text-xs font-semibold transition ${
                mode === 'register' ? 'bg-violet-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">Full Name</label>
                  <input
                    className="sp-input"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Alex Rivera"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Institution</label>
                    <input
                      className="sp-input"
                      value={institution}
                      onChange={(e) => setInstitution(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">Cohort</label>
                    <input
                      className="sp-input"
                      value={cohort}
                      onChange={(e) => setCohort(e.target.value)}
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Email</label>
              <input
                type="email"
                required
                className="sp-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Password</label>
              <input
                type="password"
                required
                minLength={6}
                className="sp-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {error && (
              <div className="rounded-xl border border-rose-500/40 bg-rose-950/30 p-3 text-xs text-rose-300">
                {error}
              </div>
            )}

            <button type="submit" disabled={submitting} className="sp-btn-primary w-full">
              {mode === 'login' ? <KeyRound className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
              {submitting ? 'Authenticating...' : mode === 'login' ? 'Sign In to SKILLPROOF' : 'Register & Initialize Passport'}
            </button>
          </form>

          <div className="border-t border-slate-800 pt-4 space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Seeded Demo Accounts
            </div>
            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={() => quickFill('student@skillproof.dev', 'skillproof2026')}
                className="sp-btn-secondary justify-between text-xs py-2"
              >
                <span>Student (Aarav · 2/3 pairs completed)</span>
                <span className="font-mono text-electric-400">student@skillproof.dev</span>
              </button>
              <button
                type="button"
                onClick={() => quickFill('admin@skillproof.dev', 'admin2026')}
                className="sp-btn-secondary justify-between text-xs py-2"
              >
                <span className="flex items-center gap-1.5">
                  <Shield className="h-3.5 w-3.5 text-amber-300" />
                  Institution Admin
                </span>
                <span className="font-mono text-amber-300">admin@skillproof.dev</span>
              </button>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-4 space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Link2 className="h-3.5 w-3.5 text-electric-400" />
              Backend API Endpoint
            </div>
            <div className="flex gap-2">
              <input
                className="sp-input py-1.5 text-xs font-mono"
                value={apiUrl}
                onChange={(e) => setApiUrl(e.target.value)}
                placeholder="http://127.0.0.1:8000"
              />
              <button
                type="button"
                onClick={handleSaveApi}
                className="sp-btn-secondary px-3 py-1.5 text-xs shrink-0"
              >
                {apiSaved ? 'Saved' : 'Set URL'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};
