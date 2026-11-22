import React, { useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  AlertTriangle, 
  ShieldAlert, 
  PhoneCall, 
  Navigation, 
  MapPin, 
  Flame, 
  CheckCircle2, 
  ArrowRight,
  Compass,
  CornerDownRight,
  Volume2
} from 'lucide-react';
import { useNavStore } from '../store/useNavStore';
import { roomsList, nodes, getRoomsByFloor } from '../data/building';
import { findRoute } from '../lib/nav/router';
import { BuildingScene } from '../components/3d/BuildingScene';

export const EmergencyPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    startNodeId,
    setStartNodeId,
    setDestinationRoomId,
    setSelectedFloor,
    setRoute,
    setMode,
  } = useNavStore();

  const [currentLevel, setCurrentLevel] = useState<number>(0);
  const [selectedRoomNumber, setSelectedRoomNumber] = useState<string>('001');

  // Ground floor exits
  const exits = [
    { id: 'node_exit_north', name: 'Main North Entrance / Fire Exit A', floor: 0, x: 0, y: 10 },
    { id: 'node_exit_south', name: 'South Courtyard Exit / Fire Exit B', floor: 0, x: 0, y: -22 },
    { id: 'node_exit_west', name: 'West Wing Fire Exit / Stair Exit C', floor: 0, x: -32, y: -22 },
    { id: 'node_exit_east', name: 'East Wing Fire Exit / Stair Exit D', floor: 0, x: 32, y: -22 },
  ];

  // Compute nearest exit from current level/room
  const nearestExitRoute = useMemo(() => {
    const currentRoom = roomsList.find((r) => r.number === selectedRoomNumber);
    const originNodeId = currentRoom ? currentRoom.doorNodeId : (startNodeId || 'node_corridor_nw_f0');

    let bestRoute = null;
    let shortestDist = Infinity;
    let targetExit = exits[0];

    for (const ex of exits) {
      const r = findRoute(originNodeId, ex.id, { mode: 'fastest' });
      if (r && r.totalDistance < shortestDist) {
        shortestDist = r.totalDistance;
        bestRoute = r;
        targetExit = ex;
      }
    }

    return { route: bestRoute, exit: targetExit };
  }, [selectedRoomNumber, startNodeId]);

  const handleEvacuateNow = () => {
    if (nearestExitRoute.route) {
      setMode('fastest');
      setRoute(nearestExitRoute.route);
      setSelectedFloor(0);
      navigate('/navigate');
    }
  };

  return (
    <div className="min-h-screen bg-black text-slate-100 p-4 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* High Contrast Alert Header */}
      <div className="p-6 rounded-2xl bg-rose-950/80 border-2 border-rose-500 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4 text-center sm:text-left">
          <div className="w-14 h-14 rounded-2xl bg-rose-600 border border-white flex items-center justify-center text-white shrink-0 shadow-lg animate-pulse">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <div>
            <div className="text-xs font-mono text-rose-300 tracking-widest uppercase font-bold flex items-center gap-1.5 justify-center sm:justify-start">
              <Flame className="w-4 h-4 text-rose-400" />
              <span>EMERGENCY EVACUATION SYSTEM • HIGH CONTRAST</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-white mt-1">
              Nearest Fire Exit & Evacuation
            </h1>
            <p className="text-xs sm:text-sm text-rose-200 mt-1">
              Follow highlighted arrows directly to ground level exterior muster areas.
            </p>
          </div>
        </div>

        <button
          onClick={handleEvacuateNow}
          className="px-6 py-3.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-heading font-extrabold text-sm sm:text-base flex items-center gap-2 border-2 border-white shadow-xl hover:scale-105 active:scale-95 transition-all shrink-0"
        >
          <Navigation className="w-5 h-5 text-white" />
          <span>START EVACUATION ROUTE</span>
        </button>
      </div>

      {/* Origin Selection & Quick Evacuation Route Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Origin Selection & Nearest Exit Instructions */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-6 rounded-2xl bg-slate-900 border-2 border-rose-500/60 space-y-4">
            <h2 className="text-lg font-heading font-bold text-white flex items-center gap-2">
              <MapPin className="w-5 h-5 text-rose-400" />
              <span>Where Are You Right Now?</span>
            </h2>

            {/* Level selection */}
            <div>
              <label className="text-xs font-mono text-slate-300 mb-1.5 block">
                SELECT CURRENT FLOOR:
              </label>
              <div className="grid grid-cols-7 gap-1">
                {[0, 1, 2, 3, 4, 5, 6].map((f) => (
                  <button
                    key={f}
                    onClick={() => {
                      setCurrentLevel(f);
                      const rooms = getRoomsByFloor(f);
                      if (rooms.length > 0) setSelectedRoomNumber(rooms[0].number);
                    }}
                    className={`py-2 text-xs font-mono font-bold rounded-lg border-2 transition-all ${
                      currentLevel === f
                        ? 'bg-rose-600 text-white border-white'
                        : 'bg-black text-slate-300 border-slate-700 hover:border-rose-400'
                    }`}
                  >
                    F{f}
                  </button>
                ))}
              </div>
            </div>

            {/* Room selection */}
            <div>
              <label className="text-xs font-mono text-slate-300 mb-1.5 block">
                NEAREST ROOM / DOOR:
              </label>
              <select
                value={selectedRoomNumber}
                onChange={(e) => setSelectedRoomNumber(e.target.value)}
                className="w-full bg-black text-white text-sm font-mono border-2 border-slate-700 rounded-xl p-3 focus:outline-none focus:border-rose-400"
              >
                {getRoomsByFloor(currentLevel).map((r) => (
                  <option key={r.id} value={r.number} className="bg-slate-900">
                    Room {r.number} — {r.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Nearest Exit Result */}
            {nearestExitRoute.route && (
              <div className="p-4 rounded-xl bg-black border-2 border-emerald-500/80 space-y-2 mt-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-emerald-400 uppercase font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" />
                    NEAREST GROUND EXIT
                  </span>
                  <span className="text-xs font-mono text-white bg-emerald-700 px-2 py-0.5 rounded">
                    {nearestExitRoute.route.totalDistance}m • {Math.ceil(nearestExitRoute.route.estimatedSeconds / 60)} min
                  </span>
                </div>
                <div className="text-base font-heading font-bold text-white">
                  {nearestExitRoute.exit.name}
                </div>
                <div className="text-xs text-slate-300 font-mono leading-relaxed">
                  Head through corridor to nearest stair tower down to Ground Level. Do NOT use elevators during fire alarm.
                </div>
              </div>
            )}

            {/* Emergency Contacts */}
            <div className="pt-4 border-t border-slate-800 space-y-2">
              <div className="text-xs font-mono text-rose-400 font-bold uppercase">
                EMERGENCY CONTACTS (CAMPUS)
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <a
                  href="tel:101"
                  className="p-2.5 rounded-lg bg-black border border-slate-700 hover:border-rose-400 flex items-center gap-2 text-slate-200"
                >
                  <PhoneCall className="w-3.5 h-3.5 text-rose-400" />
                  <span>Security: Ext 101</span>
                </a>
                <a
                  href="tel:108"
                  className="p-2.5 rounded-lg bg-black border border-slate-700 hover:border-rose-400 flex items-center gap-2 text-slate-200"
                >
                  <PhoneCall className="w-3.5 h-3.5 text-rose-400" />
                  <span>Ambulance: 108</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: 3D / 2D High Visibility Emergency View */}
        <div className="lg:col-span-7 h-[540px] rounded-2xl overflow-hidden border-2 border-rose-500/60 shadow-2xl relative">
          <BuildingScene className="w-full h-full" />
        </div>
      </div>
    </div>
  );
};
