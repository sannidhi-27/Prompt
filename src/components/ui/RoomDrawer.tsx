import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  X, 
  Navigation, 
  MapPin, 
  ExternalLink, 
  AlertTriangle, 
  CheckCircle2, 
  Building2,
  Users
} from 'lucide-react';
import { useNavStore } from '../../store/useNavStore';
import { getRoomById } from '../../data/building';

export const RoomDrawer: React.FC = () => {
  const navigate = useNavigate();
  const {
    selectedRoomId,
    setSelectedRoomId,
    setDestinationRoomId,
    setStartNodeId,
    setSelectedFloor,
  } = useNavStore();

  if (!selectedRoomId) return null;

  const room = getRoomById(selectedRoomId);
  if (!room) return null;

  const handleRouteTo = () => {
    setSelectedFloor(room.floor);
    setDestinationRoomId(room.id, room.number);
    navigate('/navigate');
  };

  const handleSetStart = () => {
    setSelectedFloor(room.floor);
    setStartNodeId(room.doorNodeId, room.number);
    navigate('/navigate');
  };

  const handleOpenDetails = () => {
    navigate(`/rooms/${encodeURIComponent(room.number)}`);
  };

  return (
    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 w-full max-w-lg px-4 animate-in slide-in-from-bottom duration-200">
      <div className="blueprint-card rounded-2xl p-4 shadow-2xl border border-cyan/40 backdrop-blur-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="px-2.5 py-1.5 rounded-xl bg-navy-950 border border-cyan/40 text-cyan font-mono font-bold text-lg shadow-inner">
              {room.number}
            </div>
            <div>
              <h3 className="font-heading font-bold text-base text-slate-100 flex items-center gap-2">
                <span>{room.name}</span>
              </h3>
              <div className="flex items-center gap-2 text-xs font-mono text-slate-400 mt-1">
                <span>Floor {room.floor}</span>
                <span>•</span>
                <span className="capitalize">{room.type}</span>
                {room.department && (
                  <>
                    <span>•</span>
                    <span className="text-cyan">{room.department}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={() => setSelectedRoomId(null)}
            className="p-1 rounded-lg text-slate-400 hover:text-cyan hover:bg-navy-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Verification Status Banner */}
        <div className="mt-3 pt-3 border-t border-cyan/15 flex items-center justify-between text-xs">
          {room.verified ? (
            <div className="flex items-center gap-1.5 text-emerald-400 font-mono">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Architectural Data Verified</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-amber-400 font-mono" title={room.confirmReason || 'Needs physical verification'}>
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>[CONFIRM] Unverified: {room.confirmReason || 'Survey duplicate'}</span>
            </div>
          )}

          {room.occupant && (
            <div className="flex items-center gap-1 text-slate-300 font-mono text-[11px]">
              <Users className="w-3 h-3 text-cyan/70" />
              <span>{room.occupant}</span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-3 gap-2 mt-3 pt-2">
          <button
            onClick={handleRouteTo}
            className="col-span-1 py-2 px-3 rounded-xl bg-cyan text-navy-950 font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-cyan-300 transition-colors shadow-lg shadow-cyan/20"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Navigate</span>
          </button>

          <button
            onClick={handleSetStart}
            className="col-span-1 py-2 px-3 rounded-xl bg-navy-800 hover:bg-navy-700 text-slate-200 border border-slate-700 hover:border-cyan/40 font-medium text-xs flex items-center justify-center gap-1.5 transition-colors"
          >
            <MapPin className="w-3.5 h-3.5 text-emerald-400" />
            <span>Set Start</span>
          </button>

          <button
            onClick={handleOpenDetails}
            className="col-span-1 py-2 px-3 rounded-xl bg-navy-800 hover:bg-navy-700 text-slate-200 border border-slate-700 hover:border-cyan/40 font-medium text-xs flex items-center justify-center gap-1.5 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5 text-cyan" />
            <span>Details</span>
          </button>
        </div>
      </div>
    </div>
  );
};
