import React, { useMemo } from 'react';
import * as THREE from 'three';
import { FloorInfo } from '../../data/types';
import { getRoomsByFloor } from '../../data/building';
import { RoomMesh } from './RoomMesh';
import { useNavStore } from '../../store/useNavStore';

interface FloorMeshProps {
  floor: FloorInfo;
  explodeFactor: number;
}

export const FloorMesh: React.FC<FloorMeshProps> = ({ floor, explodeFactor }) => {
  const { selectedFloor, isolateFloor } = useNavStore();

  const isFloorActive = selectedFloor === floor.floor;

  // Visibility and opacity calculation
  if (isolateFloor && !isFloorActive) {
    return null;
  }

  const opacity = isFloorActive ? 1.0 : isolateFloor ? 0.0 : 0.4;
  const currentY = floor.elevation * (1 + explodeFactor * 2.5);

  const floorRooms = useMemo(() => {
    return getRoomsByFloor(floor.floor);
  }, [floor.floor]);

  // U-shaped corridor layout parameters
  // North corridor: (-28, 16) to (28, 16), width 56m, depth 4m
  // West corridor: (-28, 16) down to (-28, -22), depth 38m, width 4m
  // East corridor: (28, 16) down to (28, -22), depth 38m, width 4m
  return (
    <group position={[0, 0, 0]}>
      {/* Structural Floor Slab (Base) */}
      <mesh position={[0, currentY - 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[76, 52]} />
        <meshStandardMaterial
          color="#070E28"
          transparent
          opacity={opacity * 0.75}
          roughness={0.7}
          metalness={0.1}
        />
      </mesh>

      {/* Blueprint Floor Grid Lines */}
      <gridHelper
        args={[76, 38, isFloorActive ? '#22D3EE' : '#1E293B', '#0B1536']}
        position={[0, currentY - 0.05, 0]}
      />

      {/* U-Shaped Corridor Floor Strips */}
      <group position={[0, currentY + 0.02, 0]}>
        {/* North Corridor Slab */}
        <mesh position={[0, 0, 16]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[56, 4]} />
          <meshBasicMaterial
            color="#0F172A"
            transparent
            opacity={opacity * 0.6}
          />
        </mesh>
        {/* West Corridor Slab */}
        <mesh position={[-28, 0, -3]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[4, 38]} />
          <meshBasicMaterial
            color="#0F172A"
            transparent
            opacity={opacity * 0.6}
          />
        </mesh>
        {/* East Corridor Slab */}
        <mesh position={[28, 0, -3]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[4, 38]} />
          <meshBasicMaterial
            color="#0F172A"
            transparent
            opacity={opacity * 0.6}
          />
        </mesh>

        {/* Corridor Blueprint Centerline Dash / Guide */}
        <lineSegments>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              count={6}
              array={new Float32Array([
                // North line
                -28, 0.05, 16,
                 28, 0.05, 16,
                // West line
                -28, 0.05, 16,
                -28, 0.05, -22,
                // East line
                 28, 0.05, 16,
                 28, 0.05, -22,
              ])}
              itemSize={3}
            />
          </bufferGeometry>
          <lineDashedMaterial
            color={isFloorActive ? '#22D3EE' : '#334155'}
            dashSize={1.5}
            gapSize={0.8}
            transparent
            opacity={opacity * 0.7}
          />
        </lineSegments>
      </group>

      {/* Floor Rooms */}
      {floorRooms.map((room) => (
        <RoomMesh
          key={room.id}
          room={room}
          floorY={currentY}
          isFloorActive={isFloorActive}
          opacity={opacity}
        />
      ))}
    </group>
  );
};
