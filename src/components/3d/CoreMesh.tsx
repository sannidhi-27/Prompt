import React from 'react';
import * as THREE from 'three';
import { useNavStore } from '../../store/useNavStore';

interface CoreMeshProps {
  explodeFactor: number;
}

export const CoreMesh: React.FC<CoreMeshProps> = ({ explodeFactor }) => {
  const { isolateFloor, selectedFloor } = useNavStore();

  const totalHeight = 24.0 * (1 + explodeFactor * 2.5) + 3.0;
  const centerY = totalHeight / 2;

  // If a single floor is isolated, only show core on that floor
  if (isolateFloor) {
    const curY = selectedFloor * 4.0 * (1 + explodeFactor * 2.5);
    return (
      <group>
        {/* Isolated Lift Cabin at selected floor */}
        <mesh position={[0, curY + 1.5, 14]}>
          <boxGeometry args={[3.2, 3.0, 3.2]} />
          <meshStandardMaterial
            color="#F43F5E"
            transparent
            opacity={0.3}
            roughness={0.2}
          />
        </mesh>
        <lineSegments position={[0, curY + 1.5, 14]}>
          <edgesGeometry args={[new THREE.BoxGeometry(3.2, 3.0, 3.2)]} />
          <lineBasicMaterial color="#FB7185" />
        </lineSegments>
      </group>
    );
  }

  return (
    <group>
      {/* 1. Central Lift Glass Shaft (Floors 0 to 6) at (0, 14) */}
      <group position={[0, 0, 14]}>
        {/* Outer glass volume */}
        <mesh position={[0, centerY, 0]}>
          <boxGeometry args={[3.6, totalHeight, 3.6]} />
          <meshStandardMaterial
            color="#0E7490"
            transparent
            opacity={0.12}
            roughness={0.1}
            metalness={0.8}
          />
        </mesh>

        {/* Structural Corner Struts / Wireframe */}
        <lineSegments position={[0, centerY, 0]}>
          <edgesGeometry args={[new THREE.BoxGeometry(3.6, totalHeight, 3.6)]} />
          <lineBasicMaterial color="#22D3EE" transparent opacity={0.35} />
        </lineSegments>

        {/* Elevator Cabins on floor landings */}
        {[0, 1, 2, 3, 4, 5, 6].map((f) => {
          const y = f * 4.0 * (1 + explodeFactor * 2.5) + 1.5;
          return (
            <group key={f} position={[0, y, 0]}>
              <mesh>
                <boxGeometry args={[3.0, 2.6, 3.0]} />
                <meshStandardMaterial
                  color="#F43F5E"
                  transparent
                  opacity={0.2}
                  roughness={0.3}
                />
              </mesh>
              <lineSegments>
                <edgesGeometry args={[new THREE.BoxGeometry(3.0, 2.6, 3.0)]} />
                <lineBasicMaterial color="#FDA4AF" transparent opacity={0.6} />
              </lineSegments>
            </group>
          );
        })}
      </group>

      {/* 2. Central Core Stairs Tower at (0, 20) (Floors 0 to 5) */}
      <group position={[0, 0, 20]}>
        <lineSegments position={[0, (20.0 * (1 + explodeFactor * 2.5)) / 2, 0]}>
          <edgesGeometry
            args={[
              new THREE.BoxGeometry(
                4.2,
                20.0 * (1 + explodeFactor * 2.5) + 2.5,
                4.2
              ),
            ]}
          />
          <lineBasicMaterial color="#6366F1" transparent opacity={0.35} />
        </lineSegments>

        {/* Stair flight representation */}
        {[0, 1, 2, 3, 4, 5].map((f) => {
          const y = f * 4.0 * (1 + explodeFactor * 2.5) + 1.2;
          return (
            <mesh key={f} position={[0, y, 0]}>
              <boxGeometry args={[3.8, 2.2, 3.8]} />
              <meshStandardMaterial
                color="#6366F1"
                transparent
                opacity={0.15}
                roughness={0.5}
              />
            </mesh>
          );
        })}
      </group>

      {/* 3. South-West Corner Stairs Tower at (-28, -22) (Floors 0 to 5) */}
      <group position={[-28, 0, -22]}>
        <lineSegments position={[0, (20.0 * (1 + explodeFactor * 2.5)) / 2, 0]}>
          <edgesGeometry
            args={[
              new THREE.BoxGeometry(
                4.0,
                20.0 * (1 + explodeFactor * 2.5) + 2.5,
                4.0
              ),
            ]}
          />
          <lineBasicMaterial color="#818CF8" transparent opacity={0.3} />
        </lineSegments>
      </group>

      {/* 4. South-East Corner Stairs Tower at (28, -22) (Floors 0 to 5) */}
      <group position={[28, 0, -22]}>
        <lineSegments position={[0, (20.0 * (1 + explodeFactor * 2.5)) / 2, 0]}>
          <edgesGeometry
            args={[
              new THREE.BoxGeometry(
                4.0,
                20.0 * (1 + explodeFactor * 2.5) + 2.5,
                4.0
              ),
            ]}
          />
          <lineBasicMaterial color="#818CF8" transparent opacity={0.3} />
        </lineSegments>
      </group>
    </group>
  );
};
