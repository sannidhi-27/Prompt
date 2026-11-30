import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Navigation2, 
  Box, 
  Search, 
  Layers, 
  GraduationCap, 
  AlertTriangle, 
  Command, 
  Menu, 
  X,
  ShieldAlert,
  Compass,
  User,
  LogOut,
  ChevronDown,
  Sparkles,
  UserCheck
} from 'lucide-react';
import { useNavStore } from '../../store/useNavStore';
import { useAuthStore } from '../../store/useAuthStore';

export const Navbar: React.FC = () => {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [portalsDropdownOpen, setPortalsDropdownOpen] = useState(false);
  const { setCommandPaletteOpen } = useNavStore();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const navLinks = [
    { to: '/campus', label: '3D Campus', icon: Compass, badge: 'AMC' },
    { to: '/indoor', label: 'Indoor 3D', icon: Box },
    { to: '/navigate', label: 'Navigate', icon: Navigation2 },
    { to: '/visitor', label: 'Visitor Entry', icon: UserCheck },
    { to: '/floors', label: 'Floors', icon: Layers },
    { to: '/departments', label: 'Departments', icon: GraduationCap },
    { to: '/emergency', label: 'Emergency', icon: AlertTriangle, highlight: true },
  ];

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <nav className="sticky top-0 z-40 bg-[#050B1F]/90 backdrop-blur-xl border-b border-cyan-500/20 px-4 lg:px-8 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Brand Logo */}
        <Link 
          to="/" 
          className="flex items-center gap-2.5 group"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500/20 to-teal-500/10 border border-cyan-500/40 flex items-center justify-center text-cyan-400 shadow-lg shadow-cyan-500/20 group-hover:border-cyan-400 group-hover:scale-105 transition-all">
            <Navigation2 className="w-5 h-5 text-cyan-400 group-hover:rotate-45 transition-transform" />
          </div>
          <div>
            <div className="text-lg font-heading font-black text-white tracking-tight flex items-center gap-1.5">
              <span>AMC</span>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-teal-300">WAYFINDER</span>
            </div>
            <div className="text-[9px] font-mono text-cyan-400/80 tracking-widest uppercase">
              AMC Engineering College
            </div>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <div className="hidden lg:flex items-center gap-1">
          {navLinks.map((link) => {
            const active = isActive(link.to);
            const Icon = link.icon;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all flex items-center gap-1.5 relative ${
                  link.highlight
                    ? 'text-rose-400 bg-rose-500/10 border border-rose-500/30 hover:bg-rose-500/20'
                    : active
                    ? 'text-cyan-300 bg-cyan-500/15 border border-cyan-500/40 shadow-sm shadow-cyan-500/20 font-semibold'
                    : 'text-slate-300 hover:text-cyan-300 hover:bg-white/5 border border-transparent'
                }`}
              >
                {Icon && <Icon className="w-3.5 h-3.5" />}
                <span>{link.label}</span>
                {link.badge && (
                  <span className="text-[9px] font-mono px-1 py-0.2 rounded bg-cyan-500/30 text-cyan-300">
                    {link.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        {/* Right Action Controls: Search, Portals & Admin */}
        <div className="flex items-center gap-2">
          {/* Quick Search Button */}
          <button
            onClick={() => setCommandPaletteOpen(true)}
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 hover:border-cyan-500/40 text-slate-300 text-xs font-mono transition-all group"
            title="Global Search (Ctrl/Cmd + K)"
          >
            <Search className="w-3.5 h-3.5 text-cyan-400 group-hover:scale-110 transition-transform" />
            <span className="text-slate-400">Search</span>
            <kbd className="px-1.5 py-0.5 rounded bg-black/40 text-cyan-400 text-[10px] border border-white/10">
              ⌘K
            </kbd>
          </button>

          {/* Portals Dropdown or User Profile */}
          {user ? (
            <div className="flex items-center gap-2">
              <Link
                to={
                  user.role === 'student'
                    ? '/student/dashboard'
                    : user.role === 'teacher'
                    ? '/teacher/dashboard'
                    : '/admin'
                }
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 border border-cyan-500/30 text-xs text-white hover:bg-white/10 transition-all"
              >
                <img
                  src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=50'}
                  alt={user.name}
                  className="w-5 h-5 rounded-full object-cover"
                />
                <span className="font-medium truncate max-w-[100px]">{user.name.split(' ')[0]}</span>
                <span className="text-[9px] font-mono uppercase text-cyan-400 px-1 py-0.2 rounded bg-cyan-500/10">
                  {user.role}
                </span>
              </Link>
              <button
                onClick={logout}
                className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-white/5 transition-colors"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="relative">
              <button
                onClick={() => setPortalsDropdownOpen(!portalsDropdownOpen)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 text-xs font-semibold transition-all"
              >
                <User className="w-3.5 h-3.5" />
                <span>Portals</span>
                <ChevronDown className="w-3.5 h-3.5 text-cyan-400" />
              </button>

              {portalsDropdownOpen && (
                <div
                  className="absolute right-0 top-full mt-2 w-48 rounded-2xl bg-[#050B1F] border border-cyan-500/40 shadow-2xl p-2 z-50 space-y-1 font-mono text-xs"
                  onClick={() => setPortalsDropdownOpen(false)}
                >
                  <Link
                    to="/visitor"
                    className="flex items-center gap-2 px-3 py-2 rounded-xl text-slate-300 hover:text-emerald-300 hover:bg-white/5 transition-colors"
                  >
                    <UserCheck className="w-4 h-4 text-emerald-400" />
                    <span>Visitor Entry</span>
                  </Link>
                  <Link
                    to="/student/login"
                    className="flex items-center gap-2 px-3 py-2 rounded-xl text-slate-300 hover:text-cyan-300 hover:bg-white/5 transition-colors"
                  >
                    <GraduationCap className="w-4 h-4 text-cyan-400" />
                    <span>Student Portal</span>
                  </Link>
                  <Link
                    to="/teacher/login"
                    className="flex items-center gap-2 px-3 py-2 rounded-xl text-slate-300 hover:text-amber-300 hover:bg-white/5 transition-colors"
                  >
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span>Faculty Portal</span>
                  </Link>
                  <Link
                    to="/admin/login"
                    className="flex items-center gap-2 px-3 py-2 rounded-xl text-slate-300 hover:text-cyan-300 hover:bg-white/5 transition-colors border-t border-white/5 mt-1 pt-2"
                  >
                    <ShieldAlert className="w-4 h-4 text-cyan-400" />
                    <span>Admin Console</span>
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* Admin shortcut */}
          <Link
            to="/admin"
            className="p-2 rounded-xl text-slate-400 hover:text-cyan-400 hover:bg-white/5 transition-colors"
            title="Campus Admin"
          >
            <ShieldAlert className="w-4 h-4" />
          </Link>

          {/* Mobile menu trigger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl text-slate-300 hover:text-cyan-400 hover:bg-white/5 transition-colors"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden pt-3 pb-2 border-t border-white/10 mt-3 space-y-1">
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              setCommandPaletteOpen(true);
            }}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-cyan-300 font-mono mb-2"
          >
            <span className="flex items-center gap-2">
              <Search className="w-4 h-4" /> Global Search
            </span>
            <kbd className="px-1.5 py-0.5 rounded bg-black/40 text-[10px]">Ctrl+K</kbd>
          </button>

          {navLinks.map((link) => {
            const active = isActive(link.to);
            const Icon = link.icon;
            return (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                  link.highlight
                    ? 'text-rose-400 bg-rose-500/10 border border-rose-500/30'
                    : active
                    ? 'text-cyan-300 bg-cyan-500/15 border border-cyan-500/40 font-semibold'
                    : 'text-slate-300 hover:bg-white/5 hover:text-cyan-300'
                }`}
              >
                {Icon && <Icon className="w-4 h-4" />}
                <span>{link.label}</span>
              </Link>
            );
          })}

          <div className="pt-2 border-t border-white/10 mt-2 grid grid-cols-2 gap-2 text-xs font-mono">
            <Link
              to="/student/login"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 px-3 rounded-xl bg-white/5 text-center text-slate-200"
            >
              Student Login
            </Link>
            <Link
              to="/teacher/login"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 px-3 rounded-xl bg-white/5 text-center text-amber-300"
            >
              Faculty Login
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
};
