import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Stars, Sky } from '@react-three/drei';
import * as THREE from 'three';
import { useCampusStore } from '../../store/useCampusStore';

export const CampusSky: React.FC = () => {
  const isDayMode = useCampusStore((state) => state.isDayMode);
  const sunLightRef = useRef<THREE.DirectionalLight>(null);
  const ambientLightRef = useRef<THREE.AmbientLight>(null);

  useFrame(({ clock }) => {
    // Gentle sun sway or subtle illumination pulse
    if (sunLightRef.current && isDayMode) {
      const t = clock.getElapsedTime() * 0.05;
      sunLightRef.current.position.x = 40 + Math.sin(t) * 5;
    }
  });

  return (
    <>
      {isDayMode ? (
        <>
          <Sky
            distance={450000}
            sunPosition={[50, 60, 40]}
            inclination={0.49}
            azimuth={0.25}
            mieCoefficient={0.005}
            mieDirectionalG={0.8}
            rayleigh={0.6}
            turbidity={8}
          />
          <ambientLight ref={ambientLightRef} intensity={0.7} color="#ffffff" />
          <directionalLight
            ref={sunLightRef}
            position={[50, 80, 40]}
            intensity={1.4}
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
            shadow-camera-near={10}
            shadow-camera-far={300}
            shadow-camera-left={-120}
            shadow-camera-right={120}
            shadow-camera-top={120}
            shadow-camera-bottom={-120}
            shadow-bias={-0.0005}
            color="#FFFBEB"
          />
          <directionalLight position={[-40, 40, -30]} intensity={0.4} color="#93C5FD" />
          <fog attach="fog" args={['#dbeafe', 80, 320]} />
        </>
      ) : (
        <>
          <color attach="background" args={['#030712']} />
          <Stars radius={150} depth={60} count={3500} factor={4} saturation={0.5} fade speed={1} />
          <ambientLight intensity={0.25} color="#1E293B" />
          <directionalLight
            position={[30, 70, 20]}
            intensity={0.45}
            color="#60A5FA"
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
            shadow-camera-near={10}
            shadow-camera-far={250}
            shadow-camera-left={-100}
            shadow-camera-right={100}
            shadow-camera-top={100}
            shadow-camera-bottom={-100}
          />
          <fog attach="fog" args={['#050B1F', 60, 260]} />
        </>
      )}
    </>
  );
};
