import React, { useMemo } from 'react';
import { useNavStore } from '../../store/useNavStore';
import { getRoomsByFloor, nodes } from '../../data/building';
import { Room } from '../../data/types';

interface SvgBlueprintFallbackProps {
  className?: string;
}

const TYPE_COLORS: Record<string, string> = {
  hod: '#F59E0B',        // amber
  staff: '#8B5CF6',      // violet
  lab: '#10B981',        // green
  washroom: '#14B8A6',   // teal
  seminar: '#EC4899',    // pink
  classroom: '#38BDF8',  // light cyan/blue
  stairs: '#6366F1',     // indigo
  lift: '#F43F5E',       // rose
  exit: '#22C55E',       // bright green
  facility: '#A855F7',   // purple
};

export const SvgBlueprintFallback: React.FC<SvgBlueprintFallbackProps> = ({ className = '' }) => {
  const {
    selectedFloor,
    hoveredRoomId,
    setHoveredRoomId,
    selectedRoomId,
    setSelectedRoomId,
    destinationRoomId,
    startNodeId,
    route,
  } = useNavStore();

  const floorRooms = useMemo(() => {
    return getRoomsByFloor(selectedFloor);
  }, [selectedFloor]);

  // Coordinate mapping: SVG viewBox from X: -42 to 42, Y: -28 to 30
  // viewBox: minX minY width height -> -42, -30, 84, 60
  // Note: in 2D blueprint, SVG Y is positive downwards, but our coordinates have north at +Y.
  // We can flip Y: svgY = -roomY
  const mapX = (x: number) => x;
  const mapY = (y: number) => -y;

  // Active route points on this floor
  const routePointsOnFloor = useMemo(() => {
    if (!route) return null;
    const floorNodes = route.nodes.filter((n) => n.floor === selectedFloor);
    if (floorNodes.length < 2) return null;

    return floorNodes
      .map((n, i) => `${i === 0 ? 'M' : 'L'} ${mapX(n.x)} ${mapY(n.y)}`)
      .join(' ');
  }, [route, selectedFloor]);

  return (
    <div className={`relative w-full h-full flex flex-col items-center justify-center bg-navy-900 overflow-hidden select-none ${className}`}>
      {/* Background blueprint grid */}
      <div className="absolute inset-0 bg-blueprint-grid opacity-50 pointer-events-none" />

      {/* Blueprint Header Watermark */}
      <div className="absolute top-4 left-6 z-10 pointer-events-none">
        <div className="text-[10px] font-mono text-cyan/60 tracking-widest uppercase">
          ENGINEERING SCHEMATIC • FLOOR {selectedFloor}
        </div>
        <div className="text-xs font-heading font-semibold text-slate-200">
          2D Vector Blueprint Engine
        </div>
      </div>

      <svg
        viewBox="-44 -30 88 62"
        className="w-full h-full max-h-[85vh] p-4"
        style={{ filter: 'drop-shadow(0 0 16px rgba(34, 211, 238, 0.15))' }}
      >
        <defs>
          {/* Blueprint Hatching Pattern */}
          <pattern id="hatch" width="4" height="4" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
            <line x1="0" y1="0" x2="0" y2="4" stroke="rgba(34, 211, 238, 0.1)" strokeWidth="0.6" />
          </pattern>

          {/* Glowing filters */}
          <filter id="glow-cyan" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="1" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* 1. Building Outer Slab */}
        <rect
          x="-38"
          y="-26"
          width="76"
          height="52"
          fill="#070E28"
          stroke="rgba(34, 211, 238, 0.3)"
          strokeWidth="0.5"
          rx="1"
        />

        {/* 2. U-shaped Corridor paths */}
        {/* North corridor */}
        <rect x="-28" y={mapY(18)} width="56" height="4" fill="#0B1536" stroke="rgba(34, 211, 238, 0.15)" strokeWidth="0.3" />
        {/* West corridor */}
        <rect x="-30" y={mapY(16)} width="4" height="38" fill="#0B1536" stroke="rgba(34, 211, 238, 0.15)" strokeWidth="0.3" />
        {/* East corridor */}
        <rect x="26" y={mapY(16)} width="4" height="38" fill="#0B1536" stroke="rgba(34, 211, 238, 0.15)" strokeWidth="0.3" />

        {/* Central Core Outline */}
        <rect
          x="-8"
          y={mapY(24)}
          width="16"
          height="14"
          fill="#0B173D"
          stroke="#6366F1"
          strokeWidth="0.5"
          strokeDasharray="1,1"
        />
        <text x="0" y={mapY(11)} fill="#818CF8" fontSize="2" fontFamily="JetBrains Mono" textAnchor="middle">
          CENTRAL CORE
        </text>

        {/* Lift indicator in core */}
        <rect
          x="-2"
          y={mapY(15.5)}
          width="4"
          height="3"
          fill="#F43F5E"
          fillOpacity="0.25"
          stroke="#F43F5E"
          strokeWidth="0.5"
        />
        <text x="0" y={mapY(13.5)} fill="#FDA4AF" fontSize="1.8" fontFamily="JetBrains Mono" textAnchor="middle">
          LIFT
        </text>

        {/* Core stairs (Floors 0-5) */}
        {selectedFloor <= 5 && (
          <g>
            <rect
              x="-2.5"
              y={mapY(22)}
              width="5"
              height="4"
              fill="#6366F1"
              fillOpacity="0.25"
              stroke="#6366F1"
              strokeWidth="0.5"
            />
            <text x="0" y={mapY(19.5)} fill="#A5B4FC" fontSize="1.6" fontFamily="JetBrains Mono" textAnchor="middle">
              STAIRS
            </text>
          </g>
        )}

        {/* Corner stairs (Floors 0-5) */}
        {selectedFloor <= 5 && (
          <>
            <rect
              x="-30"
              y={mapY(-20)}
              width="4"
              height="4"
              fill="#6366F1"
              fillOpacity="0.25"
              stroke="#6366F1"
              strokeWidth="0.4"
            />
            <text x="-28" y={mapY(-22.5)} fill="#A5B4FC" fontSize="1.3" fontFamily="JetBrains Mono" textAnchor="middle">
              STAIRS
            </text>

            <rect
              x="26"
              y={mapY(-20)}
              width="4"
              height="4"
              fill="#6366F1"
              fillOpacity="0.25"
              stroke="#6366F1"
              strokeWidth="0.4"
            />
            <text x="28" y={mapY(-22.5)} fill="#A5B4FC" fontSize="1.3" fontFamily="JetBrains Mono" textAnchor="middle">
              STAIRS
            </text>
          </>
        )}

        {/* 3. Rooms */}
        {floorRooms.map((room) => {
          const rx = mapX(room.bounds.x) - room.bounds.width / 2;
          const ry = mapY(room.bounds.y) - room.bounds.depth / 2;
          const rw = room.bounds.width;
          const rh = room.bounds.depth;
          const color = TYPE_COLORS[room.type] || '#38BDF8';

          const isHovered = hoveredRoomId === room.id;
          const isSelected = selectedRoomId === room.id;
          const isDest = destinationRoomId === room.id;

          return (
            <g
              key={room.id}
              className="cursor-pointer transition-all duration-150"
              onMouseEnter={() => setHoveredRoomId(room.id)}
              onMouseLeave={() => hoveredRoomId === room.id && setHoveredRoomId(null)}
              onClick={() => setSelectedRoomId(room.id)}
            >
              {/* Room polygon */}
              <rect
                x={rx}
                y={ry}
                width={rw}
                height={rh}
                fill={isDest ? '#22D3EE' : isSelected ? '#38BDF8' : isHovered ? color : '#0A122E'}
                fillOpacity={isDest ? 0.6 : isSelected ? 0.45 : isHovered ? 0.35 : 0.2}
                stroke={isDest ? '#22D3EE' : isHovered ? '#67E8F9' : color}
                strokeWidth={isDest || isSelected || isHovered ? '0.6' : '0.3'}
                rx="0.4"
              />

              {/* Room number */}
              <text
                x={rx + rw / 2}
                y={ry + rh / 2 + 0.6}
                fill={isDest ? '#FFFFFF' : isHovered ? '#22D3EE' : '#E2E8F0'}
                fontSize={Math.min(2.0, rw / (room.number.length * 0.9))}
                fontFamily="JetBrains Mono"
                fontWeight={isDest || isSelected ? 'bold' : 'normal'}
                textAnchor="middle"
                pointerEvents="none"
              >
                {room.number}
              </text>
            </g>
          );
        })}

        {/* 4. Active Route SVG Path */}
        {routePointsOnFloor && (
          <path
            d={routePointsOnFloor}
            fill="none"
            stroke="#22D3EE"
            strokeWidth="0.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="2, 1"
            filter="url(#glow-cyan)"
            className="animate-pulse"
          />
        )}
      </svg>
    </div>
  );
};
