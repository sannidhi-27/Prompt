import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Layers,
  MapPin,
  Navigation,
  Compass,
  ArrowRight,
  Sparkles,
  Building2,
  CheckCircle2,
} from 'lucide-react';
import { useCampusStore } from '../../store/useCampusStore';
import { useNavStore } from '../../store/useNavStore';
import { campusDataService } from '../../services/campusDataService';
import { useNavigate } from 'react-router-dom';

export const BuildingFocusCard: React.FC = () => {
  const navigate = useNavigate();
  const focusedBuildingId = useCampusStore((state) => state.focusedBuildingId);
  const setFocusedBuildingId = useCampusStore((state) => state.setFocusedBuildingId);
  const enterBuilding = useCampusStore((state) => state.enterBuilding);

  const setDestinationRoomId = useNavStore((state) => state.setDestinationRoomId);
  const setStartNodeId = useNavStore((state) => state.setStartNodeId);

  if (!focusedBuildingId) return null;

  const building = campusDataService.getBuildingById(focusedBuildingId);
  if (!building) return null;

  const handleEnter3D = () => {
    enterBuilding(building.id);
    navigate('/indoor');
  };

  const handleNavigateHere = () => {
    // Set destination to entrance node
    const entranceNodeId = `node_${building.id.replace(/-/g, '_')}_entry`;
    setStartNodeId('node_north_gate', 'North Main Gate');
    setDestinationRoomId(entranceNodeId, `${building.name} Entrance`);
    navigate('/navigate');
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 30, scale: 0.95 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="fixed bottom-6 left-6 right-6 md:left-auto md:right-8 md:bottom-8 md:w-96 z-40"
      >
        <div className="bg-[#050B1F]/90 backdrop-blur-xl border border-cyan-500/30 shadow-[0_12px_40px_rgba(0,0,0,0.6)] rounded-2xl p-5 text-white relative overflow-hidden">
          {/* Cyan corner accent line */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 via-teal-400 to-amber-500" />

          {/* Close button */}
          <button
            onClick={() => setFocusedBuildingId(null)}
            className="absolute top-3 right-3 p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
            aria-label="Close building preview"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-start gap-3.5 mb-3">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center shrink-0 text-cyan-400">
              <Building2 className="w-6 h-6" />
            </div>
            <div className="pr-6">
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  {building.code}
                </span>
                <span className="text-xs text-gray-400 capitalize">{building.category}</span>
              </div>
              <h3 className="text-lg font-bold font-heading text-white leading-tight">
                {building.name}
              </h3>
            </div>
          </div>

          <p className="text-xs text-gray-300 line-clamp-2 mb-4 leading-relaxed">
            {building.description}
          </p>

          {/* Meta details */}
          <div className="grid grid-cols-2 gap-2 mb-4 text-xs font-mono">
            <div className="bg-white/5 border border-white/5 rounded-lg p-2 flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              <span>
                <strong className="text-white">{building.floorsCount}</strong> Floors
              </span>
            </div>
            <div className="bg-white/5 border border-white/5 rounded-lg p-2 flex items-center gap-2">
              <Compass className="w-4 h-4 text-amber-400" />
              <span className="truncate">Grid {Math.round(building.position.x)},{Math.round(building.position.z)}</span>
            </div>
          </div>

          {/* Facilities pills */}
          {building.amenities && building.amenities.length > 0 && (
            <div className="mb-4">
              <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block mb-1.5">
                Key Facilities
              </span>
              <div className="flex flex-wrap gap-1.5">
                {building.amenities.slice(0, 4).map((f: string) => (
                  <span
                    key={f}
                    className="text-[11px] px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-gray-200"
                  >
                    {f}
                  </span>
                ))}
                {building.amenities.length > 4 && (
                  <span className="text-[11px] px-1.5 py-0.5 text-gray-400">
                    +{building.amenities.length - 4} more
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex gap-2">
            {building.id === 'main-academic-block' ? (
              <button
                onClick={handleEnter3D}
                className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/20 transition-all active:scale-[0.98]"
              >
                <Sparkles className="w-4 h-4" />
                <span>Enter 3D Building</span>
              </button>
            ) : (
              <button
                onClick={() => navigate('/floors')}
                className="flex-1 py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-all"
              >
                <Layers className="w-4 h-4 text-cyan-400" />
                <span>View Directory</span>
              </button>
            )}

            <button
              onClick={handleNavigateHere}
              className="py-2.5 px-3 rounded-xl bg-cyan-950/70 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 font-semibold text-xs flex items-center justify-center gap-1.5 transition-all"
              title="Navigate to building"
            >
              <Navigation className="w-3.5 h-3.5 text-cyan-400" />
              <span>Route</span>
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
