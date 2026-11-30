import React from 'react';
import { Link } from 'react-router-dom';
import { Navigation2, Shield, Info, Compass } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-cyan/15 bg-navy-950/90 text-slate-400 text-xs py-8 px-4 lg:px-8 mt-auto">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Brand & Mission */}
        <div className="space-y-2 md:col-span-1">
          <div className="flex items-center gap-2">
            <Navigation2 className="w-4 h-4 text-cyan-400" />
            <span className="font-heading font-black text-white text-sm">AMC WAYFINDER</span>
          </div>
          <p className="text-slate-400 text-[11px] leading-relaxed">
            Smart 3D Campus & 7-Floor Indoor Navigation for AMC Engineering College, Bangalore. Find your way. Every floor. Every room.
          </p>
          <div className="text-[10px] font-mono text-cyan-400/70">
            AMC ENGINEERING COLLEGE • BANGALORE
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="font-mono text-cyan uppercase tracking-wider text-[11px] mb-2 font-semibold">
            Navigation
          </h4>
          <ul className="space-y-1 text-[11px]">
            <li><Link to="/navigate" className="hover:text-cyan transition-colors">Route Planner</Link></li>
            <li><Link to="/explorer" className="hover:text-cyan transition-colors">3D Building Hologram</Link></li>
            <li><Link to="/floors" className="hover:text-cyan transition-colors">Floor Directory (0 - 6)</Link></li>
            <li><Link to="/departments" className="hover:text-cyan transition-colors">Departments & HODs</Link></li>
            <li><Link to="/emergency" className="hover:text-rose-400 text-rose-300 transition-colors">Emergency Evacuation</Link></li>
          </ul>
        </div>

        {/* Accessibility & Specs */}
        <div>
          <h4 className="font-mono text-cyan uppercase tracking-wider text-[11px] mb-2 font-semibold">
            System Specs
          </h4>
          <ul className="space-y-1 text-[11px] font-mono">
            <li>Speed: 1.2 m/s standard walk</li>
            <li>Routing: A* Step-Free Accessible</li>
            <li>Contrast: WCAG AA Compliant</li>
            <li>Offline: PWA Service Worker</li>
            <li>Platform: GitHub Pages Static</li>
          </ul>
        </div>

        {/* Legal & Verification Notice */}
        <div className="space-y-2">
          <h4 className="font-mono text-cyan uppercase tracking-wider text-[11px] mb-1 font-semibold flex items-center gap-1">
            <Info className="w-3 h-3 text-cyan" /> Data Rules
          </h4>
          <p className="text-[10px] leading-relaxed text-slate-400">
            Distances are approximate and labelled so until laser-measured. Items marked [CONFIRM] are retained as unverified in the dataset.
          </p>
          <div className="pt-2">
            <Link
              to="/admin"
              className="text-[10px] font-mono text-slate-400 hover:text-cyan border border-slate-700/80 hover:border-cyan/40 px-2 py-1 rounded inline-flex items-center gap-1"
            >
              <Shield className="w-3 h-3 text-cyan" /> Admin Portal
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-6 mt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400 gap-2">
        <div>© 2026 AMC WAYFINDER • AMC Engineering College, Bangalore</div>
        <div className="font-mono text-cyan-400/60 flex items-center gap-2">
          <span>BANNERGHATTA ROAD</span>
          <span>•</span>
          <span>SMART WAYFINDING</span>
        </div>
      </div>
    </footer>
  );
};
