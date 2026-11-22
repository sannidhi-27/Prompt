import React from 'react';
import { useNavStore } from '../../store/useNavStore';
import { floors } from '../../data/building';
import { 
  Layers, 
  Eye, 
  EyeOff, 
  Maximize2, 
  Compass, 
  MapPin, 
  Sliders,
  RotateCcw
} from 'lucide-react';

interface SceneControlsProps {
  onResetCamera?: () => void;
  onTopDownView?: () => void;
  is2DMode?: boolean;
  onToggle2DMode?: () => void;
}

export const SceneControls: React.FC<SceneControlsProps> = ({
  onResetCamera,
  onTopDownView,
  is2DMode = false,
  onToggle2DMode,
}) => {
  const {
    selectedFloor,
    setSelectedFloor,
    isolateFloor,
    setIsolateFloor,
    explode,
    setExplode,
    route,
  } = useNavStore();

  return (
    <div className="absolute top-4 right-4 z-20 flex flex-col gap-2 pointer-events-none">
      {/* Blueprint Control Panel */}
      <div className="blueprint-card rounded-xl p-3 shadow-2xl pointer-events-auto backdrop-blur-md flex flex-col gap-3 min-w-[220px]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-cyan/20 pb-2">
          <div className="flex items-center gap-1.5 text-xs font-mono text-cyan tracking-wider uppercase">
            <Sliders className="w-3.5 h-3.5 text-cyan animate-pulse" />
            <span>3D Visualizer</span>
          </div>
          {onToggle2DMode && (
            <button
              onClick={onToggle2DMode}
              className={`text-[10px] px-2 py-0.5 rounded font-mono border transition-all ${
                is2DMode
                  ? 'bg-cyan text-navy-900 border-cyan font-bold'
                  : 'bg-navy-800 text-slate-300 border-slate-700 hover:border-cyan/50'
              }`}
            >
              {is2DMode ? '2D BLUEPRINT' : '3D HOLOGRAM'}
            </button>
          )}
        </div>

        {/* Floor Selection Strip */}
        <div>
          <label className="text-[11px] font-mono text-slate-400 mb-1 flex items-center justify-between">
            <span>FLOOR LEVEL</span>
            <span className="text-cyan font-bold">F{selectedFloor}</span>
          </label>
          <div className="grid grid-cols-7 gap-1">
            {floors.map((f) => (
              <button
                key={f.floor}
                onClick={() => setSelectedFloor(f.floor)}
                className={`py-1 text-xs font-mono rounded transition-all ${
                  selectedFloor === f.floor
                    ? 'bg-cyan text-navy-900 font-bold shadow-lg shadow-cyan/30 scale-105'
                    : 'bg-navy-800/80 text-slate-300 hover:bg-slate-800 hover:text-cyan border border-slate-700/60'
                }`}
                title={f.name}
              >
                {f.shortName}
              </button>
            ))}
          </div>
        </div>

        {!is2DMode && (
          <>
            {/* Explode Slider */}
            <div>
              <div className="flex justify-between items-center text-[11px] font-mono text-slate-400 mb-1">
                <span className="flex items-center gap-1">
                  <Layers className="w-3 h-3 text-cyan/70" />
                  EXPLODE VIEW
                </span>
                <span className="text-cyan">{Math.round(explode * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={explode}
                onChange={(e) => setExplode(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-navy-950 rounded-lg appearance-none cursor-pointer accent-cyan"
              />
            </div>

            {/* Isolate Floor Toggle */}
            <div className="flex items-center justify-between pt-1 border-t border-cyan/10">
              <span className="text-[11px] font-mono text-slate-300 flex items-center gap-1.5">
                {isolateFloor ? (
                  <Eye className="w-3.5 h-3.5 text-cyan" />
                ) : (
                  <EyeOff className="w-3.5 h-3.5 text-slate-500" />
                )}
                Isolate Floor
              </span>
              <button
                onClick={() => setIsolateFloor(!isolateFloor)}
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                  isolateFloor ? 'bg-cyan' : 'bg-slate-700'
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-navy-900 transition-transform ${
                    isolateFloor ? 'translate-x-4.5' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* Quick Camera Presets */}
            <div className="flex gap-1.5 pt-1 border-t border-cyan/10">
              {onResetCamera && (
                <button
                  onClick={onResetCamera}
                  className="flex-1 flex items-center justify-center gap-1 text-[10px] font-mono py-1 rounded bg-navy-800 hover:bg-slate-800 text-slate-300 border border-slate-700 hover:border-cyan/40 transition-colors"
                  title="Reset 3D Perspective View"
                >
                  <RotateCcw className="w-3 h-3 text-cyan" />
                  Perspective
                </button>
              )}
              {onTopDownView && (
                <button
                  onClick={onTopDownView}
                  className="flex-1 flex items-center justify-center gap-1 text-[10px] font-mono py-1 rounded bg-navy-800 hover:bg-slate-800 text-slate-300 border border-slate-700 hover:border-cyan/40 transition-colors"
                  title="Plan / Top-Down View"
                >
                  <Compass className="w-3 h-3 text-cyan" />
                  Top-Down
                </button>
              )}
            </div>
          </>
        )}

        {/* Active Route Indicator */}
        {route && (
          <div className="mt-1 p-2 rounded bg-cyan/10 border border-cyan/30 text-[11px] font-mono flex items-center justify-between text-cyan">
            <span className="flex items-center gap-1">
              <MapPin className="w-3 h-3 animate-bounce" />
              Route Active
            </span>
            <span>{route.totalDistance}m ({Math.ceil(route.estimatedSeconds / 60)} min)</span>
          </div>
        )}
      </div>
    </div>
  );
};
