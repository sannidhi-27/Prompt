import React from 'react';
import * as THREE from 'three';
import { Html } from '@react-three/drei';

export const CampusTerrain: React.FC = () => {
  return (
    <group position={[0, 0, 0]}>
      {/* 1. Base Foundation Slab (matching user reference: 150 x 116, wall / concrete) */}
      <mesh position={[0, -0.6, 0]} receiveShadow>
        <boxGeometry args={[160, 1.2, 126]} />
        <meshStandardMaterial color="#D7D0C5" roughness={0.9} />
      </mesh>

      {/* 2. Campus Lush Grass Lawn (146 x 112) */}
      <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[154, 120]} />
        <meshStandardMaterial color="#79B85A" roughness={0.8} />
      </mesh>

      {/* 3. Tarmac Road Network (exact coordinates from AMC reference plan) */}
      {/* North outer road */}
      <mesh position={[0, 0.12, -55]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[150, 7]} />
        <meshStandardMaterial color="#343B46" roughness={0.85} />
      </mesh>
      {/* West outer road */}
      <mesh position={[-70, 0.12, -1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[7, 114]} />
        <meshStandardMaterial color="#343B46" roughness={0.85} />
      </mesh>
      {/* East outer road */}
      <mesh position={[70, 0.12, -1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[7, 114]} />
        <meshStandardMaterial color="#343B46" roughness={0.85} />
      </mesh>
      {/* Central main vertical road from south gate to north */}
      <mesh position={[0, 0.12, -1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[7, 114]} />
        <meshStandardMaterial color="#343B46" roughness={0.85} />
      </mesh>
      {/* Horizontal internal road bands */}
      <mesh position={[0, 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[116, 6]} />
        <meshStandardMaterial color="#343B46" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.12, -28]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[116, 6]} />
        <meshStandardMaterial color="#343B46" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.12, 30]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[116, 6]} />
        <meshStandardMaterial color="#343B46" roughness={0.85} />
      </mesh>

      {/* Dashed Road Center Lines */}
      {[-68, -50, -32, -14, 14, 32, 50, 68].map((x) => (
        <mesh key={`dash-n-${x}`} position={[x, 0.14, -55]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[4, 0.25]} />
          <meshBasicMaterial color="#F3F0DF" />
        </mesh>
      ))}
      {[-45, -30, -15, 0, 15, 30, 45].map((z) => (
        <mesh key={`dash-v-${z}`} position={[0, 0.14, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.25, 4]} />
          <meshBasicMaterial color="#F3F0DF" />
        </mesh>
      ))}

      {/* 4. AMC-IGKA Cricket Ground at x = -22, z = -10 */}
      <group position={[-22, 0.15, -10]}>
        {/* Outfield Oval (51 x 23) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[51, 23]} />
          <meshStandardMaterial color="#4CAA48" roughness={0.7} />
        </mesh>
        {/* Rounded stadium grass ring */}
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <ringGeometry args={[0, 10.5, 48]} />
          <meshStandardMaterial color="#69C45A" roughness={0.65} />
        </mesh>
        {/* White Boundary Rope */}
        <lineSegments position={[0, 0.05, 0]}>
          <edgesGeometry args={[new THREE.BoxGeometry(49, 0.05, 21)]} />
          <lineBasicMaterial color="#FFFFFF" />
        </lineSegments>
        {/* Center Clay Pitch 1 */}
        <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[16, 3]} />
          <meshStandardMaterial color="#CDA56B" roughness={0.9} />
        </mesh>
        {/* Practice Pitch 2 */}
        <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[3, 14]} />
          <meshStandardMaterial color="#CDA56B" roughness={0.9} />
        </mesh>

        {/* Floating Label for Cricket Ground */}
        <Html position={[0, 3.8, 0]} center distanceFactor={110} zIndexRange={[100, 0]}>
          <div className="pointer-events-none select-none flex flex-col items-center">
            <div className="px-2.5 py-1 rounded-md bg-[#10264B] text-white text-[11px] font-bold font-heading whitespace-nowrap shadow-xl border border-white/20">
              CRICKET GROUND
            </div>
            <div className="w-[1px] h-4 bg-white/70" />
          </div>
        </Html>
      </group>

      {/* 5. Basketball Ground on the left at x = -62, z = -12 */}
      <group position={[-62, 0.16, -12]}>
        {/* Vibrant Blue Court Surface (16 x 29) */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[16, 29]} />
          <meshStandardMaterial color="#247FC1" roughness={0.5} />
        </mesh>
        {/* Court Boundary Lines */}
        <lineSegments position={[0, 0.03, 0]}>
          <edgesGeometry args={[new THREE.BoxGeometry(14.8, 0.02, 27.6)]} />
          <lineBasicMaterial color="#FFFFFF" />
        </lineSegments>
        {/* Center Court Circle */}
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.2, 2.35, 32]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
        {/* Center Line */}
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[14.8, 0.15]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
        {/* Key Areas / Hoops */}
        {[-12.5, 12.5].map((hz) => (
          <group key={`hoop-${hz}`} position={[0, 0, hz]}>
            <mesh position={[0, 1.8, 0]}>
              <cylinderGeometry args={[0.08, 0.08, 3.6, 8]} />
              <meshStandardMaterial color="#E2E8F0" />
            </mesh>
            <mesh position={[0, 3.4, hz > 0 ? -0.4 : 0.4]}>
              <boxGeometry args={[1.6, 1.0, 0.06]} />
              <meshStandardMaterial color="#FFFFFF" />
            </mesh>
            <mesh position={[0, 3.1, hz > 0 ? -0.8 : 0.8]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.3, 0.36, 16]} />
              <meshBasicMaterial color="#F97316" />
            </mesh>
          </group>
        ))}

        {/* Floating Label for Basketball Ground */}
        <Html position={[0, 3.2, 0]} center distanceFactor={110} zIndexRange={[100, 0]}>
          <div className="pointer-events-none select-none flex flex-col items-center">
            <div className="px-2.5 py-1 rounded-md bg-[#10264B] text-white text-[11px] font-bold font-heading whitespace-nowrap shadow-xl border border-white/20">
              BASKETBALL GROUND
            </div>
            <div className="w-[1px] h-4 bg-white/70" />
          </div>
        </Html>
      </group>

      {/* 6. Open Assembly Ground / Parking Lawn at x = -22, z = 24 */}
      <group position={[-22, 0.14, 24]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[46, 26]} />
          <meshStandardMaterial color="#D7CFBE" roughness={0.9} />
        </mesh>
        <lineSegments position={[0, 0.02, 0]}>
          <edgesGeometry args={[new THREE.BoxGeometry(45.5, 0.02, 25.5)]} />
          <lineBasicMaterial color="#BDB4A1" />
        </lineSegments>
      </group>

      {/* 7. South Entrance Gate (AMC MAIN GATE) at x = 0, z = 54 */}
      <group position={[0, 0, 54]}>
        {/* Gate Pillars */}
        {[-10, 10].map((px) => (
          <group key={`gate-pillar-${px}`} position={[px, 0, 0]}>
            <mesh position={[0, 3.5, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.2, 7.0, 2.2]} />
              <meshStandardMaterial color="#E7DFCF" roughness={0.4} />
            </mesh>
            <mesh position={[0, 7.2, 0]} castShadow>
              <boxGeometry args={[2.6, 0.4, 2.6]} />
              <meshStandardMaterial color="#D7C9B8" />
            </mesh>
          </group>
        ))}

        {/* Crossbeam Arch spanning between pillars */}
        <mesh position={[0, 6.0, 0]} castShadow>
          <boxGeometry args={[22.4, 1.4, 2.2]} />
          <meshStandardMaterial color="#D7C9B8" roughness={0.4} />
        </mesh>

        {/* Ornamental Arch Top Sign Plate */}
        <mesh position={[0, 7.0, 0]} castShadow>
          <boxGeometry args={[18, 0.7, 0.5]} />
          <meshStandardMaterial color="#10264B" />
        </mesh>

        {/* Floating Label for AMC MAIN GATE */}
        <Html position={[0, 8.8, 0]} center distanceFactor={110} zIndexRange={[100, 0]}>
          <div className="pointer-events-none select-none flex flex-col items-center">
            <div className="px-3 py-1 rounded-md bg-[#10264B] text-white text-xs font-bold font-heading whitespace-nowrap shadow-xl border border-cyan-400">
              AMC MAIN GATE
            </div>
            <div className="w-[1.5px] h-4 bg-cyan-400" />
          </div>
        </Html>

        {/* Iron Security Gates */}
        {[-4.5, 4.5].map((gx) => (
          <mesh key={`gate-iron-${gx}`} position={[gx, 2.2, 0]}>
            <boxGeometry args={[7.5, 4.2, 0.15]} />
            <meshStandardMaterial color="#1E293B" metalness={0.8} roughness={0.3} />
          </mesh>
        ))}
      </group>

      {/* 8. Trees along Perimeter & Green Pockets (matching user reference) */}
      <group>
        {/* North and South perimeter trees */}
        {[-68, -54, -40, -26, -12, 12, 26, 40, 54, 68].map((x) => (
          <React.Fragment key={`tree-ns-${x}`}>
            {/* North row */}
            <TreeMesh x={x} z={-53} scale={0.85} />
            {/* South row */}
            <TreeMesh x={x} z={52} scale={0.85} />
          </React.Fragment>
        ))}
        {/* West and East perimeter trees */}
        {[-45, -30, -15, 0, 15, 30, 45].map((z) => (
          <React.Fragment key={`tree-we-${z}`}>
            <TreeMesh x={-72} z={z} scale={0.85} />
            <TreeMesh x={72} z={z} scale={0.85} />
          </React.Fragment>
        ))}
        {/* East green pocket cluster */}
        {[52, 60, 67].map((x) =>
          [-25, -12, 5, 20, 35].map((z) => (
            <TreeMesh key={`tree-cluster-${x}-${z}`} x={x} z={z} scale={0.8} />
          ))
        )}
      </group>

      {/* 9. Perimeter Enclosure Wall */}
      <mesh position={[0, 1.0, -58]}>
        <boxGeometry args={[154, 2.0, 0.5]} />
        <meshStandardMaterial color="#E7DFCF" />
      </mesh>
      <mesh position={[-74, 1.0, 0]}>
        <boxGeometry args={[0.5, 2.0, 116]} />
        <meshStandardMaterial color="#E7DFCF" />
      </mesh>
      <mesh position={[74, 1.0, 0]}>
        <boxGeometry args={[0.5, 2.0, 116]} />
        <meshStandardMaterial color="#E7DFCF" />
      </mesh>
    </group>
  );
};

// Procedural Tree Component
const TreeMesh: React.FC<{ x: number; z: number; scale?: number }> = ({ x, z, scale = 1 }) => {
  return (
    <group position={[x, 0, z]}>
      {/* Trunk */}
      <mesh position={[0, 1.0 * scale, 0]} castShadow>
        <cylinderGeometry args={[0.35 * scale, 0.45 * scale, 2.0 * scale, 8]} />
        <meshStandardMaterial color="#765037" roughness={0.9} />
      </mesh>
      {/* Foliage Crown */}
      <mesh position={[0, 2.8 * scale, 0]} castShadow>
        <sphereGeometry args={[1.65 * scale, 10, 8]} />
        <meshStandardMaterial color="#2E7D3C" roughness={0.8} />
      </mesh>
    </group>
  );
};
