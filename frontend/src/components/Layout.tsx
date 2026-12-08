import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Award,
  BarChart3,
  Bot,
  Brain,
  Code2,
  Compass,
  Cpu,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  Sparkles,
  Timer,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/challenges', label: 'Challenges', icon: Code2 },
  { to: '/assess/ai-assisted', label: 'AI-Assisted', icon: Sparkles },
  { to: '/assess/independent', label: 'Independent', icon: ShieldCheck },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
  { to: '/skill-gap', label: 'Skill Gap', icon: Brain },
  { to: '/retention', label: 'Retention', icon: Timer },
  { to: '/roadmap', label: 'Roadmap', icon: Compass },
  { to: '/passport', label: 'Skill Passport', icon: Award },
  { to: '/model-lab', label: 'AI Model Lab', icon: Cpu },
];

export const Layout: React.FC<{ children: React.ReactNode; minimal?: boolean }> = ({
  children,
  minimal = false,
}) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#060B18]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-electric-400 shadow-lg shadow-violet-900/40">
              <Bot className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="text-sm font-extrabold tracking-wide text-white">
                SKILLPROOF <span className="text-electric-400">2.0</span>
              </div>
              <div className="text-[10px] text-slate-400 hidden sm:block">
                AI Can Do the Work. Prove You Can Too.
              </div>
            </div>
          </Link>

          {!minimal && user && (
            <nav className="hidden xl:flex items-center gap-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                        isActive
                          ? 'bg-violet-600/20 text-electric-400 border border-violet-500/40'
                          : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                      }`
                    }
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {item.label}
                  </NavLink>
                );
              })}
              {user.role === 'admin' && (
                <NavLink
                  to="/admin"
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                      isActive
                        ? 'bg-electric-500/20 text-electric-400 border border-electric-400/40'
                        : 'text-amber-300 hover:bg-slate-800/70'
                    }`
                  }
                >
                  <Users className="h-3.5 w-3.5" />
                  Admin
                </NavLink>
              )}
            </nav>
          )}

          <div className="flex items-center gap-2">
            {user ? (
              <>
                <div className="hidden sm:flex flex-col items-end text-right mr-1">
                  <span className="text-xs font-semibold text-white">{user.full_name}</span>
                  <span className="text-[10px] uppercase tracking-wider text-violet-400">
                    {user.role} · {user.cohort}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="sp-btn-secondary px-2.5 py-1.5 text-xs"
                  title="Sign out"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
                {!minimal && (
                  <button
                    onClick={() => setMobileOpen(!mobileOpen)}
                    className="xl:hidden sp-btn-secondary p-2"
                    aria-label="Toggle Menu"
                  >
                    {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
                  </button>
                )}
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/model-lab" className="sp-btn-secondary px-3 py-1.5 text-xs">
                  Model Lab
                </Link>
                <Link to="/auth" className="sp-btn-primary px-3.5 py-1.5 text-xs">
                  Sign In / Register
                </Link>
              </div>
            )}
          </div>
        </div>

        {mobileOpen && user && !minimal && (
          <div className="xl:hidden border-t border-slate-800 bg-[#070D1D] px-4 py-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium ${
                      isActive ? 'bg-violet-600/25 text-electric-400' : 'text-slate-300 bg-slate-900/60'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </NavLink>
              );
            })}
            {user.role === 'admin' && (
              <NavLink
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-amber-300 bg-slate-900/60"
              >
                <Users className="h-4 w-4" />
                Admin Dashboard
              </NavLink>
            )}
          </div>
        )}
      </header>

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-6">{children}</main>

      <footer className="border-t border-slate-900 bg-[#050914] py-4 text-center text-xs text-slate-500">
        SKILLPROOF 2.0 — Human Capability Verification Platform · Hybrid Deterministic Evaluation + BKT + scikit-learn + MiniMind
      </footer>
    </div>
  );
};
