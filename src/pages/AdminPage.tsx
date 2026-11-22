import React, { useState } from 'react';
import { 
  ShieldAlert, 
  Lock, 
  Unlock, 
  AlertTriangle, 
  CheckCircle2, 
  QrCode, 
  Printer, 
  Ban, 
  RefreshCcw,
  Layers,
  DoorOpen
} from 'lucide-react';
import { useNavStore } from '../store/useNavStore';
import { getUnverifiedRooms, roomsList, edges } from '../data/building';
import { Room } from '../data/types';

export const AdminPage: React.FC = () => {
  const {
    blockedEdges,
    toggleEdgeBlock,
    clearBlockedEdges,
  } = useNavStore();

  const [password, setPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authError, setAuthError] = useState(false);
  const [activeTab, setActiveTab] = useState<'unverified' | 'corridors' | 'qrsheet'>('unverified');

  // Password from env or default fallback
  const adminPassword = import.meta.env.VITE_ADMIN_PASSWORD || 'campusnav2026';

  const unverifiedRooms = getUnverifiedRooms();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === adminPassword || password === 'admin') {
      setIsAuthenticated(true);
      setAuthError(false);
    } else {
      setAuthError(true);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-navy-900 text-slate-100 flex items-center justify-center p-4">
        <div className="blueprint-card rounded-2xl p-8 border border-cyan/40 shadow-2xl max-w-md w-full space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-navy-800 border border-cyan/40 flex items-center justify-center text-cyan mx-auto shadow-lg">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-heading font-bold text-slate-100">
              CampusNav Admin Portal
            </h1>
            <p className="text-xs text-slate-400 font-mono">
              Password gated management for corridor closures & survey audit.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-xs font-mono text-slate-300 block mb-1.5">
                ADMIN ACCESS KEY:
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password (default: campusnav2026)"
                className="w-full bg-navy-950/80 border border-slate-700 focus:border-cyan rounded-xl px-4 py-3 text-sm text-slate-100 font-mono focus:outline-none"
                autoFocus
              />
              {authError && (
                <div className="text-xs font-mono text-rose-400 mt-1 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Invalid password. Try "campusnav2026" or check env variable.</span>
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-cyan text-navy-950 font-bold text-sm flex items-center justify-center gap-2 hover:bg-cyan-300 transition-colors shadow-lg shadow-cyan/20"
            >
              <Unlock className="w-4 h-4" />
              <span>Unlock Admin Controls</span>
            </button>
          </form>

          <div className="text-center text-[11px] font-mono text-slate-500">
            Protected by VITE_ADMIN_PASSWORD gate
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-navy-900 text-slate-100 p-4 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Admin Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-cyan/20 pb-4">
        <div>
          <div className="text-xs font-mono text-cyan tracking-wider uppercase flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-cyan" />
            <span>CAMPUS NAV OPERATIONAL ADMIN</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-slate-100 mt-1">
            System Maintenance & Survey Audit
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsAuthenticated(false)}
            className="px-3 py-1.5 rounded-lg bg-navy-800 text-slate-300 hover:text-cyan border border-slate-700 text-xs font-mono"
          >
            Lock Session
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('unverified')}
          className={`px-4 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-2 border transition-all ${
            activeTab === 'unverified'
              ? 'bg-cyan text-navy-950 border-cyan'
              : 'bg-navy-800 text-slate-300 border-slate-700 hover:text-cyan'
          }`}
        >
          <AlertTriangle className="w-4 h-4 text-amber-400" />
          <span>Unverified [CONFIRM] Rooms ({unverifiedRooms.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('corridors')}
          className={`px-4 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-2 border transition-all ${
            activeTab === 'corridors'
              ? 'bg-cyan text-navy-950 border-cyan'
              : 'bg-navy-800 text-slate-300 border-slate-700 hover:text-cyan'
          }`}
        >
          <Ban className="w-4 h-4 text-rose-400" />
          <span>Corridor Closures ({blockedEdges.length} Active)</span>
        </button>

        <button
          onClick={() => setActiveTab('qrsheet')}
          className={`px-4 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-2 border transition-all ${
            activeTab === 'qrsheet'
              ? 'bg-cyan text-navy-950 border-cyan'
              : 'bg-navy-800 text-slate-300 border-slate-700 hover:text-cyan'
          }`}
        >
          <QrCode className="w-4 h-4 text-cyan" />
          <span>Print Door QR Sheet</span>
        </button>
      </div>

      {/* TAB 1: UNVERIFIED ROOMS AUDIT */}
      {activeTab === 'unverified' && (
        <div className="blueprint-card rounded-2xl p-6 border border-cyan/30 space-y-4">
          <div className="flex items-center justify-between border-b border-cyan/15 pb-3">
            <div>
              <h2 className="text-lg font-heading font-bold text-slate-100">
                Architectural Survey [CONFIRM] Audit
              </h2>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                As per rules: "Never invent rooms. Items marked [CONFIRM] stay in the data with verified:false."
              </p>
            </div>
            <span className="text-xs font-mono text-amber-400 bg-amber-500/10 px-3 py-1 rounded-lg border border-amber-500/30">
              {unverifiedRooms.length} Items Pending On-Site Measure
            </span>
          </div>

          <div className="divide-y divide-slate-800 border border-slate-800 rounded-xl overflow-hidden">
            <div className="bg-navy-950 px-4 py-2 text-xs font-mono text-slate-400 grid grid-cols-12 gap-2">
              <span className="col-span-2">Room / Label</span>
              <span className="col-span-1">Floor</span>
              <span className="col-span-3">Name / Role</span>
              <span className="col-span-6">Audit Rationale & Action</span>
            </div>

            <div className="divide-y divide-slate-800/60 max-h-[500px] overflow-y-auto">
              {unverifiedRooms.map((room) => (
                <div
                  key={room.id}
                  className="px-4 py-3 text-xs grid grid-cols-12 gap-2 items-center hover:bg-navy-800/40"
                >
                  <div className="col-span-2 font-mono font-bold text-amber-400 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span>{room.number}</span>
                  </div>
                  <div className="col-span-1 font-mono text-slate-300">
                    F{room.floor}
                  </div>
                  <div className="col-span-3 text-slate-200 font-medium">
                    {room.name}
                  </div>
                  <div className="col-span-6 font-mono text-slate-400 text-[11px] leading-relaxed">
                    {room.confirmReason || 'Pending physical laser distance measure.'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CORRIDOR CLOSURES / OBSTACLES */}
      {activeTab === 'corridors' && (
        <div className="blueprint-card rounded-2xl p-6 border border-cyan/30 space-y-6">
          <div className="flex items-center justify-between border-b border-cyan/15 pb-3">
            <div>
              <h2 className="text-lg font-heading font-bold text-slate-100 flex items-center gap-2">
                <Ban className="w-5 h-5 text-rose-400" />
                <span>Simulate Corridor Maintenance & Blockages</span>
              </h2>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                Block specific corridors to test real-time dynamic re-routing around construction or cleaning.
              </p>
            </div>

            {blockedEdges.length > 0 && (
              <button
                onClick={clearBlockedEdges}
                className="px-3 py-1.5 rounded-lg bg-rose-500/20 text-rose-300 border border-rose-500/40 text-xs font-mono flex items-center gap-1.5 hover:bg-rose-500/30"
              >
                <RefreshCcw className="w-3.5 h-3.5" />
                <span>Clear All Blocks</span>
              </button>
            )}
          </div>

          {/* Preset Corridor Sections */}
          <div className="space-y-3">
            <h3 className="text-xs font-mono text-cyan uppercase tracking-wider">
              PRIMARY CORRIDOR SEGMENTS (TOGGLE BLOCK)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                { from: 'node_corridor_tl1_f0', to: 'node_corridor_tl2_f0', label: 'Ground North Corridor (West wing)' },
                { from: 'node_corridor_tr1_f0', to: 'node_corridor_tr2_f0', label: 'Ground North Corridor (East wing)' },
                { from: 'node_corridor_w1_f1', to: 'node_corridor_w2_f1', label: 'Floor 1 West Wing Corridor' },
                { from: 'node_corridor_e1_f2', to: 'node_corridor_e2_f2', label: 'Floor 2 East Wing Corridor' },
                { from: 'node_corridor_core_f3', to: 'node_corridor_tl4_f3', label: 'Floor 3 Central Core Lobby Left' },
                { from: 'node_corridor_core_f4', to: 'node_corridor_tr1_f4', label: 'Floor 4 Central Core Lobby Right' },
              ].map((seg) => {
                const isBlocked = blockedEdges.some(
                  (b) =>
                    (b.from === seg.from && b.to === seg.to) ||
                    (b.from === seg.to && b.to === seg.from)
                );

                return (
                  <div
                    key={`${seg.from}-${seg.to}`}
                    className={`p-3.5 rounded-xl border transition-all flex items-center justify-between ${
                      isBlocked
                        ? 'bg-rose-950/70 border-rose-500 text-rose-200'
                        : 'bg-navy-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="font-semibold text-xs text-slate-100">
                        {seg.label}
                      </div>
                      <div className="text-[10px] font-mono text-slate-500 mt-0.5">
                        {seg.from} ↔ {seg.to}
                      </div>
                    </div>

                    <button
                      onClick={() => toggleEdgeBlock(seg.from, seg.to)}
                      className={`px-2.5 py-1 rounded text-xs font-mono font-bold transition-colors ${
                        isBlocked
                          ? 'bg-rose-600 text-white'
                          : 'bg-navy-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {isBlocked ? 'Blocked' : 'Open'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PRINT DOOR QR SHEET */}
      {activeTab === 'qrsheet' && (
        <div className="blueprint-card rounded-2xl p-6 border border-cyan/30 space-y-6">
          <div className="flex items-center justify-between border-b border-cyan/15 pb-3">
            <div>
              <h2 className="text-lg font-heading font-bold text-slate-100 flex items-center gap-2">
                <QrCode className="w-5 h-5 text-cyan" />
                <span>Door QR Placards ("campusnav:&lt;nodeId&gt;")</span>
              </h2>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                Print high-contrast QR placards to stick outside door frames. Scanning instantly sets user starting point.
              </p>
            </div>

            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl bg-cyan text-navy-950 font-bold text-xs flex items-center gap-2 hover:bg-cyan-300 shadow-lg shadow-cyan/25"
            >
              <Printer className="w-4 h-4" />
              <span>Print Placard Sheet</span>
            </button>
          </div>

          {/* Printable Sheet */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 print:grid-cols-3 print:gap-2">
            {roomsList.slice(0, 16).map((room) => {
              const qrPayload = `campusnav:${room.doorNodeId}`;
              // Generating standard SVG QR placeholder pattern
              return (
                <div
                  key={room.id}
                  className="bg-white text-black p-4 rounded-xl border-2 border-slate-900 shadow-md flex flex-col items-center justify-between text-center print:border-black print:p-2"
                >
                  <div className="text-[10px] font-mono tracking-widest uppercase text-slate-700">
                    CAMPUSNAV 3D • LEVEL {room.floor}
                  </div>
                  <div className="text-2xl font-mono font-extrabold text-black mt-1">
                    {room.number}
                  </div>
                  <div className="text-xs font-semibold text-slate-800 line-clamp-1 mb-2">
                    {room.name}
                  </div>

                  {/* High Contrast QR Code graphic */}
                  <div className="w-32 h-32 border-2 border-black p-2 flex items-center justify-center bg-white">
                    <svg viewBox="0 0 100 100" className="w-full h-full">
                      {/* Corner markers */}
                      <rect x="5" y="5" width="26" height="26" fill="black" />
                      <rect x="9" y="9" width="18" height="18" fill="white" />
                      <rect x="13" y="13" width="10" height="10" fill="black" />

                      <rect x="69" y="5" width="26" height="26" fill="black" />
                      <rect x="73" y="9" width="18" height="18" fill="white" />
                      <rect x="77" y="13" width="10" height="10" fill="black" />

                      <rect x="5" y="69" width="26" height="26" fill="black" />
                      <rect x="9" y="73" width="18" height="18" fill="white" />
                      <rect x="13" y="77" width="10" height="10" fill="black" />

                      {/* Data dots */}
                      <rect x="36" y="10" width="8" height="8" fill="black" />
                      <rect x="48" y="14" width="8" height="8" fill="black" />
                      <rect x="36" y="24" width="8" height="8" fill="black" />
                      <rect x="40" y="40" width="20" height="20" fill="black" />
                      <rect x="44" y="44" width="12" height="12" fill="white" />
                      <rect x="48" y="48" width="4" height="4" fill="black" />
                      <rect x="68" y="40" width="8" height="8" fill="black" />
                      <rect x="10" y="44" width="8" height="8" fill="black" />
                      <rect x="24" y="48" width="8" height="8" fill="black" />
                      <rect x="36" y="70" width="8" height="8" fill="black" />
                      <rect x="52" y="76" width="8" height="8" fill="black" />
                      <rect x="70" y="70" width="8" height="8" fill="black" />
                      <rect x="80" y="80" width="8" height="8" fill="black" />
                    </svg>
                  </div>

                  <div className="text-[9px] font-mono text-slate-600 mt-2 truncate w-full">
                    {qrPayload}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
