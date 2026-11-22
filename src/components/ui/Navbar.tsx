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
  ShieldAlert
} from 'lucide-react';
import { useNavStore } from '../../store/useNavStore';

export const Navbar: React.FC = () => {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { setCommandPaletteOpen } = useNavStore();

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/navigate', label: 'Navigate', icon: Navigation2 },
    { to: '/explorer', label: '3D Explorer', icon: Box },
    { to: '/search', label: 'Search', icon: Search },
    { to: '/floors', label: 'Floors', icon: Layers },
    { to: '/departments', label: 'Departments', icon: GraduationCap },
    { to: '/emergency', label: 'Emergency', icon: AlertTriangle, highlight: true },
  ];

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <nav className="sticky top-0 z-40 bg-navy-900/80 backdrop-blur-md border-b border-cyan/20 px-4 lg:px-8 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Brand Logo */}
        <Link 
          to="/" 
          className="flex items-center gap-2.5 group"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div className="w-9 h-9 rounded-lg bg-navy-800 border border-cyan/40 flex items-center justify-center text-cyan shadow-lg shadow-cyan/20 group-hover:border-cyan group-hover:scale-105 transition-all">
            <Navigation2 className="w-5 h-5 text-cyan animate-pulse group-hover:rotate-45 transition-transform" />
          </div>
          <div>
            <div className="text-lg font-heading font-bold text-slate-100 tracking-tight flex items-center gap-1.5">
              <span>CampusNav</span>
              <span className="text-cyan glow-cyan">3D</span>
            </div>
            <div className="text-[10px] font-mono text-cyan/70 tracking-widest uppercase">
              7-Floor Indoor Radar
            </div>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <div className="hidden md:flex items-center gap-1 lg:gap-2">
          {navLinks.map((link) => {
            const active = isActive(link.to);
            const Icon = link.icon;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${
                  link.highlight
                    ? 'text-rose-400 bg-rose-500/10 border border-rose-500/30 hover:bg-rose-500/20'
                    : active
                    ? 'text-cyan bg-cyan/10 border border-cyan/40 shadow-sm shadow-cyan/20'
                    : 'text-slate-300 hover:text-cyan hover:bg-navy-800/60 border border-transparent'
                }`}
              >
                {Icon && <Icon className="w-3.5 h-3.5" />}
                <span>{link.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Search Command Palette Trigger & Admin */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCommandPaletteOpen(true)}
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-navy-800/80 border border-cyan/20 hover:border-cyan/50 text-slate-300 text-xs font-mono transition-all group"
            title="Search rooms & places (Ctrl/Cmd + K)"
          >
            <Search className="w-3.5 h-3.5 text-cyan group-hover:scale-110 transition-transform" />
            <span className="text-slate-400">Search</span>
            <kbd className="px-1.5 py-0.5 rounded bg-navy-950 text-cyan/80 text-[10px] border border-cyan/20">
              ⌘K
            </kbd>
          </button>

          <Link
            to="/admin"
            className="p-2 rounded-lg text-slate-400 hover:text-cyan hover:bg-navy-800/60 transition-colors"
            title="Campus Admin"
          >
            <ShieldAlert className="w-4 h-4" />
          </Link>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-slate-300 hover:text-cyan hover:bg-navy-800/80 transition-colors"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden pt-3 pb-2 border-t border-cyan/15 mt-3 space-y-1">
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              setCommandPaletteOpen(true);
            }}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-navy-800 border border-cyan/25 text-sm text-cyan font-mono mb-2"
          >
            <span className="flex items-center gap-2">
              <Search className="w-4 h-4" /> Quick Search
            </span>
            <kbd className="px-1.5 py-0.5 rounded bg-navy-950 text-[10px]">Ctrl+K</kbd>
          </button>

          {navLinks.map((link) => {
            const active = isActive(link.to);
            const Icon = link.icon;
            return (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  link.highlight
                    ? 'text-rose-400 bg-rose-500/10 border border-rose-500/30'
                    : active
                    ? 'text-cyan bg-cyan/15 border border-cyan/40 font-semibold'
                    : 'text-slate-300 hover:bg-navy-800 hover:text-cyan'
                }`}
              >
                {Icon && <Icon className="w-4 h-4" />}
                <span>{link.label}</span>
              </Link>
            );
          })}
        </div>
      )}
    </nav>
  );
};
