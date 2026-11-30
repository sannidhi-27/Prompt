import React, { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useNavStore } from '../../store/useNavStore';
import { useCampusStore } from '../../store/useCampusStore';

export const AvatarAgent: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);
  const beaconRingRef = useRef<THREE.Mesh>(null);

  const { camera } = useThree();
  const route = useNavStore((state) => state.route);
  const avatarFollowing = useCampusStore((state) => state.avatarFollowing);
  const avatarProgress = useCampusStore((state) => state.avatarProgress);
  const setAvatarProgress = useCampusStore((state) => state.setAvatarProgress);

  // Path points interpolation
  useFrame(({ clock }, delta) => {
    if (!route || route.nodes.length < 2) return;

    // Animate walk progress if following or active
    let currentProgress = avatarProgress;
    if (avatarFollowing) {
      currentProgress = (currentProgress + delta * 0.08) % 1;
      setAvatarProgress(currentProgress);
    }

    // Determine position along pathNodes
    const totalSegments = route.nodes.length - 1;
    const exactIndex = currentProgress * totalSegments;
    const segIndex = Math.min(Math.floor(exactIndex), totalSegments - 1);
    const segT = exactIndex - segIndex;

    const nA = route.nodes[segIndex];
    const nB = route.nodes[segIndex + 1];

    if (!nA || !nB || !groupRef.current) return;

    // Convert node x, y (which is Z in Three.js) and floor (Y in Three.js)
    // Outdoor nodes have floor = 0, y corresponds to Z in 3D
    const posA = new THREE.Vector3(nA.x, nA.floor * 4.0 + 0.5, nA.y);
    const posB = new THREE.Vector3(nB.x, nB.floor * 4.0 + 0.5, nB.y);

    const currentPos = new THREE.Vector3().lerpVectors(posA, posB, segT);
    groupRef.current.position.copy(currentPos);

    // Face walking direction
    const dir = new THREE.Vector3().subVectors(posB, posA).normalize();
    if (dir.lengthSq() > 0.001) {
      const targetAngle = Math.atan2(dir.x, dir.z);
      groupRef.current.rotation.y = targetAngle;
    }

    // Walking animation for limbs
    const walkCycle = Math.sin(clock.getElapsedTime() * 10);
    if (leftLegRef.current && rightLegRef.current) {
      leftLegRef.current.rotation.x = walkCycle * 0.45;
      rightLegRef.current.rotation.x = -walkCycle * 0.45;
    }
    if (leftArmRef.current && rightArmRef.current) {
      leftArmRef.current.rotation.x = -walkCycle * 0.4;
      rightArmRef.current.rotation.x = walkCycle * 0.4;
    }

    // Pulse beacon ring
    if (beaconRingRef.current) {
      const pulse = 1 + Math.sin(clock.getElapsedTime() * 6) * 0.15;
      beaconRingRef.current.scale.set(pulse, pulse, pulse);
    }

    // Follow camera if enabled
    if (avatarFollowing) {
      const camOffset = new THREE.Vector3(-dir.x * 12, 8, -dir.z * 12);
      const camTarget = currentPos.clone().add(camOffset);
      camera.position.lerp(camTarget, 0.08);
      camera.lookAt(currentPos.x, currentPos.y + 1.5, currentPos.z);
    }
  });

  if (!route || route.nodes.length < 2) return null;

  return (
    <group ref={groupRef}>
      {/* Beacon glowing ring at feet */}
      <mesh ref={beaconRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <ringGeometry args={[0.5, 0.8, 32]} />
        <meshBasicMaterial color="#22D3EE" transparent opacity={0.7} side={THREE.DoubleSide} />
      </mesh>

      {/* Torso / Body */}
      <mesh position={[0, 1.0, 0]} castShadow>
        <boxGeometry args={[0.55, 0.65, 0.35]} />
        <meshStandardMaterial color="#0284C7" roughness={0.3} />
      </mesh>

      {/* Backpack */}
      <mesh position={[0, 1.05, -0.22]} castShadow>
        <boxGeometry args={[0.38, 0.45, 0.16]} />
        <meshStandardMaterial color="#F59E0B" roughness={0.5} />
      </mesh>

      {/* Head */}
      <mesh position={[0, 1.6, 0]} castShadow>
        <sphereGeometry args={[0.22, 16, 16]} />
        <meshStandardMaterial color="#F87171" roughness={0.4} />
      </mesh>

      {/* Cap */}
      <mesh position={[0, 1.76, 0.04]} castShadow>
        <cylinderGeometry args={[0.24, 0.24, 0.08, 16]} />
        <meshStandardMaterial color="#0F172A" />
      </mesh>

      {/* Left Leg */}
      <mesh ref={leftLegRef} position={[-0.15, 0.45, 0]} castShadow>
        <boxGeometry args={[0.18, 0.55, 0.2]} />
        <meshStandardMaterial color="#1E293B" />
      </mesh>

      {/* Right Leg */}
      <mesh ref={rightLegRef} position={[0.15, 0.45, 0]} castShadow>
        <boxGeometry args={[0.18, 0.55, 0.2]} />
        <meshStandardMaterial color="#1E293B" />
      </mesh>

      {/* Left Arm */}
      <mesh ref={leftArmRef} position={[-0.35, 1.0, 0]} castShadow>
        <boxGeometry args={[0.14, 0.5, 0.15]} />
        <meshStandardMaterial color="#0369A1" />
      </mesh>

      {/* Right Arm */}
      <mesh ref={rightArmRef} position={[0.35, 1.0, 0]} castShadow>
        <boxGeometry args={[0.14, 0.5, 0.15]} />
        <meshStandardMaterial color="#0369A1" />
      </mesh>
    </group>
  );
};
