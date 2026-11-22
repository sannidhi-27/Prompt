import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Navigation, 
  MapPin, 
  Box, 
  Search, 
  Compass, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  ArrowRight,
  GraduationCap,
  Sparkles,
  Layers
} from 'lucide-react';
import { floors, departments, roomsList, getUnverifiedRooms } from '../data/building';
import { useNavStore } from '../store/useNavStore';
import { searchRooms } from '../lib/nav/search';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { setDestinationRoomId, setSelectedFloor, setSelectedRoomId } = useNavStore();
  const [quickQuery, setQuickQuery] = useState('');

  const unverified = getUnverifiedRooms();

  const popularDestinations = [
    { number: '001', name: 'HOD Chemistry', floor: 0, dept: 'Chemistry' },
    { number: '101', name: 'HOD ECE', floor: 1, dept: 'ECE' },
    { number: '201', name: 'HOD ISE', floor: 2, dept: 'ISE' },
    { number: '224', name: 'HOD CSE', floor: 2, dept: 'CSE' },
    { number: 'Seminar-Hall', name: 'Main Seminar Hall', floor: 6, dept: 'Administration' },
    { number: 'NCL', name: 'National Chemical Lab', floor: 0, dept: 'Chemistry' },
    { number: 'Physics', name: 'Physics Laboratory', floor: 0, dept: 'Physics' },
    { number: 'Exit-Main', name: 'Main North Entrance', floor: 0, dept: 'General' },
  ];

  const handleQuickRoute = (roomNumber: string, floor: number) => {
    const room = roomsList.find((r) => r.number.toLowerCase() === roomNumber.toLowerCase());
    if (room) {
      setSelectedFloor(floor);
      setSelectedRoomId(room.id);
      setDestinationRoomId(room.id, room.number);
      navigate('/navigate');
    }
  };

  return (
    <div className="min-h-screen bg-navy-900 text-slate-100 p-4 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Dashboard Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-cyan/20 pb-6">
        <div>
          <div className="text-xs font-mono text-cyan tracking-wider uppercase flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-cyan animate-spin" style={{ animationDuration: '10s' }} />
            <span>CAMPUS RADAR COMMAND</span>
          </div>
          <h1 className="text-3xl font-heading font-extrabold text-slate-100 mt-1">
            Building Operations & Directory
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Engineering & Science Complex • 7 Levels (Ground to 6th)
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/explorer"
            className="px-4 py-2.5 rounded-xl bg-cyan text-navy-950 font-heading font-bold text-sm flex items-center gap-2 hover:bg-cyan-300 transition-all shadow-lg shadow-cyan/20"
          >
            <Box className="w-4 h-4" />
            <span>Open 3D Explorer</span>
          </Link>
          <Link
            to="/navigate"
            className="px-4 py-2.5 rounded-xl bg-navy-800 text-cyan border border-cyan/30 hover:border-cyan text-sm font-medium flex items-center gap-2 transition-all"
          >
            <Navigation className="w-4 h-4" />
            <span>Plan Route</span>
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="blueprint-card rounded-xl p-4 border border-cyan/20">
          <div className="text-xs font-mono text-slate-400">TOTAL FLOORS</div>
          <div className="text-2xl font-heading font-bold text-cyan mt-1">7 Floors</div>
          <div className="text-[11px] text-slate-500 font-mono mt-1">Elevations: 0m to 24m</div>
        </div>
        <div className="blueprint-card rounded-xl p-4 border border-cyan/20">
          <div className="text-xs font-mono text-slate-400">ROOMS & LABS</div>
          <div className="text-2xl font-heading font-bold text-slate-100 mt-1">{roomsList.length} Units</div>
          <div className="text-[11px] text-emerald-400 font-mono mt-1">100% Graph Reachable</div>
        </div>
        <div className="blueprint-card rounded-xl p-4 border border-cyan/20">
          <div className="text-xs font-mono text-slate-400">DEPARTMENTS</div>
          <div className="text-2xl font-heading font-bold text-slate-100 mt-1">6 Academic</div>
          <div className="text-[11px] text-cyan/70 font-mono mt-1">ECE, ISE, CSE, Math, Chem, Phys</div>
        </div>
        <div className="blueprint-card rounded-xl p-4 border border-cyan/20">
          <div className="text-xs font-mono text-slate-400">DATA AUDIT</div>
          <div className="text-2xl font-heading font-bold text-amber-400 mt-1">{unverified.length} Survey [CONFIRM]</div>
          <div className="text-[11px] text-slate-500 font-mono mt-1">Preserved for laser verify</div>
        </div>
      </div>

      {/* Quick Search & Popular Targets */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Quick Route Card */}
        <div className="lg:col-span-7 blueprint-card rounded-2xl p-6 border border-cyan/30 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-heading font-bold text-slate-100 flex items-center gap-2">
                <Navigation className="w-4 h-4 text-cyan" />
                <span>Quick Route Finder</span>
              </h2>
              <span className="text-xs font-mono text-cyan">A* Pathfinding</span>
            </div>

            <div className="relative mb-6">
              <Search className="w-5 h-5 text-cyan absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && quickQuery.trim()) {
                    navigate(`/search?q=${encodeURIComponent(quickQuery.trim())}`);
                  }
                }}
                placeholder="Where do you want to go? (e.g. 201, Chemistry, Seminar, Restroom)"
                className="w-full bg-navy-950/80 border border-cyan/30 rounded-xl pl-12 pr-4 py-3.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan"
              />
            </div>

            <div>
              <div className="text-xs font-mono text-slate-400 uppercase tracking-wider mb-3">
                POPULAR DESTINATIONS
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {popularDestinations.map((item) => (
                  <button
                    key={item.number}
                    onClick={() => handleQuickRoute(item.number, item.floor)}
                    className="p-2.5 rounded-xl bg-navy-800/80 hover:bg-cyan/15 border border-slate-700 hover:border-cyan/50 text-left transition-all group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-cyan group-hover:scale-105 transition-transform">
                        {item.number}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">F{item.floor}</span>
                    </div>
                    <div className="text-xs text-slate-200 truncate mt-1">{item.name}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-4 mt-6 border-t border-cyan/15 flex items-center justify-between text-xs font-mono text-slate-400">
            <span>Speed: 1.2 m/s average walking pace</span>
            <Link to="/search" className="text-cyan hover:underline flex items-center gap-1 font-semibold">
              Browse All Rooms →
            </Link>
          </div>
        </div>

        {/* Vertical transit & Core Status */}
        <div className="lg:col-span-5 blueprint-card rounded-2xl p-6 border border-cyan/20 space-y-4">
          <div className="flex items-center justify-between border-b border-cyan/20 pb-3">
            <h3 className="font-heading font-bold text-base text-slate-100 flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan" />
              <span>Vertical Transit Cores</span>
            </h3>
            <span className="text-[11px] font-mono text-emerald-400">Operational</span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-xl bg-navy-950/70 border border-slate-800 flex items-center justify-between">
              <div>
                <div className="font-semibold text-slate-200">Central Lift Shaft</div>
                <div className="text-slate-400 text-[11px] font-mono">Floors 0, 1, 2, 3, 4, 5, 6</div>
              </div>
              <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-mono">
                Step-Free Accessible
              </span>
            </div>

            <div className="p-3 rounded-xl bg-navy-950/70 border border-slate-800 flex items-center justify-between">
              <div>
                <div className="font-semibold text-slate-200">Central Core Stairs</div>
                <div className="text-slate-400 text-[11px] font-mono">Floors 0 to 5 (Adjacent to lift)</div>
              </div>
              <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 text-[10px] font-mono">
                Primary Stairs
              </span>
            </div>

            <div className="p-3 rounded-xl bg-navy-950/70 border border-slate-800 flex items-center justify-between">
              <div>
                <div className="font-semibold text-slate-200">Corner Fire Stairs (SW & SE)</div>
                <div className="text-slate-400 text-[11px] font-mono">Floors 0 to 5 (West & East wings)</div>
              </div>
              <span className="px-2 py-0.5 rounded bg-slate-700 text-slate-300 text-[10px] font-mono">
                Emergency Transit
              </span>
            </div>
          </div>

          <div className="pt-2">
            <Link
              to="/emergency"
              className="w-full py-2.5 px-4 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 font-medium text-xs flex items-center justify-center gap-2 transition-colors"
            >
              <AlertTriangle className="w-4 h-4" />
              <span>View Ground Floor Emergency Exits</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Floor Matrix Directory */}
      <div className="blueprint-card rounded-2xl p-6 border border-cyan/20">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-heading font-bold text-slate-100">
              Campus Levels Overview
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Select a level to view rooms and interactive layouts
            </p>
          </div>
          <Link to="/floors" className="text-xs font-mono text-cyan hover:underline">
            Detailed Directory →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
          {floors.map((f) => (
            <Link
              key={f.floor}
              to={`/floors?floor=${f.floor}`}
              className="p-3.5 rounded-xl bg-navy-950/60 hover:bg-cyan/10 border border-slate-800 hover:border-cyan/40 transition-all flex flex-col justify-between group"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-cyan text-sm">Level {f.shortName}</span>
                <span className="text-[10px] font-mono text-slate-500">+{f.elevation}m</span>
              </div>
              <div className="font-heading font-semibold text-slate-200 text-xs mt-2 line-clamp-1">
                {f.name}
              </div>
              <div className="text-[10px] text-slate-400 line-clamp-2 mt-1">
                {f.description}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};
