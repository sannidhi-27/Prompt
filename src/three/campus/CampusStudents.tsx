import React, { useRef, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

interface StudentAgent {
  waypoints: [number, number][]; // (x, z)
  currentSegment: number;
  progress: number;
  speed: number;
  color: string;
  backpackColor: string;
}

export const CampusStudents: React.FC = () => {
  const birdsGroupRef = useRef<THREE.Group>(null);
  const studentsRef = useRef<THREE.Group>(null);

  // Define 12 diverse walking routes along pathways
  const agents = useMemo<StudentAgent[]>(() => {
    const colors = ['#38BDF8', '#F59E0B', '#10B981', '#EC4899', '#A855F7', '#F97316', '#E2E8F0', '#06B6D4'];
    const bagColors = ['#0F172A', '#475569', '#1E293B', '#334155'];

    const routes: [number, number][][] = [
      // Avenue to Plaza
      [[0, -120], [0, -60], [0, 10], [-45, 15], [-65, -30], [0, -60]],
      // Plaza to Library
      [[0, 10], [45, 15], [65, -30], [0, -35], [0, 10]],
      // Plaza to Canteen loop
      [[0, 10], [45, 15], [65, 45], [0, 45], [0, 10]],
      // Plaza to Innovation Hub
      [[0, 10], [-45, 15], [-70, 45], [0, 45], [0, 10]],
      // Sports Pavilion loop
      [[0, 45], [0, 80], [30, 80], [30, 45], [0, 45]],
      // Research to Library crossway
      [[-65, -30], [0, -35], [65, -30], [0, -60], [-65, -30]],
    ];

    const list: StudentAgent[] = [];
    for (let i = 0; i < 20; i++) {
      const route = routes[i % routes.length];
      list.push({
        waypoints: route,
        currentSegment: Math.floor(Math.random() * (route.length - 1)),
        progress: Math.random(),
        speed: 0.05 + Math.random() * 0.05,
        color: colors[i % colors.length],
        backpackColor: bagColors[i % bagColors.length],
      });
    }
    return list;
  }, []);

  // Update student positions along their waypoints
  useFrame((_, delta) => {
    if (studentsRef.current) {
      agents.forEach((agent, i) => {
        const studentMesh = studentsRef.current!.children[i] as THREE.Group;
        if (!studentMesh) return;

        agent.progress += delta * agent.speed;
        if (agent.progress >= 1.0) {
          agent.progress = 0;
          agent.currentSegment = (agent.currentSegment + 1) % (agent.waypoints.length - 1);
        }

        const p1 = agent.waypoints[agent.currentSegment];
        const p2 = agent.waypoints[agent.currentSegment + 1];
        if (!p1 || !p2) return;

        const x = p1[0] + (p2[0] - p1[0]) * agent.progress;
        const z = p1[1] + (p2[1] - p1[1]) * agent.progress;

        studentMesh.position.set(x, 0, z);

        // Rotation towards movement vector
        const angle = Math.atan2(p2[0] - p1[0], p2[1] - p1[1]);
        studentMesh.rotation.y = angle;

        // Subtle walking bounce
        studentMesh.position.y = Math.abs(Math.sin(Date.now() * 0.008 * (agent.speed / 0.05))) * 0.08;
      });
    }

    // Birds circling in the sky
    if (birdsGroupRef.current) {
      birdsGroupRef.current.rotation.y += delta * 0.08;
    }
  });

  return (
    <group>
      {/* 1. Animated Walking Students */}
      <group ref={studentsRef}>
        {agents.map((agent, i) => (
          <group key={i} castShadow>
            {/* Legs */}
            <mesh position={[-0.12, 0.45, 0]}>
              <cylinderGeometry args={[0.07, 0.07, 0.9, 8]} />
              <meshStandardMaterial color="#0F172A" />
            </mesh>
            <mesh position={[0.12, 0.45, 0]}>
              <cylinderGeometry args={[0.07, 0.07, 0.9, 8]} />
              <meshStandardMaterial color="#0F172A" />
            </mesh>

            {/* Torso / Jacket */}
            <mesh position={[0, 1.25, 0]} castShadow>
              <boxGeometry args={[0.42, 0.7, 0.25]} />
              <meshStandardMaterial color={agent.color} roughness={0.6} />
            </mesh>

            {/* Backpack on student's back */}
            <mesh position={[0, 1.25, -0.18]}>
              <boxGeometry args={[0.28, 0.42, 0.16]} />
              <meshStandardMaterial color={agent.backpackColor} roughness={0.8} />
            </mesh>

            {/* Head */}
            <mesh position={[0, 1.8, 0]} castShadow>
              <sphereGeometry args={[0.18, 12, 12]} />
              <meshStandardMaterial color="#FDBA74" roughness={0.5} />
            </mesh>
          </group>
        ))}
      </group>

      {/* 2. Birds circling high in the sky */}
      <group ref={birdsGroupRef} position={[0, 48, 0]}>
        {[0, 1, 2, 3, 4, 5].map((idx) => {
          const angle = (idx / 6) * Math.PI * 2;
          const r = 40 + (idx % 3) * 15;
          const x = Math.cos(angle) * r;
          const z = Math.sin(angle) * r;
          return (
            <mesh key={idx} position={[x, Math.sin(idx) * 5, z]} rotation={[0, -angle + Math.PI / 2, 0]}>
              <coneGeometry args={[0.4, 1.2, 3]} />
              <meshBasicMaterial color="#38BDF8" />
            </mesh>
          );
        })}
      </group>
    </group>
  );
};
