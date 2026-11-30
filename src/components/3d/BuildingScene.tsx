import React, { useRef, useState, useEffect, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { floors } from '../../data/building';
import { useNavStore } from '../../store/useNavStore';
import { FloorMesh } from './FloorMesh';
import { CoreMesh } from './CoreMesh';
import { RouteMesh } from './RouteMesh';
import { BeaconMesh } from './BeaconMesh';
import { GaneshaShrineMesh } from './GaneshaShrineMesh';
import { SceneControls } from './SceneControls';
import { SvgBlueprintFallback } from './SvgBlueprintFallback';
import { Loader2 } from 'lucide-react';

interface BuildingSceneProps {
  className?: string;
  force2D?: boolean;
}

// Error Boundary for WebGL context failure or unsupported environments
class WebGLErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: any) {
    console.warn('WebGL Rendering Error, falling back to 2D SVG Blueprint:', error);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export const BuildingScene: React.FC<BuildingSceneProps> = ({
  className = '',
  force2D = false,
}) => {
  const { explode, selectedFloor, isolateFloor } = useNavStore();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const [is2DMode, setIs2DMode] = useState(force2D);
  const [webglSupported, setWebglSupported] = useState(true);

  // Check WebGL availability on mount
  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) {
        setWebglSupported(false);
      }
    } catch (e) {
      setWebglSupported(false);
    }
  }, []);

  const handleResetCamera = () => {
    if (controlsRef.current) {
      const targetY = isolateFloor ? selectedFloor * 4.0 * (1 + explode * 2.5) : 10;
      controlsRef.current.target.set(0, targetY, 0);
      controlsRef.current.object.position.set(48, 42, 54);
      controlsRef.current.update();
    }
  };

  const handleTopDownView = () => {
    if (controlsRef.current) {
      const targetY = selectedFloor * 4.0 * (1 + explode * 2.5);
      controlsRef.current.target.set(0, targetY, 0);
      controlsRef.current.object.position.set(0, targetY + 65, 0.1);
      controlsRef.current.update();
    }
  };

  if (!webglSupported || is2DMode || force2D) {
    return (
      <div className={`relative w-full h-full min-h-[450px] ${className}`}>
        <SvgBlueprintFallback />
        <SceneControls
          is2DMode={true}
          onToggle2DMode={() => setIs2DMode(false)}
        />
      </div>
    );
  }

  return (
    <div className={`relative w-full h-full min-h-[450px] bg-navy-900 select-none overflow-hidden ${className}`}>
      {/* Background blueprint subtle grid */}
      <div className="absolute inset-0 bg-blueprint-grid opacity-30 pointer-events-none" />

      {/* Floating 3D HUD Controls */}
      <SceneControls
        onResetCamera={handleResetCamera}
        onTopDownView={handleTopDownView}
        is2DMode={false}
        onToggle2DMode={() => setIs2DMode(true)}
      />

      {/* WebGL Canvas */}
      <WebGLErrorBoundary fallback={<SvgBlueprintFallback />}>
        <Canvas
          shadows
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          className="w-full h-full cursor-grab active:cursor-grabbing"
        >
          <PerspectiveCamera
            makeDefault
            position={[48, 42, 54]}
            fov={45}
            near={0.5}
            far={1000}
          />
          <OrbitControls
            ref={controlsRef}
            enableDamping
            dampingFactor={0.08}
            minDistance={10}
            maxDistance={180}
            maxPolarAngle={Math.PI / 2 + 0.05} // don't go too far below ground plane
            target={[0, isolateFloor ? selectedFloor * 4.0 * (1 + explode * 2.5) : 10, 0]}
          />

          {/* Lighting */}
          <ambientLight intensity={0.8} color="#0C1E4A" />
          <directionalLight
            position={[40, 60, 30]}
            intensity={1.2}
            color="#E0F2FE"
            castShadow
          />
          <directionalLight
            position={[-40, 50, -30]}
            intensity={0.6}
            color="#38BDF8"
          />
          <pointLight position={[0, 30, 0]} intensity={0.5} color="#22D3EE" />

          {/* Ground Foundation Grid */}
          <gridHelper
            args={[120, 60, '#0284C7', '#0A173B']}
            position={[0, -0.2, 0]}
          />

          {/* Procedural Building Model */}
          <Suspense fallback={null}>
            <group position={[0, 0, 0]}>
              {/* Floors */}
              {floors.map((floor) => (
                <FloorMesh
                  key={floor.floor}
                  floor={floor}
                  explodeFactor={explode}
                />
              ))}

              {/* Central Core & Elevators */}
              <CoreMesh explodeFactor={explode} />

              {/* Animated Glowing Route */}
              <RouteMesh explodeFactor={explode} />

              {/* Start & Destination Beacons */}
              <BeaconMesh explodeFactor={explode} />

              {/* Ground Floor Auspicious Lord Ganesha Shrine */}
              <GaneshaShrineMesh explodeFactor={explode} />
            </group>
          </Suspense>
        </Canvas>
      </WebGLErrorBoundary>

      {/* Campus Compass Rose Watermark */}
      <div className="absolute bottom-4 left-4 pointer-events-none flex items-center gap-2 text-slate-400 font-mono text-[11px] bg-navy-950/70 px-2.5 py-1 rounded border border-cyan/20">
        <span className="w-2 h-2 rounded-full bg-cyan animate-ping" />
        <span>NORTH ↑ • 7 FLOORS (G - 6) • LIVE 3D</span>
      </div>
    </div>
  );
};
