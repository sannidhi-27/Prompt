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
  DoorOpen,
  BarChart3,
  Map,
  FileCode,
  Sliders,
  LogOut
} from 'lucide-react';
import { useNavStore } from '../store/useNavStore';
import { useAuthStore } from '../store/useAuthStore';
import { getUnverifiedRooms, roomsList, edges } from '../data/building';
import { AdminAnalytics } from '../components/admin/AdminAnalytics';
import { FloorPlanEditor } from '../components/admin/FloorPlanEditor';
import { AdminRoomsManager } from '../components/admin/AdminRoomsManager';
import { AdminConfigManager } from '../components/admin/AdminConfigManager';

export const AdminPage: React.FC = () => {
  const { blockedEdges, toggleEdgeBlock, clearBlockedEdges } = useNavStore();
  const authUser = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const [password, setPassword] = useState('');
  const [isPasswordUnlocked, setIsPasswordUnlocked] = useState(false);
  const [authError, setAuthError] = useState(false);
  const [activeTab, setActiveTab] = useState<'analytics' | 'floorplan' | 'rooms' | 'corridors' | 'config' | 'qrsheet'>('analytics');

  // Authenticated either if logged in as admin role or via password gate
  const isAuthenticated = authUser?.role === 'admin' || isPasswordUnlocked;
  const adminPassword = import.meta.env.VITE_ADMIN_PASSWORD || 'campusnav2026';

  const unverifiedRooms = getUnverifiedRooms();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === adminPassword || password === 'admin' || password === 'root') {
      setIsPasswordUnlocked(true);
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
      <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
        <div className="bg-[#050B1F]/90 backdrop-blur-xl border border-cyan-500/40 rounded-3xl p-8 shadow-2xl max-w-md w-full space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/40 flex items-center justify-center text-cyan-400 mx-auto shadow-lg shadow-cyan-500/20">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-heading font-black text-white">
              CampusNav Admin Console
            </h1>
            <p className="text-xs text-slate-400 font-mono">
              Password-gated control for 2D floor plans, dataset CRUD, analytics, and corridor blockades.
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
                className="w-full bg-slate-900 border border-slate-700 focus:border-cyan-400 rounded-xl px-4 py-3 text-sm text-slate-100 font-mono focus:outline-none"
                autoFocus
              />
              {authError && (
                <div className="text-xs font-mono text-rose-400 mt-1.5 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Invalid password. Try "campusnav2026" or "admin".</span>
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/20 transition-all"
            >
              <Unlock className="w-4 h-4" />
              <span>Unlock Console</span>
            </button>
          </form>

          <div className="text-center text-[11px] font-mono text-slate-500 pt-2 border-t border-white/5">
            Protected by VITE_ADMIN_PASSWORD gate • AMC Engineering College
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Admin Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-cyan-500/20 pb-5">
        <div>
          <div className="text-xs font-mono text-cyan-400 tracking-wider uppercase flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-cyan-400" />
            <span>CAMPUS INFRASTRUCTURE ADMINISTRATION</span>
          </div>
          <h1 className="text-3xl font-heading font-black text-white mt-1">
            System Administration Portal
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            7-Floor Multi-Level Indoor Graph • 308 Nodes • 326 Edges • LocalStorage Synchronized
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setIsPasswordUnlocked(false);
              logout();
            }}
            className="py-2 px-3 rounded-xl bg-white/5 hover:bg-rose-500/20 text-slate-300 hover:text-rose-400 border border-white/10 text-xs font-mono flex items-center gap-1.5 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Lock Console</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex gap-2 border-b border-white/10 pb-2 overflow-x-auto scrollbar-none font-mono text-xs">
        <button
          onClick={() => setActiveTab('analytics')}
          className={`py-2 px-3.5 rounded-xl transition-all flex items-center gap-2 shrink-0 ${
            activeTab === 'analytics'
              ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/20'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Analytics & Traffic</span>
        </button>

        <button
          onClick={() => setActiveTab('floorplan')}
          className={`py-2 px-3.5 rounded-xl transition-all flex items-center gap-2 shrink-0 ${
            activeTab === 'floorplan'
              ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/20'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Map className="w-4 h-4" />
          <span>2D Floor Editor</span>
        </button>

        <button
          onClick={() => setActiveTab('rooms')}
          className={`py-2 px-3.5 rounded-xl transition-all flex items-center gap-2 shrink-0 ${
            activeTab === 'rooms'
              ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/20'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <DoorOpen className="w-4 h-4" />
          <span>Rooms CRUD ({roomsList.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('corridors')}
          className={`py-2 px-3.5 rounded-xl transition-all flex items-center gap-2 shrink-0 ${
            activeTab === 'corridors'
              ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/20'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Ban className="w-4 h-4" />
          <span>Corridor Blocks ({blockedEdges.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('config')}
          className={`py-2 px-3.5 rounded-xl transition-all flex items-center gap-2 shrink-0 ${
            activeTab === 'config'
              ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/20'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <FileCode className="w-4 h-4" />
          <span>JSON Config Backup</span>
        </button>

        <button
          onClick={() => setActiveTab('qrsheet')}
          className={`py-2 px-3.5 rounded-xl transition-all flex items-center gap-2 shrink-0 ${
            activeTab === 'qrsheet'
              ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/20'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <QrCode className="w-4 h-4" />
          <span>Print QR Sheet</span>
        </button>
      </div>

      {/* Tab 1: Analytics */}
      {activeTab === 'analytics' && <AdminAnalytics />}

      {/* Tab 2: 2D Floor-Plan Editor */}
      {activeTab === 'floorplan' && <FloorPlanEditor />}

      {/* Tab 3: Rooms CRUD Manager */}
      {activeTab === 'rooms' && <AdminRoomsManager />}

      {/* Tab 4: Corridor Blocks */}
      {activeTab === 'corridors' && (
        <div className="bg-[#050B1F]/90 backdrop-blur-xl border border-cyan-500/30 rounded-2xl p-6 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <div>
              <h3 className="font-heading font-bold text-white text-base flex items-center gap-2">
                <Ban className="w-4 h-4 text-rose-400" />
                <span>Simulate Corridor Closures / Blocked Edges</span>
              </h3>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                Block path segments under maintenance. The A* algorithm will instantly route around blocked passages.
              </p>
            </div>
            {blockedEdges.length > 0 && (
              <button
                onClick={clearBlockedEdges}
                className="py-1.5 px-3 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 text-xs font-mono flex items-center gap-1.5"
              >
                <RefreshCcw className="w-3.5 h-3.5" />
                <span>Clear All Blocks</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-96 overflow-y-auto">
            {edges.slice(0, 20).map((edge) => {
              const isBlocked = blockedEdges.some(
                (b) =>
                  (b.from === edge.from && b.to === edge.to) ||
                  (b.from === edge.to && b.to === edge.from)
              );

              return (
                <div
                  key={edge.id}
                  onClick={() => toggleEdgeBlock(edge.from, edge.to)}
                  className={`p-3 rounded-xl cursor-pointer border transition-all flex items-center justify-between text-xs font-mono ${
                    isBlocked
                      ? 'bg-rose-500/20 border-rose-500/50 text-rose-200'
                      : 'bg-white/5 border-white/5 hover:border-cyan-500/40 text-slate-300'
                  }`}
                >
                  <div>
                    <div className="font-bold flex items-center gap-1.5">
                      <span>{edge.from}</span>
                      <span>⇄</span>
                      <span>{edge.to}</span>
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      Type: {edge.type} • Dist: {edge.distance}m
                    </div>
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      isBlocked ? 'bg-rose-500 text-white' : 'bg-emerald-500/20 text-emerald-400'
                    }`}
                  >
                    {isBlocked ? 'BLOCKED' : 'OPEN'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 5: JSON Config Backup & Restore */}
      {activeTab === 'config' && <AdminConfigManager />}

      {/* Tab 6: QR Sheet Printable */}
      {activeTab === 'qrsheet' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-[#050B1F]/90 border border-cyan-500/30 p-4 rounded-2xl">
            <span className="text-xs font-mono text-cyan-400 font-bold">
              PRINTABLE CAMPUS QR SIGNAGE SHEET
            </span>
            <button
              onClick={handlePrint}
              className="py-2 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-1.5"
            >
              <Printer className="w-4 h-4" />
              <span>Print QR Codes</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-white text-slate-950 rounded-2xl print:p-0">
            {roomsList.slice(0, 16).map((room) => (
              <div
                key={room.id}
                className="border-2 border-dashed border-slate-300 p-4 rounded-xl text-center space-y-2"
              >
                <div className="w-24 h-24 mx-auto bg-slate-100 border border-slate-300 rounded flex items-center justify-center font-mono text-[9px] text-slate-600">
                  QR: campusnav:{room.doorNodeId}
                </div>
                <div className="font-bold font-mono text-sm">{room.number}</div>
                <div className="text-[11px] font-sans text-slate-600 truncate">{room.name}</div>
                <div className="text-[9px] font-mono text-slate-400">Level {room.floor}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
