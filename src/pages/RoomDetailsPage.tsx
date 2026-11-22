import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  Navigation, 
  MapPin, 
  Box, 
  CheckCircle2, 
  AlertTriangle, 
  Layers, 
  ArrowLeft,
  Building2,
  Users,
  Compass,
  CornerDownRight
} from 'lucide-react';
import { getRoomByNumber, getRoomsByFloor } from '../data/building';
import { useNavStore } from '../store/useNavStore';

export const RoomDetailsPage: React.FC = () => {
  const { number } = useParams<{ number: string }>();
  const navigate = useNavigate();
  const {
    setSelectedFloor,
    setSelectedRoomId,
    setDestinationRoomId,
    setStartNodeId,
    setIsolateFloor,
  } = useNavStore();

  const roomNumber = number ? decodeURIComponent(number) : '';
  const room = getRoomByNumber(roomNumber);

  if (!room) {
    return (
      <div className="min-h-screen bg-navy-900 text-slate-100 flex flex-col items-center justify-center p-6 text-center">
        <AlertTriangle className="w-12 h-12 text-amber-400 mb-4" />
        <h1 className="text-2xl font-heading font-bold text-slate-100 mb-2">
          Room Not Found
        </h1>
        <p className="text-sm text-slate-400 max-w-md mb-6 font-mono">
          Could not find room "{roomNumber}" in our architectural building model.
        </p>
        <Link
          to="/search"
          className="px-4 py-2 rounded-xl bg-cyan text-navy-950 font-bold text-sm"
        >
          Search All Rooms
        </Link>
      </div>
    );
  }

  const floorNeighbors = getRoomsByFloor(room.floor)
    .filter((r) => r.id !== room.id)
    .slice(0, 4);

  const handleNavigateHere = () => {
    setSelectedFloor(room.floor);
    setSelectedRoomId(room.id);
    setDestinationRoomId(room.id, room.number);
    navigate('/navigate');
  };

  const handleSetStart = () => {
    setSelectedFloor(room.floor);
    setStartNodeId(room.doorNodeId, room.number);
    navigate('/navigate');
  };

  const handleView3D = () => {
    setSelectedFloor(room.floor);
    setSelectedRoomId(room.id);
    setIsolateFloor(true);
    navigate('/explorer');
  };

  return (
    <div className="min-h-screen bg-navy-900 text-slate-100 p-4 lg:p-8 max-w-5xl mx-auto space-y-6">
      {/* Back button */}
      <div>
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs font-mono text-cyan hover:underline mb-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to directory</span>
        </button>
      </div>

      {/* Main Room Hero Card */}
      <div className="blueprint-card rounded-2xl p-6 sm:p-8 border border-cyan/40 shadow-2xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="px-4 py-2 rounded-2xl bg-navy-950 border border-cyan/50 text-cyan font-mono font-extrabold text-2xl shadow-inner">
              {room.number}
            </div>
            <div>
              <div className="text-xs font-mono text-cyan flex items-center gap-2">
                <span>FLOOR {room.floor}</span>
                <span>•</span>
                <span className="capitalize">{room.type}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-heading font-extrabold text-slate-100 mt-1">
                {room.name}
              </h1>
              {room.department && (
                <div className="text-sm font-sans text-cyan/80 mt-1">
                  Department of {room.department}
                </div>
              )}
            </div>
          </div>

          {/* Verification Badge */}
          <div className="shrink-0">
            {room.verified ? (
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-mono font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                <span>Verified by Laser Survey</span>
              </div>
            ) : (
              <div 
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/30 text-xs font-mono font-semibold"
                title={room.confirmReason || 'Physical survey pending'}
              >
                <AlertTriangle className="w-4 h-4" />
                <span>[CONFIRM] Unverified Data</span>
              </div>
            )}
          </div>
        </div>

        {/* Unverified Reason Banner */}
        {!room.verified && (
          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 font-mono space-y-1">
            <div className="font-bold flex items-center gap-1.5 text-amber-300">
              <AlertTriangle className="w-4 h-4" />
              <span>Survey Verification Note:</span>
            </div>
            <p className="leading-relaxed">
              {room.confirmReason || 'This room is preserved in dataset according to college guidelines with verified:false. Pending on-site confirmation.'}
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-cyan/15">
          <button
            onClick={handleNavigateHere}
            className="py-3 px-4 rounded-xl bg-cyan text-navy-950 font-bold text-sm flex items-center justify-center gap-2 hover:bg-cyan-300 transition-all shadow-lg shadow-cyan/25"
          >
            <Navigation className="w-4 h-4" />
            <span>Navigate to this Room</span>
          </button>

          <button
            onClick={handleSetStart}
            className="py-3 px-4 rounded-xl bg-navy-800 hover:bg-navy-700 text-slate-100 border border-slate-700 hover:border-cyan/40 text-sm font-medium flex items-center justify-center gap-2 transition-colors"
          >
            <MapPin className="w-4 h-4 text-emerald-400" />
            <span>Set as My Starting Point</span>
          </button>

          <button
            onClick={handleView3D}
            className="py-3 px-4 rounded-xl bg-navy-800 hover:bg-navy-700 text-cyan border border-cyan/30 text-sm font-medium flex items-center justify-center gap-2 transition-colors"
          >
            <Box className="w-4 h-4" />
            <span>Inspect in 3D Scene</span>
          </button>
        </div>

        {/* Architectural Specs Table */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-cyan/15 text-xs font-mono">
          <div className="p-3 rounded-xl bg-navy-950/70 border border-slate-800">
            <span className="text-slate-500">Dimensions</span>
            <div className="text-slate-200 font-bold mt-1">
              {room.bounds.width}m × {room.bounds.depth}m
            </div>
          </div>
          <div className="p-3 rounded-xl bg-navy-950/70 border border-slate-800">
            <span className="text-slate-500">Grid Coordinates</span>
            <div className="text-slate-200 font-bold mt-1">
              ({room.bounds.x}, {room.bounds.y})
            </div>
          </div>
          <div className="p-3 rounded-xl bg-navy-950/70 border border-slate-800">
            <span className="text-slate-500">Door Corridor Node</span>
            <div className="text-cyan font-bold mt-1 truncate" title={room.doorNodeId}>
              {room.doorNodeId}
            </div>
          </div>
          <div className="p-3 rounded-xl bg-navy-950/70 border border-slate-800">
            <span className="text-slate-500">Step-Free Access</span>
            <div className="text-emerald-400 font-bold mt-1">
              {room.accessible ? '100% Accessible' : 'Stairs Only'}
            </div>
          </div>
        </div>
      </div>

      {/* Neighboring Rooms on Same Floor */}
      <div className="blueprint-card rounded-2xl p-6 border border-cyan/20 space-y-4">
        <h3 className="font-heading font-bold text-base text-slate-100 flex items-center gap-2">
          <CornerDownRight className="w-4 h-4 text-cyan" />
          <span>Neighboring Rooms on Floor {room.floor}</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {floorNeighbors.map((nbr) => (
            <Link
              key={nbr.id}
              to={`/rooms/${encodeURIComponent(nbr.number)}`}
              className="p-3 rounded-xl bg-navy-950/60 hover:bg-cyan/10 border border-slate-800 hover:border-cyan/40 transition-all flex flex-col justify-between group"
            >
              <div>
                <span className="font-mono text-xs font-bold text-cyan group-hover:underline">
                  {nbr.number}
                </span>
                <div className="text-xs font-medium text-slate-200 mt-1 truncate">
                  {nbr.name}
                </div>
              </div>
              <span className="text-[10px] font-mono text-slate-500 capitalize mt-2">
                {nbr.type}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};
