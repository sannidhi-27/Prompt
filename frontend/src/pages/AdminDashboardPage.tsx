import React, { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Shield, Users } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { apiRequest } from '@/lib/api';

export const AdminDashboardPage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest<any>('/api/admin/overview')
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);

  if (error) {
    return (
      <Layout>
        <div className="sp-card p-6 text-sm text-amber-300">
          {error}. Sign in with the seeded Institution Admin account (<code>admin@skillproof.dev</code>) to view cohort analytics.
        </div>
      </Layout>
    );
  }

  if (!data) {
    return (
      <Layout>
        <div className="py-20 text-center text-sm text-slate-400">Loading institution cohort telemetry...</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
              <Shield className="h-6 w-6 text-amber-300" />
              Institution Admin Dashboard
            </h1>
            <p className="text-xs text-slate-400">{data.institution} · Cohort Capability & Gap Overview</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="sp-card p-5">
            <div className="text-xs text-slate-400">Active Students</div>
            <div className="mt-1 text-3xl font-extrabold text-white">{data.total_students}</div>
          </div>
          <div className="sp-card p-5">
            <div className="text-xs text-slate-400">Total Evaluations</div>
            <div className="mt-1 text-3xl font-extrabold text-electric-400">{data.total_attempts}</div>
          </div>
          <div className="sp-card p-5">
            <div className="text-xs text-slate-400">Cohort Capability Avg</div>
            <div className="mt-1 text-3xl font-extrabold text-violet-400">{data.cohort_capability_avg}</div>
          </div>
          <div className="sp-card p-5">
            <div className="text-xs text-slate-400">Cohort Independent Avg</div>
            <div className="mt-1 text-3xl font-extrabold text-emerald-400">{data.cohort_independent_avg}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="sp-card p-5">
            <h2 className="text-sm font-bold text-white mb-4">Gap Classification Distribution</h2>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.gap_distribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="status" stroke="#94a3b8" fontSize={10} />
                  <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={11} />
                  <Tooltip contentStyle={{ backgroundColor: '#091124', borderColor: '#334155', borderRadius: 12 }} />
                  <Bar dataKey="count" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="sp-card p-5">
            <h2 className="text-sm font-bold text-white mb-4">Language Assessment Volume</h2>
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.language_activity}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="language" stroke="#94a3b8" fontSize={11} />
                  <YAxis allowDecimals={false} stroke="#94a3b8" fontSize={11} />
                  <Tooltip contentStyle={{ backgroundColor: '#091124', borderColor: '#334155', borderRadius: 12 }} />
                  <Bar dataKey="attempts" fill="#38BDF8" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="sp-card p-5 overflow-x-auto">
          <h2 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
            <Users className="h-4 w-4 text-electric-400" />
            Student Verification Roster
          </h2>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2 pr-4">Student</th>
                <th className="py-2 pr-4">Cohort</th>
                <th className="py-2 pr-4">Capability</th>
                <th className="py-2 pr-4">AI vs Ind</th>
                <th className="py-2 pr-4">Pairs</th>
                <th className="py-2 pr-4">Gap Status</th>
                <th className="py-2">ML Risk (Synthetic)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {data.students.map((st: any) => (
                <tr key={st.id}>
                  <td className="py-3 pr-4">
                    <div className="font-semibold text-white">{st.full_name}</div>
                    <div className="text-[11px] text-slate-400">{st.email}</div>
                  </td>
                  <td className="py-3 pr-4 font-mono text-slate-300">{st.cohort}</td>
                  <td className="py-3 pr-4 font-bold text-white">{st.overall_capability_score}</td>
                  <td className="py-3 pr-4 font-mono">
                    <span className="text-violet-300">{st.ai_assisted_avg}</span> /{' '}
                    <span className="text-electric-300">{st.independent_avg}</span>
                  </td>
                  <td className="py-3 pr-4 font-mono">{st.matched_pairs_count}</td>
                  <td className="py-3 pr-4 text-amber-300">{st.gap_status.replace(/_/g, ' ')}</td>
                  <td className="py-3 text-slate-300">{st.ml_gap_risk}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
};
