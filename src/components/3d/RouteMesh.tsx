import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useNavStore } from '../../store/useNavStore';

interface RouteMeshProps {
  explodeFactor: number;
}

export const RouteMesh: React.FC<RouteMeshProps> = ({ explodeFactor }) => {
  const { route, isolateFloor, selectedFloor } = useNavStore();

  // Compute 3D points
  const points = useMemo(() => {
    if (!route || route.nodes.length < 2) return [];

    return route.nodes.map((node) => {
      const y = node.floor * 4.0 * (1 + explodeFactor * 2.5) + 0.35;
      return new THREE.Vector3(node.x, y, node.y);
    });
  }, [route, explodeFactor]);

  // Create three.js Line object
  const solidLine = useMemo(() => {
    if (points.length < 2) return null;
    const geom = new THREE.BufferGeometry().setFromPoints(points);
    const mat = new THREE.LineBasicMaterial({
      color: '#22D3EE',
      linewidth: 3,
      transparent: true,
      opacity: 0.9,
    });
    return new THREE.Line(geom, mat);
  }, [points]);

  const dashedLine = useMemo(() => {
    if (points.length < 2) return null;
    const geom = new THREE.BufferGeometry().setFromPoints(points);
    const mat = new THREE.LineDashedMaterial({
      color: '#A5F3FC',
      dashSize: 1.2,
      gapSize: 0.6,
      linewidth: 4,
      transparent: true,
      opacity: 0.8,
    });
    const line = new THREE.Line(geom, mat);
    line.computeLineDistances();
    return line;
  }, [points]);

  // Animated dashes
  useFrame(() => {
    if (dashedLine && dashedLine.material instanceof THREE.LineDashedMaterial) {
      dashedLine.material.dashSize = 1.2 + Math.sin(Date.now() * 0.005) * 0.3;
    }
  });

  if (!route || points.length < 2 || !solidLine || !dashedLine) {
    return null;
  }

  // If isolated floor, check if route touches this floor
  if (isolateFloor && !route.floorsCovered.includes(selectedFloor)) {
    return null;
  }

  return (
    <group>
      {/* Base Solid Glowing Line */}
      <primitive object={solidLine} />

      {/* Pulsing Dashed Overlay for holographic route motion */}
      <primitive object={dashedLine} />

      {/* Waypoint spheres at path turns */}
      {points.map((pt, idx) => (
        <mesh key={idx} position={pt}>
          <sphereGeometry args={[0.22, 12, 12]} />
          <meshBasicMaterial
            color={idx === 0 ? '#10B981' : idx === points.length - 1 ? '#F43F5E' : '#22D3EE'}
          />
        </mesh>
      ))}
    </group>
  );
};
