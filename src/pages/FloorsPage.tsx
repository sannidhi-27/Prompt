import React, { useState, useEffect } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { 
  Layers, 
  Box, 
  Navigation, 
  CheckCircle2, 
  AlertTriangle, 
  Building2, 
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { floors, getRoomsByFloor } from '../data/building';
import { useNavStore } from '../store/useNavStore';

export const FloorsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { setSelectedFloor, setIsolateFloor, setDestinationRoomId, setSelectedRoomId } = useNavStore();

  const floorParam = searchParams.get('floor');
  const initialFloor = floorParam !== null ? parseInt(floorParam, 10) : 0;
  const [activeFloor, setActiveFloor] = useState(isNaN(initialFloor) ? 0 : initialFloor);

  useEffect(() => {
    if (floorParam !== null) {
      const parsed = parseInt(floorParam, 10);
      if (!isNaN(parsed) && parsed >= 0 && parsed <= 6) {
        setActiveFloor(parsed);
      }
    }
  }, [floorParam]);

  const currentFloorInfo = floors[activeFloor] || floors[0];
  const floorRooms = getRoomsByFloor(activeFloor);

  const counts = {
    classrooms: floorRooms.filter((r) => r.type === 'classroom').length,
    labs: floorRooms.filter((r) => r.type === 'lab').length,
    offices: floorRooms.filter((r) => r.type === 'hod' || r.type === 'staff').length,
    washrooms: floorRooms.filter((r) => r.type === 'washroom').length,
    seminar: floorRooms.filter((r) => r.type === 'seminar').length,
    exits: floorRooms.filter((r) => r.type === 'exit').length,
  };

  const handleLaunch3DIsolate = () => {
    setSelectedFloor(activeFloor);
    setIsolateFloor(true);
    navigate('/explorer');
  };

  const handleNavigateRoom = (roomId: string, roomNumber: string) => {
    setSelectedFloor(activeFloor);
    setSelectedRoomId(roomId);
    setDestinationRoomId(roomId, roomNumber);
    navigate('/navigate');
  };

  return (
    <div className="min-h-screen bg-navy-900 text-slate-100 p-4 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-cyan/20 pb-6">
        <div>
          <div className="text-xs font-mono text-cyan tracking-wider uppercase flex items-center gap-2">
            <Layers className="w-3.5 h-3.5 text-cyan" />
            <span>VERTICAL ARCHITECTURE</span>
          </div>
          <h1 className="text-3xl font-heading font-extrabold text-slate-100 mt-1">
            Floor Directory & Schematics
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Inspect room allocations, facilities, and vertical transit per level.
          </p>
        </div>

        <button
          onClick={handleLaunch3DIsolate}
          className="px-4 py-2.5 rounded-xl bg-cyan text-navy-950 font-heading font-bold text-sm flex items-center gap-2 hover:bg-cyan-300 transition-all shadow-lg shadow-cyan/20 self-start md:self-auto"
        >
          <Box className="w-4 h-4" />
          <span>Isolate Floor {activeFloor} in 3D</span>
        </button>
      </div>

      {/* Floor Selection Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
        {floors.map((f) => {
          const isActive = activeFloor === f.floor;
          return (
            <button
              key={f.floor}
              onClick={() => {
                setActiveFloor(f.floor);
                setSearchParams({ floor: f.floor.toString() });
              }}
              className={`p-3.5 rounded-xl text-left border transition-all ${
                isActive
                  ? 'bg-cyan text-navy-950 border-cyan font-bold shadow-lg shadow-cyan/25 scale-[1.02]'
                  : 'bg-navy-800/60 hover:bg-navy-800 text-slate-300 border-slate-800 hover:border-cyan/30'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-base">{f.shortName}</span>
                <span className={`text-[10px] font-mono ${isActive ? 'text-navy-900/80' : 'text-slate-500'}`}>
                  +{f.elevation}m
                </span>
              </div>
              <div className="text-xs font-heading font-semibold mt-1 truncate">
                {f.name}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Floor Detail Card */}
      <div className="blueprint-card rounded-2xl p-6 border border-cyan/30 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-cyan/20 pb-4">
          <div>
            <div className="text-xs font-mono text-cyan">ACTIVE LEVEL SPECIFICATION</div>
            <h2 className="text-2xl font-heading font-bold text-slate-100 mt-0.5">
              {currentFloorInfo.name} ({currentFloorInfo.shortName})
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              {currentFloorInfo.description}
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="px-3 py-1.5 rounded-lg bg-navy-950 border border-cyan/30 text-cyan">
              Elevation: {currentFloorInfo.elevation}m
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-navy-950 border border-slate-700 text-slate-300">
              {floorRooms.length} Total Rooms
            </span>
          </div>
        </div>

        {/* Facilities Breakdown Matrix */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="p-3 rounded-xl bg-navy-950/70 border border-slate-800">
            <div className="text-[11px] font-mono text-slate-400">Classrooms</div>
            <div className="text-xl font-heading font-bold text-sky-400 mt-1">{counts.classrooms}</div>
          </div>
          <div className="p-3 rounded-xl bg-navy-950/70 border border-slate-800">
            <div className="text-[11px] font-mono text-slate-400">Labs</div>
            <div className="text-xl font-heading font-bold text-emerald-400 mt-1">{counts.labs}</div>
          </div>
          <div className="p-3 rounded-xl bg-navy-950/70 border border-slate-800">
            <div className="text-[11px] font-mono text-slate-400">HOD / Staff</div>
            <div className="text-xl font-heading font-bold text-amber-400 mt-1">{counts.offices}</div>
          </div>
          <div className="p-3 rounded-xl bg-navy-950/70 border border-slate-800">
            <div className="text-[11px] font-mono text-slate-400">Washrooms</div>
            <div className="text-xl font-heading font-bold text-teal-400 mt-1">{counts.washrooms}</div>
          </div>
          <div className="p-3 rounded-xl bg-navy-950/70 border border-slate-800">
            <div className="text-[11px] font-mono text-slate-400">Vertical Transit</div>
            <div className="text-sm font-heading font-semibold text-slate-200 mt-1">
              {activeFloor === 6 ? 'Core Lift' : 'Lift + 3 Stairwells'}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-navy-950/70 border border-slate-800">
            <div className="text-[11px] font-mono text-slate-400">Step-Free</div>
            <div className="text-sm font-heading font-semibold text-emerald-400 mt-1">Full Lift Access</div>
          </div>
        </div>

        {/* Room Directory Table for Floor */}
        <div>
          <h3 className="font-heading font-bold text-base text-slate-100 mb-3">
            Room Directory — Floor {activeFloor}
          </h3>

          <div className="border border-slate-800 rounded-xl overflow-hidden divide-y divide-slate-800/80">
            <div className="bg-navy-950/90 px-4 py-2.5 text-xs font-mono text-slate-400 grid grid-cols-12 gap-2">
              <span className="col-span-2">Room #</span>
              <span className="col-span-4">Designation / Name</span>
              <span className="col-span-2">Category</span>
              <span className="col-span-2">Survey Status</span>
              <span className="col-span-2 text-right">Action</span>
            </div>

            <div className="divide-y divide-slate-800/40 max-h-[500px] overflow-y-auto">
              {floorRooms.map((room) => (
                <div
                  key={room.id}
                  className="px-4 py-3 hover:bg-navy-800/50 transition-colors grid grid-cols-12 gap-2 items-center text-xs"
                >
                  <div className="col-span-2 font-mono font-bold text-cyan">
                    {room.number}
                  </div>
                  <div className="col-span-4 text-slate-200 font-medium">
                    <Link
                      to={`/rooms/${encodeURIComponent(room.number)}`}
                      className="hover:text-cyan hover:underline"
                    >
                      {room.name}
                    </Link>
                  </div>
                  <div className="col-span-2 font-mono capitalize text-slate-400">
                    {room.type}
                  </div>
                  <div className="col-span-2">
                    {room.verified ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
                        <CheckCircle2 className="w-3 h-3" />
                        Verified
                      </span>
                    ) : (
                      <span 
                        className="inline-flex items-center gap-1 text-[10px] font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/30"
                        title={room.confirmReason || 'Survey pending'}
                      >
                        <AlertTriangle className="w-3 h-3" />
                        [CONFIRM]
                      </span>
                    )}
                  </div>
                  <div className="col-span-2 flex items-center justify-end gap-2">
                    <button
                      onClick={() => handleNavigateRoom(room.id, room.number)}
                      className="p-1.5 rounded-lg bg-cyan text-navy-950 font-medium hover:bg-cyan-300 transition-colors"
                      title="Navigate to room"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                    </button>
                    <Link
                      to={`/rooms/${encodeURIComponent(room.number)}`}
                      className="p-1.5 rounded-lg bg-navy-800 text-slate-300 hover:text-cyan border border-slate-700 hover:border-cyan/40"
                      title="Inspect room details"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
