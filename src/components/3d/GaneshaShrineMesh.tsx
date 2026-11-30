import React, { useState } from 'react';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import { useNavStore } from '../../store/useNavStore';

interface GaneshaShrineMeshProps {
  explodeFactor: number;
}

export const GaneshaShrineMesh: React.FC<GaneshaShrineMeshProps> = ({ explodeFactor }) => {
  const { isolateFloor, selectedFloor } = useNavStore();
  const [hovered, setHovered] = useState(false);
  const [showDetail, setShowDetail] = useState(false);

  // If isolated to another floor, hide ground floor shrine
  if (isolateFloor && selectedFloor !== 0) {
    return null;
  }

  // Ground floor Y position with explode
  const groundY = 0 * 4.0 * (1 + explodeFactor * 2.5);

  // Situated in the Ground Floor central foyer at [0, groundY, 7], facing the entrance opposite the lift
  return (
    <group position={[0, groundY, 7]}>
      {/* Interactive Hit Area */}
      <mesh
        position={[0, 1.2, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHovered(false);
        }}
        onClick={(e) => {
          e.stopPropagation();
          setShowDetail(!showDetail);
        }}
      >
        <boxGeometry args={[2.8, 2.5, 2.8]} />
        <meshBasicMaterial visible={false} />
      </mesh>

      {/* 1. Marble Stepped Foundation Pedestal */}
      <mesh position={[0, 0.08, 0]}>
        <boxGeometry args={[2.4, 0.16, 2.4]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.2} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.22, 0]}>
        <boxGeometry args={[2.0, 0.14, 2.0]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.2} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.35, 0]}>
        <boxGeometry args={[1.6, 0.14, 1.6]} />
        <meshStandardMaterial color="#0F172A" roughness={0.3} metalness={0.2} />
      </mesh>

      {/* Gold Inlay Trim on Pedestal */}
      <lineSegments position={[0, 0.35, 0]}>
        <edgesGeometry args={[new THREE.BoxGeometry(1.62, 0.15, 1.62)]} />
        <lineBasicMaterial color="#F59E0B" />
      </lineSegments>

      {/* 2. Four Brass Pillars of the Mandapam (Shrine Canopy) */}
      {[
        [-0.65, -0.65],
        [0.65, -0.65],
        [-0.65, 0.65],
        [0.65, 0.65],
      ].map(([px, pz], idx) => (
        <group key={idx} position={[px, 1.0, pz]}>
          <mesh>
            <cylinderGeometry args={[0.045, 0.06, 1.2, 12]} />
            <meshStandardMaterial color="#F59E0B" metalness={0.85} roughness={0.25} />
          </mesh>
          {/* Pillar base & capital rings */}
          <mesh position={[0, -0.55, 0]}>
            <cylinderGeometry args={[0.08, 0.08, 0.08, 12]} />
            <meshStandardMaterial color="#D97706" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.55, 0]}>
            <cylinderGeometry args={[0.08, 0.08, 0.08, 12]} />
            <meshStandardMaterial color="#D97706" metalness={0.9} roughness={0.2} />
          </mesh>
        </group>
      ))}

      {/* 3. Traditional Carved Mandapam Canopy / Roof */}
      <group position={[0, 1.65, 0]}>
        <mesh>
          <boxGeometry args={[1.5, 0.1, 1.5]} />
          <meshStandardMaterial color="#B45309" metalness={0.7} roughness={0.3} />
        </mesh>
        {/* Pyramid tier */}
        <mesh position={[0, 0.15, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[0.7, 0.25, 4]} />
          <meshStandardMaterial color="#D97706" metalness={0.8} roughness={0.25} />
        </mesh>
        {/* Sacred Kalash Pinnacle */}
        <mesh position={[0, 0.35, 0]}>
          <sphereGeometry args={[0.08, 12, 12]} />
          <meshStandardMaterial color="#FBBF24" metalness={0.9} roughness={0.15} />
        </mesh>
        <mesh position={[0, 0.45, 0]}>
          <coneGeometry args={[0.04, 0.12, 8]} />
          <meshStandardMaterial color="#FDE047" metalness={0.95} roughness={0.1} />
        </mesh>
      </group>

      {/* 4. Golden Ganesha Idol */}
      <group position={[0, 0.45, 0]}>
        {/* Lotus Throne */}
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[0.42, 0.45, 0.12, 16]} />
          <meshStandardMaterial color="#DC2626" roughness={0.4} />
        </mesh>

        {/* Idol Body (Rounded seated posture) */}
        <mesh position={[0, 0.3, 0]}>
          <sphereGeometry args={[0.26, 16, 16]} />
          <meshStandardMaterial color="#F59E0B" metalness={0.85} roughness={0.2} />
        </mesh>

        {/* Big Rounded Belly (Lambodara) */}
        <mesh position={[0, 0.26, 0.08]}>
          <sphereGeometry args={[0.18, 16, 16]} />
          <meshStandardMaterial color="#FBBF24" metalness={0.9} roughness={0.2} />
        </mesh>

        {/* Shoulders & Upper Chest */}
        <mesh position={[0, 0.46, 0]}>
          <cylinderGeometry args={[0.18, 0.24, 0.22, 16]} />
          <meshStandardMaterial color="#F59E0B" metalness={0.85} roughness={0.2} />
        </mesh>

        {/* Ganesha Elephant Head */}
        <mesh position={[0, 0.62, 0.04]}>
          <sphereGeometry args={[0.19, 16, 16]} />
          <meshStandardMaterial color="#F59E0B" metalness={0.85} roughness={0.2} />
        </mesh>

        {/* Large Ears (Surpakarna) */}
        <mesh position={[-0.22, 0.64, 0]} rotation={[0, 0.25, -0.2]}>
          <boxGeometry args={[0.15, 0.22, 0.03]} />
          <meshStandardMaterial color="#FBBF24" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[0.22, 0.64, 0]} rotation={[0, -0.25, 0.2]}>
          <boxGeometry args={[0.15, 0.22, 0.03]} />
          <meshStandardMaterial color="#FBBF24" metalness={0.8} roughness={0.25} />
        </mesh>

        {/* Curved Trunk (Vakratunda, curved towards left hand) */}
        <group position={[0, 0.58, 0.17]}>
          <mesh position={[0, -0.06, 0]}>
            <cylinderGeometry args={[0.05, 0.07, 0.14, 10]} />
            <meshStandardMaterial color="#F59E0B" metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh position={[0.04, -0.16, 0.03]} rotation={[0, 0, -0.6]}>
            <cylinderGeometry args={[0.035, 0.05, 0.12, 10]} />
            <meshStandardMaterial color="#F59E0B" metalness={0.85} roughness={0.2} />
          </mesh>
          <mesh position={[0.08, -0.20, 0.05]}>
            <sphereGeometry args={[0.04, 8, 8]} />
            <meshStandardMaterial color="#FBBF24" metalness={0.9} roughness={0.15} />
          </mesh>
        </group>

        {/* Ornate Royal Crown (Mukuta) */}
        <group position={[0, 0.82, 0.03]}>
          <mesh>
            <cylinderGeometry args={[0.09, 0.15, 0.2, 12]} />
            <meshStandardMaterial color="#FDE047" metalness={0.95} roughness={0.1} />
          </mesh>
          <mesh position={[0, 0.13, 0]}>
            <coneGeometry args={[0.07, 0.14, 12]} />
            <meshStandardMaterial color="#F59E0B" metalness={0.9} roughness={0.15} />
          </mesh>
        </group>

        {/* Marigold Garland Ring around Deity */}
        <mesh position={[0, 0.42, 0.08]} rotation={[Math.PI / 4, 0, 0]}>
          <torusGeometry args={[0.24, 0.035, 8, 20]} />
          <meshStandardMaterial color="#EA580C" roughness={0.8} />
        </mesh>
      </group>

      {/* 5. Traditional Brass Deepams (Oil Lamps) on flanking sides */}
      {[-0.8, 0.8].map((lx, idx) => (
        <group key={`diya-${idx}`} position={[lx, 0.38, 0]}>
          <mesh>
            <cylinderGeometry args={[0.03, 0.06, 0.3, 10]} />
            <meshStandardMaterial color="#F59E0B" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.16, 0]}>
            <cylinderGeometry args={[0.1, 0.04, 0.06, 12]} />
            <meshStandardMaterial color="#FBBF24" metalness={0.9} roughness={0.2} />
          </mesh>
          {/* Gentle flickering Diya Flame */}
          <mesh position={[0, 0.23, 0]}>
            <coneGeometry args={[0.035, 0.09, 8]} />
            <meshBasicMaterial color="#FF9900" />
          </mesh>
          {/* Flame Light Glow */}
          <pointLight
            position={[0, 0.25, 0]}
            color="#FFAA33"
            intensity={0.6}
            distance={2.5}
            decay={2}
          />
        </group>
      ))}

      {/* Dedicated Sacred Soft Spotlight from Temple Ceiling */}
      <pointLight position={[0, 2.0, 0.4]} color="#FEF08A" intensity={1.2} distance={4} decay={2} />

      {/* Floating 3D Badge & Informational Drawer */}
      <Html
        position={[0, 2.4, 0]}
        center
        distanceFactor={35}
        className="pointer-events-auto select-none"
      >
        <div className="flex flex-col items-center">
          <button
            onClick={() => setShowDetail(!showDetail)}
            className={`px-2.5 py-1 rounded-full text-[11px] font-heading font-bold shadow-xl border flex items-center gap-1.5 transition-all transform hover:scale-105 active:scale-95 ${
              hovered || showDetail
                ? 'bg-amber-500 text-slate-950 border-white ring-2 ring-amber-400'
                : 'bg-navy-950/90 text-amber-300 border-amber-500/40 backdrop-blur-md'
            }`}
          >
            <span>🙏</span>
            <span>Lord Ganesha Shrine</span>
          </button>

          {showDetail && (
            <div className="mt-2 w-64 p-3 rounded-2xl bg-[#050B1F]/95 border border-amber-500/50 shadow-2xl backdrop-blur-xl text-left text-xs font-sans text-slate-200 animate-in fade-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between pb-1.5 border-b border-amber-500/20 mb-2">
                <span className="font-heading font-bold text-amber-400 flex items-center gap-1">
                  <span>🕉️</span> Shri Vighnaharta Shrine
                </span>
                <span className="text-[10px] font-mono text-slate-400">Ground Floor</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Auspicious Lord Ganesha idol installed at the central atrium lobby opposite the main elevators. Greeted by students and faculty as they enter through the main campus entrance.
              </p>
              <div className="mt-2 text-[10px] font-mono text-amber-300/80">
                Location: Main Ground Foyer • Facing North Entrance
              </div>
            </div>
          )}
        </div>
      </Html>
    </group>
  );
};
