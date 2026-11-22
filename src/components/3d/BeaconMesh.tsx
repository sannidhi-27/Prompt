import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { useNavStore } from '../../store/useNavStore';
import { nodes, getRoomById } from '../../data/building';
import { MapPin, Navigation } from 'lucide-react';

interface BeaconMeshProps {
  explodeFactor: number;
}

export const BeaconMesh: React.FC<BeaconMeshProps> = ({ explodeFactor }) => {
  const {
    startNodeId,
    startRoomNumber,
    destinationRoomId,
    route,
    isolateFloor,
    selectedFloor,
  } = useNavStore();

  const pulseRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (pulseRef.current) {
      const scale = 1 + 0.25 * Math.sin(t * 4);
      pulseRef.current.scale.set(scale, scale, scale);
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = t * 2;
    }
  });

  const startNode = startNodeId ? nodes[startNodeId] : null;
  const destRoom = destinationRoomId ? getRoomById(destinationRoomId) : null;
  const destNode = destRoom ? nodes[destRoom.doorNodeId] : (route ? route.nodes[route.nodes.length - 1] : null);

  return (
    <group>
      {/* 1. START BEACON ("You Are Here") */}
      {startNode && (!isolateFloor || startNode.floor === selectedFloor) && (
        <group
          position={[
            startNode.x,
            startNode.floor * 4.0 * (1 + explodeFactor * 2.5) + 0.3,
            startNode.y,
          ]}
        >
          {/* Vertical Hologram Beacon Beam */}
          <mesh position={[0, 2.5, 0]}>
            <cylinderGeometry args={[0.08, 0.25, 5, 16, 1, true]} />
            <meshBasicMaterial
              color="#10B981"
              transparent
              opacity={0.35}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Pulsing Base Sphere */}
          <mesh ref={pulseRef} position={[0, 0.4, 0]}>
            <sphereGeometry args={[0.35, 16, 16]} />
            <meshStandardMaterial
              color="#10B981"
              emissive="#34D399"
              emissiveIntensity={0.8}
            />
          </mesh>

          {/* Rotating Base Ring */}
          <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
            <ringGeometry args={[0.5, 0.8, 32]} />
            <meshBasicMaterial color="#10B981" transparent opacity={0.6} side={THREE.DoubleSide} />
          </mesh>

          {/* HTML Badge */}
          <Html position={[0, 5.2, 0]} center distanceFactor={40} className="pointer-events-none">
            <div className="bg-emerald-950/90 border border-emerald-400 px-2 py-0.5 rounded-full text-[11px] font-mono text-emerald-300 flex items-center gap-1 shadow-lg shadow-emerald-950/50">
              <Navigation className="w-3 h-3 text-emerald-400 animate-spin" style={{ animationDuration: '6s' }} />
              <span>START: {startRoomNumber || startNode.name || 'You Are Here'}</span>
            </div>
          </Html>
        </group>
      )}

      {/* 2. DESTINATION BEACON */}
      {destNode && (!isolateFloor || destNode.floor === selectedFloor) && (
        <group
          position={[
            destNode.x,
            destNode.floor * 4.0 * (1 + explodeFactor * 2.5) + 0.3,
            destNode.y,
          ]}
        >
          {/* Vertical Cyan/Rose Beam */}
          <mesh position={[0, 2.5, 0]}>
            <cylinderGeometry args={[0.08, 0.3, 5, 16, 1, true]} />
            <meshBasicMaterial
              color="#22D3EE"
              transparent
              opacity={0.4}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Marker Pin */}
          <mesh position={[0, 0.6, 0]}>
            <sphereGeometry args={[0.4, 16, 16]} />
            <meshStandardMaterial
              color="#22D3EE"
              emissive="#06B6D4"
              emissiveIntensity={0.9}
            />
          </mesh>

          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
            <ringGeometry args={[0.6, 0.95, 32]} />
            <meshBasicMaterial color="#22D3EE" transparent opacity={0.7} side={THREE.DoubleSide} />
          </mesh>

          {/* Destination HTML Badge */}
          <Html position={[0, 5.2, 0]} center distanceFactor={40} className="pointer-events-none">
            <div className="bg-cyan-950/90 border border-cyan-400 px-2 py-0.5 rounded-full text-[11px] font-mono text-cyan-200 flex items-center gap-1 shadow-lg shadow-cyan-950/50 animate-bounce">
              <MapPin className="w-3 h-3 text-cyan-400" />
              <span>DEST: {destRoom?.number || destNode.name || 'Target'}</span>
            </div>
          </Html>
        </group>
      )}
    </group>
  );
};
