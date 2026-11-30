import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useCampusStore } from '../../store/useCampusStore';

export const CampusStreetFurniture: React.FC = () => {
  const { isDayMode } = useCampusStore();

  // Lamp post positions
  const lampPositions = useMemo(() => {
    const list: [number, number, number][] = [];
    // Avenue lamps
    for (let z = -110; z <= -30; z += 20) {
      list.push([-8.5, 0, z]);
      list.push([8.5, 0, z]);
    }
    // Plaza perimeter lamps
    for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 4) {
      list.push([Math.cos(angle) * 30, 0, 10 + Math.sin(angle) * 30]);
    }
    return list;
  }, []);

  // Bench positions around fountain plaza
  const benchPositions = useMemo(() => {
    const list: { pos: [number, number, number]; rot: number }[] = [];
    for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 4) {
      const x = Math.cos(angle) * 16;
      const z = 10 + Math.sin(angle) * 16;
      list.push({ pos: [x, 0, z], rot: -angle + Math.PI / 2 });
    }
    return list;
  }, []);

  return (
    <group>
      {/* 1. North Gate Archway Structure at (0, 0, -125) */}
      <group position={[0, 0, -125]}>
        {/* Left Pillar */}
        <mesh position={[-7.5, 3.5, 0]} castShadow>
          <boxGeometry args={[2.5, 7, 2.5]} />
          <meshStandardMaterial color="#1E293B" roughness={0.5} />
        </mesh>
        {/* Right Pillar */}
        <mesh position={[7.5, 3.5, 0]} castShadow>
          <boxGeometry args={[2.5, 7, 2.5]} />
          <meshStandardMaterial color="#1E293B" roughness={0.5} />
        </mesh>
        {/* Header Beam */}
        <mesh position={[0, 7.5, 0]} castShadow>
          <boxGeometry args={[22, 1.6, 2.8]} />
          <meshStandardMaterial color="#0F172A" roughness={0.4} />
        </mesh>
        {/* Gate Archway Signage Plate */}
        <mesh position={[0, 7.5, 1.45]}>
          <planeGeometry args={[18, 1.0]} />
          <meshStandardMaterial color="#0284C7" roughness={0.3} metalness={0.7} />
        </mesh>
        {/* Signage Label */}
        <group position={[0, 7.5, 1.5]}>
          {/* Subtle 3D text or billboard badge */}
          <mesh position={[0, 0, 0.05]}>
            <planeGeometry args={[17.6, 0.8]} />
            <meshBasicMaterial color="#0C4A6E" />
          </mesh>
        </group>
        {/* Security Guard Booth */}
        <mesh position={[12, 2.0, 0]} castShadow>
          <boxGeometry args={[3.2, 4.0, 3.2]} />
          <meshStandardMaterial color="#1E293B" roughness={0.3} />
        </mesh>
      </group>

      {/* 2. Street Lamps */}
      {lampPositions.map((pos, idx) => (
        <group key={idx} position={pos}>
          {/* Post Pole */}
          <mesh position={[0, 2.5, 0]} castShadow>
            <cylinderGeometry args={[0.08, 0.12, 5.0, 8]} />
            <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.3} />
          </mesh>
          {/* Lantern Head */}
          <mesh position={[0, 5.0, 0]}>
            <sphereGeometry args={[0.25, 12, 12]} />
            <meshStandardMaterial
              color={!isDayMode ? '#FEF08A' : '#E2E8F0'}
              emissive={!isDayMode ? '#FACC15' : '#000000'}
              emissiveIntensity={!isDayMode ? 1.5 : 0}
            />
          </mesh>
          {/* Night Lamp Light (spread across key lamps) */}
          {!isDayMode && idx % 2 === 0 && (
            <pointLight
              position={[0, 4.8, 0]}
              intensity={1.2}
              distance={18}
              color="#FEF08A"
            />
          )}
        </group>
      ))}

      {/* 3. Park Benches around plaza */}
      {benchPositions.map(({ pos, rot }, idx) => (
        <group key={idx} position={pos} rotation={[0, rot, 0]}>
          {/* Bench seat */}
          <mesh position={[0, 0.45, 0]} castShadow>
            <boxGeometry args={[2.2, 0.1, 0.6]} />
            <meshStandardMaterial color="#78350F" roughness={0.6} />
          </mesh>
          {/* Bench backrest */}
          <mesh position={[0, 0.85, -0.25]} castShadow>
            <boxGeometry args={[2.2, 0.5, 0.08]} />
            <meshStandardMaterial color="#78350F" roughness={0.6} />
          </mesh>
          {/* Legs */}
          <mesh position={[-0.9, 0.22, 0]}>
            <boxGeometry args={[0.1, 0.45, 0.5]} />
            <meshStandardMaterial color="#1E293B" metalness={0.7} />
          </mesh>
          <mesh position={[0.9, 0.22, 0]}>
            <boxGeometry args={[0.1, 0.45, 0.5]} />
            <meshStandardMaterial color="#1E293B" metalness={0.7} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
