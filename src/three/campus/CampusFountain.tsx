import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

export const CampusFountain: React.FC = () => {
  const waterRef = useRef<THREE.Mesh>(null);
  const jetsRef = useRef<THREE.Points>(null);

  // Generate fountain water spray particles
  const particleCount = 200;
  const particles = React.useMemo(() => {
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.random() * 2.5;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = 0.5 + Math.random() * 4.5;
      positions[i * 3 + 2] = Math.sin(angle) * radius;
    }
    return positions;
  }, []);

  useFrame((_, delta) => {
    if (waterRef.current) {
      waterRef.current.rotation.z += delta * 0.2;
    }
    if (jetsRef.current) {
      const positions = jetsRef.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        positions[i * 3 + 1] += delta * 2.5;
        if (positions[i * 3 + 1] > 5.5) {
          positions[i * 3 + 1] = 0.5;
        }
      }
      jetsRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  return (
    <group position={[0, 0, 10]}>
      {/* Outer Basin Stone Rim */}
      <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[6.5, 7.0, 0.8, 32]} />
        <meshStandardMaterial color="#334155" roughness={0.6} />
      </mesh>

      {/* Water Surface Pool */}
      <mesh ref={waterRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.75, 0]}>
        <circleGeometry args={[6.2, 32]} />
        <meshStandardMaterial
          color="#06B6D4"
          transparent
          opacity={0.75}
          roughness={0.1}
          metalness={0.4}
        />
      </mesh>

      {/* Central Pedestal */}
      <mesh position={[0, 1.2, 0]} castShadow>
        <cylinderGeometry args={[2.2, 2.5, 1.2, 24]} />
        <meshStandardMaterial color="#1E293B" roughness={0.5} />
      </mesh>

      {/* Upper Tier Basin */}
      <mesh position={[0, 2.0, 0]} castShadow>
        <cylinderGeometry args={[3.2, 2.8, 0.5, 24]} />
        <meshStandardMaterial color="#334155" roughness={0.6} />
      </mesh>

      {/* Upper Water Pool */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 2.3, 0]}>
        <circleGeometry args={[3.0, 24]} />
        <meshStandardMaterial
          color="#22D3EE"
          transparent
          opacity={0.85}
          emissive="#0891B2"
          emissiveIntensity={0.3}
        />
      </mesh>

      {/* Central Jet Spout */}
      <mesh position={[0, 2.6, 0]}>
        <cylinderGeometry args={[0.3, 0.4, 0.8, 16]} />
        <meshStandardMaterial color="#0284C7" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Animated Spray Particle Points */}
      <points ref={jetsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particleCount}
            array={particles}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.15}
          color="#A5F3FC"
          transparent
          opacity={0.8}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Underwater Glow Accent Light */}
      <pointLight position={[0, 1.5, 0]} intensity={1.5} distance={14} color="#22D3EE" />
    </group>
  );
};
