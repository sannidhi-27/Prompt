import React, { useState } from 'react';
import { Compass, Maximize2, Minimize2, MapPin } from 'lucide-react';
import { useCampusStore } from '../../store/useCampusStore';
import { campusDataService } from '../../services/campusDataService';

export const CampusMinimap: React.FC = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const focusedBuildingId = useCampusStore((state) => state.focusedBuildingId);
  const setFocusedBuildingId = useCampusStore((state) => state.setFocusedBuildingId);
  const buildings = campusDataService.getBuildings();

  // Map coordinates: X: -100 to 100 -> 0 to 100%, Z: -140 to 140 -> 0 to 100%
  const mapWidth = 160;
  const mapHeight = 190;

  const toMapCoords = (x: number, z: number) => {
    const normX = ((x + 95) / 190) * mapWidth;
    const normY = ((z + 145) / 290) * mapHeight;
    return { x: Math.max(8, Math.min(mapWidth - 8, normX)), y: Math.max(8, Math.min(mapHeight - 8, normY)) };
  };

  return (
    <div className="absolute top-20 right-4 z-30 select-none">
      <div className="bg-[#050B1F]/85 backdrop-blur-md border border-cyan-500/30 rounded-2xl p-3 shadow-xl text-white">
        {/* Header */}
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10 text-xs">
          <div className="flex items-center gap-1.5 font-mono text-cyan-300 font-semibold">
            <Compass className="w-3.5 h-3.5 text-cyan-400 animate-spin-slow" />
            <span>RADAR MINIMAP</span>
          </div>
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1 rounded hover:bg-white/10 text-gray-400 hover:text-white"
            title={isCollapsed ? 'Expand Minimap' : 'Collapse Minimap'}
          >
            {isCollapsed ? <Maximize2 className="w-3 h-3" /> : <Minimize2 className="w-3 h-3" />}
          </button>
        </div>

        {!isCollapsed && (
          <div className="relative">
            {/* SVG radar background */}
            <svg
              width={mapWidth}
              height={mapHeight}
              className="bg-slate-950/70 rounded-xl border border-cyan-500/20 overflow-hidden"
            >
              {/* Radar circular rings */}
              <circle cx={mapWidth / 2} cy={mapHeight / 2} r={35} fill="none" stroke="#22D3EE" strokeWidth="0.5" strokeDasharray="3 3" opacity={0.3} />
              <circle cx={mapWidth / 2} cy={mapHeight / 2} r={70} fill="none" stroke="#22D3EE" strokeWidth="0.5" strokeDasharray="3 3" opacity={0.2} />

              {/* Crosshairs */}
              <line x1={mapWidth / 2} y1={0} x2={mapWidth / 2} y2={mapHeight} stroke="#22D3EE" strokeWidth="0.5" opacity={0.2} />
              <line x1={0} y1={mapHeight / 2} x2={mapWidth} y2={mapHeight / 2} stroke="#22D3EE" strokeWidth="0.5" opacity={0.2} />

              {/* Central Plaza circle */}
              <circle cx={mapWidth / 2} cy={mapHeight * 0.52} r={14} fill="#0284c7" opacity={0.3} />

              {/* Buildings rendered as dots/boxes */}
              {buildings.map((b) => {
                const { x, y } = toMapCoords(b.position.x, b.position.z);
                const isSelected = focusedBuildingId === b.id;
                const isMain = b.id === 'main-academic-block';

                return (
                  <g
                    key={b.id}
                    className="cursor-pointer transition-transform hover:scale-125"
                    onClick={() => setFocusedBuildingId(b.id)}
                  >
                    <rect
                      x={x - (isMain ? 8 : 6)}
                      y={y - (isMain ? 8 : 6)}
                      width={isMain ? 16 : 12}
                      height={isMain ? 16 : 12}
                      rx={2}
                      fill={isSelected ? '#22D3EE' : isMain ? '#38BDF8' : '#64748B'}
                      stroke={isSelected ? '#FFFFFF' : '#0F172A'}
                      strokeWidth={1}
                      opacity={isSelected ? 1 : 0.85}
                    />
                    {isSelected && (
                      <circle
                        cx={x}
                        cy={y}
                        r={12}
                        fill="none"
                        stroke="#22D3EE"
                        strokeWidth={1.5}
                        className="animate-ping"
                      />
                    )}
                  </g>
                );
              })}
            </svg>

            {/* Compass badge */}
            <div className="absolute top-1.5 right-1.5 flex flex-col items-center justify-center bg-black/60 rounded px-1.5 py-0.5 text-[9px] font-mono text-cyan-300 font-bold border border-cyan-500/20 pointer-events-none">
              <span>N</span>
              <div className="w-0.5 h-1.5 bg-cyan-400 mt-0.5" />
            </div>

            {/* Legend footer */}
            <div className="flex items-center justify-between mt-2 text-[10px] text-gray-400 font-mono">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-sm bg-sky-400 inline-block" /> Academic
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-sm bg-cyan-400 inline-block" /> Selected
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
