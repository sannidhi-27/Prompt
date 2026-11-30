import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  AreaChart,
  Area,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import {
  Activity,
  Navigation,
  Compass,
  Clock,
  CheckCircle2,
  Users,
  Layers,
  Sparkles,
} from 'lucide-react';

const popularDestinationsData = [
  { name: 'Canteen', count: 532, color: '#38BDF8' },
  { name: 'Central Library', count: 491, color: '#22D3EE' },
  { name: 'CSE HOD (224)', count: 412, color: '#F59E0B' },
  { name: 'Seminar Hall', count: 385, color: '#A855F7' },
  { name: 'ISE HOD (201)', count: 340, color: '#EC4899' },
  { name: 'ECE HOD (101)', count: 295, color: '#10B981' },
  { name: 'Chem Lab (001)', count: 251, color: '#6366F1' },
];

const hourlyTrafficData = [
  { time: '08:00', routes: 45, searches: 62 },
  { time: '09:00', routes: 140, searches: 195 },
  { time: '10:00', routes: 85, searches: 110 },
  { time: '11:00', routes: 115, searches: 145 },
  { time: '12:00', routes: 190, searches: 240 },
  { time: '13:00', routes: 230, searches: 285 },
  { time: '14:00', routes: 165, searches: 210 },
  { time: '15:00', routes: 120, searches: 155 },
  { time: '16:00', routes: 95, searches: 130 },
  { time: '17:00', routes: 60, searches: 80 },
];

const modeDistributionData = [
  { name: 'Fastest (Stairs + Lifts)', value: 68, color: '#22D3EE' },
  { name: 'Accessible (Elevators Only)', value: 21, color: '#10B981' },
  { name: 'Avoid Stairs (Elevator Priority)', value: 11, color: '#F59E0B' },
];

export const AdminAnalytics: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#050B1F]/90 backdrop-blur-md border border-cyan-500/30 rounded-2xl p-4 shadow-xl">
          <div className="flex items-center justify-between text-xs font-mono text-cyan-400 mb-1">
            <span>TOTAL ROUTE QUERIES</span>
            <Activity className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white">12,480</div>
          <p className="text-[11px] text-slate-400 mt-1">+18.4% from last week</p>
        </div>

        <div className="bg-[#050B1F]/90 backdrop-blur-md border border-cyan-500/30 rounded-2xl p-4 shadow-xl">
          <div className="flex items-center justify-between text-xs font-mono text-emerald-400 mb-1">
            <span>AVG WALKING TIME</span>
            <Clock className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white">2.8 min</div>
          <p className="text-[11px] text-slate-400 mt-1">Average 142m travel distance</p>
        </div>

        <div className="bg-[#050B1F]/90 backdrop-blur-md border border-cyan-500/30 rounded-2xl p-4 shadow-xl">
          <div className="flex items-center justify-between text-xs font-mono text-amber-400 mb-1">
            <span>ACCESSIBILITY COVERAGE</span>
            <CheckCircle2 className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white">100%</div>
          <p className="text-[11px] text-slate-400 mt-1">All 141 rooms lift-accessible</p>
        </div>

        <div className="bg-[#050B1F]/90 backdrop-blur-md border border-cyan-500/30 rounded-2xl p-4 shadow-xl">
          <div className="flex items-center justify-between text-xs font-mono text-cyan-300 mb-1">
            <span>SYSTEM HEALTH</span>
            <Sparkles className="w-4 h-4 text-cyan-300" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-400">OPTIMAL</div>
          <p className="text-[11px] text-slate-400 mt-1">308 nodes • 326 graph edges</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Popular Destinations Bar Chart */}
        <div className="bg-[#050B1F]/90 backdrop-blur-md border border-cyan-500/30 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
            <h3 className="font-heading font-bold text-sm text-white flex items-center gap-2">
              <Navigation className="w-4 h-4 text-cyan-400" />
              <span>Most Routed Campus Destinations</span>
            </h3>
            <span className="text-xs text-slate-400 font-mono">Last 30 Days</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={popularDestinationsData} layout="vertical" margin={{ left: 20, right: 20, top: 5, bottom: 5 }}>
                <XAxis type="number" stroke="#64748B" fontSize={11} />
                <YAxis dataKey="name" type="category" stroke="#94A3B8" fontSize={11} width={100} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#050B1F', borderColor: '#22D3EE', borderRadius: '8px', fontSize: '12px' }}
                  itemStyle={{ color: '#E2E8F0' }}
                />
                <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                  {popularDestinationsData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Hourly Pedestrian Traffic Area Chart */}
        <div className="bg-[#050B1F]/90 backdrop-blur-md border border-cyan-500/30 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
            <h3 className="font-heading font-bold text-sm text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-amber-400" />
              <span>Hourly Traffic & Search Volume</span>
            </h3>
            <span className="text-xs text-slate-400 font-mono">Peak: 12:00 - 14:00</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={hourlyTrafficData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRoutes" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22D3EE" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#22D3EE" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="colorSearches" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#F59E0B" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="time" stroke="#64748B" fontSize={11} />
                <YAxis stroke="#64748B" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#050B1F', borderColor: '#22D3EE', borderRadius: '8px', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="routes" stroke="#22D3EE" fillOpacity={1} fill="url(#colorRoutes)" name="Routes Guided" />
                <Area type="monotone" dataKey="searches" stroke="#F59E0B" fillOpacity={1} fill="url(#colorSearches)" name="Ctrl+K Searches" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
