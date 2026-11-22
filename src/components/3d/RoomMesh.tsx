import React, { useMemo } from 'react';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import { Room } from '../../data/types';
import { useNavStore } from '../../store/useNavStore';

interface RoomMeshProps {
  room: Room;
  floorY: number;
  isFloorActive: boolean;
  opacity: number;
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

export const RoomMesh: React.FC<RoomMeshProps> = ({
  room,
  floorY,
  isFloorActive,
  opacity,
}) => {
  const {
    hoveredRoomId,
    setHoveredRoomId,
    selectedRoomId,
    setSelectedRoomId,
    destinationRoomId,
  } = useNavStore();

  const isHovered = hoveredRoomId === room.id;
  const isSelected = selectedRoomId === room.id;
  const isDestination = destinationRoomId === room.id;

  const baseColor = useMemo(() => {
    return TYPE_COLORS[room.type] || '#38BDF8';
  }, [room.type]);

  const wallHeight = 2.4;
  const posX = room.bounds.x;
  const posZ = room.bounds.y; // 2D y corresponds to 3D z
  const width = room.bounds.width;
  const depth = room.bounds.depth;

  // Active / highlight state
  const emissiveColor = useMemo(() => {
    if (isDestination) return new THREE.Color('#22D3EE');
    if (isSelected) return new THREE.Color('#38BDF8');
    if (isHovered) return new THREE.Color(baseColor);
    return new THREE.Color('#000000');
  }, [isDestination, isSelected, isHovered, baseColor]);

  const emissiveIntensity = isDestination ? 0.8 : isSelected ? 0.6 : isHovered ? 0.4 : 0.05;

  return (
    <group
      position={[posX, floorY, posZ]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHoveredRoomId(room.id);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        if (hoveredRoomId === room.id) setHoveredRoomId(null);
      }}
      onClick={(e) => {
        e.stopPropagation();
        setSelectedRoomId(room.id);
      }}
    >
      {/* Room Floor Plate */}
      <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial
          color={baseColor}
          transparent
          opacity={opacity * (isHovered || isSelected || isDestination ? 0.45 : 0.15)}
          roughness={0.4}
          metalness={0.2}
          emissive={emissiveColor}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>

      {/* Blueprint Outline Box (Walls) */}
      <mesh position={[0, wallHeight / 2, 0]}>
        <boxGeometry args={[width, wallHeight, depth]} />
        <meshStandardMaterial
          color={baseColor}
          transparent
          opacity={opacity * (isHovered || isSelected || isDestination ? 0.25 : 0.08)}
          roughness={0.3}
          metalness={0.1}
          emissive={emissiveColor}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>

      {/* Wireframe Outline for sketch-to-hologram aesthetic */}
      <lineSegments position={[0, wallHeight / 2, 0]}>
        <edgesGeometry args={[new THREE.BoxGeometry(width, wallHeight, depth)]} />
        <lineBasicMaterial
          color={isDestination ? '#22D3EE' : isHovered ? '#67E8F9' : baseColor}
          transparent
          opacity={opacity * (isHovered || isSelected || isDestination ? 0.9 : 0.4)}
          linewidth={1}
        />
      </lineSegments>

      {/* Interior Blueprint Elements (Desks / furniture benches) */}
      {width > 3 && depth > 3 && opacity > 0.4 && (
        <group position={[0, 0.4, 0]}>
          {/* Simple instanced style desks inside classrooms & labs */}
          <mesh position={[-width * 0.25, 0, 0]}>
            <boxGeometry args={[width * 0.35, 0.35, depth * 0.2]} />
            <meshStandardMaterial
              color="#1E293B"
              transparent
              opacity={opacity * 0.3}
            />
          </mesh>
          <mesh position={[width * 0.25, 0, 0]}>
            <boxGeometry args={[width * 0.35, 0.35, depth * 0.2]} />
            <meshStandardMaterial
              color="#1E293B"
              transparent
              opacity={opacity * 0.3}
            />
          </mesh>
        </group>
      )}

      {/* Room Label in JetBrains Mono */}
      {(isHovered || isSelected || isDestination || isFloorActive) && (
        <Html
          position={[0, wallHeight + 0.3, 0]}
          center
          distanceFactor={45}
          className="pointer-events-none select-none transition-transform duration-200"
        >
          <div
            className={`px-1.5 py-0.5 rounded text-[10px] font-mono whitespace-nowrap border flex items-center gap-1 shadow-lg backdrop-blur-md ${
              isDestination
                ? 'bg-cyan text-navy-950 font-bold border-white animate-pulse'
                : isSelected
                ? 'bg-cyan-500/90 text-navy-950 font-bold border-cyan'
                : isHovered
                ? 'bg-navy-900/95 text-cyan border-cyan scale-110'
                : 'bg-navy-950/80 text-slate-300 border-slate-700/60'
            }`}
          >
            <span>{room.number}</span>
            {(!room.verified) && (
              <span className="text-[9px] text-amber-400 font-bold" title="Unverified Room">?</span>
            )}
          </div>
        </Html>
      )}
    </group>
  );
};
