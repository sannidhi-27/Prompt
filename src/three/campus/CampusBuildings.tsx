import React, { useState } from 'react';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import { Building } from '../../data/types';
import { useCampusStore } from '../../store/useCampusStore';
import { campusDataService } from '../../services/campusDataService';

interface CampusBuildingsProps {
  onBuildingSelect?: (building: Building) => void;
}

export const CampusBuildings: React.FC<CampusBuildingsProps> = ({ onBuildingSelect }) => {
  const { isDayMode, focusedBuildingId, setFocusedBuildingId, enterBuilding } = useCampusStore();
  const [hoveredBuildingId, setHoveredBuildingId] = useState<string | null>(null);

  // Filter out ground/terrain features that are custom rendered in CampusTerrain
  const liveBuildings = campusDataService
    .getBuildings()
    .filter(
      (b) =>
        ![
          'sports-pavilion',
          'central-library',
          'admin-management-college',
          'north-gate',
        ].includes(b.id)
    );

  const handleSelect = (b: Building) => {
    if (onBuildingSelect) {
      onBuildingSelect(b);
    } else {
      setFocusedBuildingId(b.id);
    }
  };

  return (
    <group>
      {liveBuildings.map((b) => {
        const isHovered = hoveredBuildingId === b.id;
        const isFocused = focusedBuildingId === b.id;
        const w = b.dimensions.width;
        const h = b.dimensions.height;
        const d = b.dimensions.depth;

        const isMainBuilding = b.id === 'main-academic-block';
        const isAdmin = b.id === 'admin-building';
        const isMechanical = b.id === 'mechanical-building';
        const isCanteen = b.id === 'student-center-canteen';
        const isHostel = b.id === 'boys-hostel' || b.id === 'girls-hostel';

        // Architectural materials matching AMC isometric photo (cream/beige walls, terracotta/slate roof, glass windows)
        const wallColor = isFocused ? '#0284C7' : '#E7DFCF';
        const roofColor = '#D7C9B8';
        const windowColor = !isDayMode ? '#FEF08A' : '#5D9BB2';
        const windowOpacity = !isDayMode ? 0.9 : 0.75;

        return (
          <group
            key={b.id}
            position={[b.position.x, b.position.y, b.position.z]}
            rotation={[0, b.rotationY, 0]}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredBuildingId(b.id);
            }}
            onPointerOut={(e) => {
              e.stopPropagation();
              if (hoveredBuildingId === b.id) setHoveredBuildingId(null);
            }}
            onClick={(e) => {
              e.stopPropagation();
              handleSelect(b);
            }}
          >
            {/* 1. Main Structural Block */}
            <mesh castShadow receiveShadow>
              <boxGeometry args={[w, h, d]} />
              <meshStandardMaterial
                color={wallColor}
                roughness={0.8}
                metalness={0.05}
                emissive={isHovered ? new THREE.Color('#0284C7') : new THREE.Color('#000000')}
                emissiveIntensity={isHovered ? 0.25 : 0}
              />
            </mesh>

            {/* 2. Roof Overhang & Parapet Slab */}
            <mesh position={[0, h / 2 + 0.35, 0]} castShadow receiveShadow>
              <boxGeometry args={[w + 1.2, 0.7, d + 1.2]} />
              <meshStandardMaterial color={roofColor} roughness={0.7} />
            </mesh>

            {/* 3. Window Grid Pattern (front & rear facades) */}
            {Array.from({ length: Math.max(1, b.floorsCount <= 2 ? 2 : 3) }).map((_, fIdx) => {
              const floorHeight = h / (b.floorsCount <= 2 ? 2 : 3);
              const wy = -h / 2 + 1.2 + fIdx * floorHeight;
              const winWidth = 1.65;
              const winHeight = 1.45;
              const numCols = Math.floor(w / 4);

              return (
                <group key={`win-floor-${fIdx}`} position={[0, wy, 0]}>
                  {Array.from({ length: numCols }).map((_, cIdx) => {
                    const wx = -w / 2 + 2.5 + cIdx * 4;
                    return (
                      <group key={`win-col-${cIdx}`}>
                        {/* Front window */}
                        <mesh position={[wx, 0, d / 2 + 0.1]}>
                          <planeGeometry args={[winWidth, winHeight]} />
                          <meshStandardMaterial
                            color={windowColor}
                            roughness={0.15}
                            metalness={0.6}
                            transparent
                            opacity={windowOpacity}
                          />
                        </mesh>
                        {/* Rear window */}
                        <mesh position={[wx, 0, -d / 2 - 0.1]} rotation={[0, Math.PI, 0]}>
                          <planeGeometry args={[winWidth, winHeight]} />
                          <meshStandardMaterial
                            color={windowColor}
                            roughness={0.15}
                            metalness={0.6}
                            transparent
                            opacity={windowOpacity}
                          />
                        </mesh>
                      </group>
                    );
                  })}
                </group>
              );
            })}

            {/* Side Windows for depth */}
            {Array.from({ length: Math.max(1, b.floorsCount <= 2 ? 2 : 3) }).map((_, fIdx) => {
              const floorHeight = h / (b.floorsCount <= 2 ? 2 : 3);
              const wy = -h / 2 + 1.2 + fIdx * floorHeight;
              const numRows = Math.max(1, Math.floor(d / 4));

              return (
                <group key={`side-win-floor-${fIdx}`} position={[0, wy, 0]}>
                  {Array.from({ length: numRows }).map((_, rIdx) => {
                    const wz = -d / 2 + 2.5 + rIdx * 4;
                    return (
                      <group key={`side-win-${rIdx}`}>
                        {/* Right side window */}
                        <mesh position={[w / 2 + 0.1, 0, wz]} rotation={[0, Math.PI / 2, 0]}>
                          <planeGeometry args={[1.65, 1.45]} />
                          <meshStandardMaterial
                            color={windowColor}
                            roughness={0.15}
                            metalness={0.6}
                            transparent
                            opacity={windowOpacity}
                          />
                        </mesh>
                        {/* Left side window */}
                        <mesh position={[-w / 2 - 0.1, 0, wz]} rotation={[0, -Math.PI / 2, 0]}>
                          <planeGeometry args={[1.65, 1.45]} />
                          <meshStandardMaterial
                            color={windowColor}
                            roughness={0.15}
                            metalness={0.6}
                            transparent
                            opacity={windowOpacity}
                          />
                        </mesh>
                      </group>
                    );
                  })}
                </group>
              );
            })}

            {/* 4. MAIN BUILDING SPECIFIC FEATURES: GRAND ENTRANCE PORTICO & DOME */}
            {isMainBuilding && (
              <group>
                {/* Central Portico / Entrance Facade projecting towards South (cricket ground) */}
                <mesh position={[0, 0, d / 2 + 2]} castShadow receiveShadow>
                  <boxGeometry args={[18, h + 1.5, 4]} />
                  <meshStandardMaterial color="#FFFFFF" roughness={0.4} />
                </mesh>

                {/* Triangular Classical Pediment Above Portico */}
                <mesh position={[0, h / 2 + 2.0, d / 2 + 2]} rotation={[0, 0, 0]} castShadow>
                  <coneGeometry args={[9.5, 2.8, 4]} />
                  <meshStandardMaterial color="#D7C9B8" roughness={0.5} />
                </mesh>

                {/* Classical White Columns in Front of Entrance */}
                {[-6.5, -2.2, 2.2, 6.5].map((colX, idx) => (
                  <mesh key={idx} position={[colX, -h / 2 + 3.0, d / 2 + 4.2]} castShadow>
                    <cylinderGeometry args={[0.35, 0.42, 6.0, 16]} />
                    <meshStandardMaterial color="#FFFFFF" roughness={0.3} />
                  </mesh>
                ))}

                {/* Entrance Canopy Roof Slab */}
                <mesh position={[0, -h / 2 + 6.2, d / 2 + 4.2]} castShadow>
                  <boxGeometry args={[16, 0.5, 4.5]} />
                  <meshStandardMaterial color="#D7C9B8" roughness={0.6} />
                </mesh>

                {/* Entrance Steps Podium */}
                <mesh position={[0, -h / 2 + 0.3, d / 2 + 4.5]} receiveShadow>
                  <boxGeometry args={[18, 0.6, 5]} />
                  <meshStandardMaterial color="#94A3B8" roughness={0.8} />
                </mesh>

                {/* Signature Central Dome Base Drum */}
                <mesh position={[0, h / 2 + 2.2, 0]} castShadow receiveShadow>
                  <cylinderGeometry args={[5.2, 5.5, 2.8, 32]} />
                  <meshStandardMaterial color="#FFFFFF" roughness={0.3} />
                </mesh>

                {/* Signature Metallic Central Dome */}
                <mesh position={[0, h / 2 + 3.8, 0]} castShadow>
                  <sphereGeometry args={[5.4, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
                  <meshStandardMaterial color="#DDE5ED" roughness={0.25} metalness={0.7} />
                </mesh>

                {/* Dome Spire / Finial */}
                <mesh position={[0, h / 2 + 9.5, 0]} castShadow>
                  <cylinderGeometry args={[0.12, 0.35, 2.5, 16]} />
                  <meshStandardMaterial color="#F59E0B" roughness={0.2} metalness={0.9} />
                </mesh>
                <mesh position={[0, h / 2 + 10.9, 0]} castShadow>
                  <sphereGeometry args={[0.4, 16, 16]} />
                  <meshStandardMaterial color="#F59E0B" roughness={0.2} metalness={0.9} />
                </mesh>
              </group>
            )}

            {/* 5. ADMIN BLOCK SPECIFIC FEATURES: PORTICO FACING SOUTH */}
            {isAdmin && (
              <group>
                {/* Central Classical Entrance Portico */}
                <mesh position={[0, -h / 2 + 2.8, d / 2 + 2.2]} castShadow receiveShadow>
                  <boxGeometry args={[14, 0.5, 4.5]} />
                  <meshStandardMaterial color="#D7C9B8" roughness={0.5} />
                </mesh>

                {/* Triangular Pediment */}
                <mesh position={[0, -h / 2 + 4.2, d / 2 + 2.2]} rotation={[0, 0, 0]} castShadow>
                  <coneGeometry args={[7.2, 2.2, 4]} />
                  <meshStandardMaterial color="#D7C9B8" roughness={0.5} />
                </mesh>

                {/* Portico Columns */}
                {[-5.2, -1.8, 1.8, 5.2].map((colX, idx) => (
                  <mesh key={idx} position={[colX, -h / 2 + 1.4, d / 2 + 4.2]} castShadow>
                    <cylinderGeometry args={[0.3, 0.36, 2.8, 16]} />
                    <meshStandardMaterial color="#FFFFFF" roughness={0.3} />
                  </mesh>
                ))}

                {/* Steps Podium */}
                <mesh position={[0, -h / 2 + 0.25, d / 2 + 4.2]} receiveShadow>
                  <boxGeometry args={[15, 0.5, 4.8]} />
                  <meshStandardMaterial color="#94A3B8" roughness={0.8} />
                </mesh>
              </group>
            )}

            {/* 6. HOSTELS ROOFTOP WATER TANK */}
            {isHostel && (
              <mesh position={[w * 0.2, h / 2 + 1.2, 0]} castShadow>
                <boxGeometry args={[4.5, 2.2, 4.5]} />
                <meshStandardMaterial color="#64748B" roughness={0.6} />
              </mesh>
            )}

            {/* 7. CANTEEN ENTRANCE DOORS & STEPS */}
            {isCanteen && (
              <group position={[0, -h / 2 + 0.2, d / 2 + 1.2]}>
                <mesh position={[0, 0.8, 0]}>
                  <boxGeometry args={[4, 1.6, 0.4]} />
                  <meshStandardMaterial color="#1E293B" roughness={0.3} />
                </mesh>
                <mesh position={[0, 0, 0.6]} receiveShadow>
                  <boxGeometry args={[6, 0.4, 1.6]} />
                  <meshStandardMaterial color="#94A3B8" roughness={0.8} />
                </mesh>
              </group>
            )}

            {/* 8. FLOATING LABELS (Dark navy pill badge matching the 3D isometric reference map) */}
            <Html
              position={[0, h / 2 + (isMainBuilding ? 12 : 3.8), 0]}
              center
              distanceFactor={90}
              zIndexRange={[100, 0]}
              className="pointer-events-none select-none transition-transform duration-200"
            >
              <div className="flex flex-col items-center">
                <div
                  className={`px-3 py-1.5 rounded-lg font-sans text-xs whitespace-nowrap shadow-2xl backdrop-blur-md flex items-center gap-2 border transition-all ${
                    isFocused
                      ? 'bg-cyan-500 text-slate-950 font-bold border-white scale-110 shadow-cyan-500/50'
                      : isHovered
                      ? 'bg-[#10264B] text-cyan-300 border-cyan-400 scale-105 shadow-cyan-500/30 font-bold'
                      : 'bg-[#10264B]/95 text-white border-white/30 font-semibold'
                  }`}
                >
                  <span className="font-heading tracking-wide uppercase text-[11px] font-bold">
                    {b.name}
                  </span>
                  {b.indoorAvailable && (
                    <span className="text-[10px] bg-cyan-400 text-slate-950 px-1.5 py-0.5 rounded font-mono font-extrabold border border-cyan-300">
                      ENTER 3D
                    </span>
                  )}
                </div>
                <div
                  className={`w-[1.5px] ${
                    isFocused ? 'h-6 bg-cyan-400' : isHovered ? 'h-6 bg-cyan-400' : 'h-4 bg-white/70'
                  }`}
                />
              </div>
            </Html>
          </group>
        );
      })}
    </group>
  );
};
