import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { CampusSky } from './CampusSky';
import { CampusTerrain } from './CampusTerrain';
import { CampusBuildings } from './CampusBuildings';
import { CampusFountain } from './CampusFountain';
import { CampusNature } from './CampusNature';
import { CampusStreetFurniture } from './CampusStreetFurniture';
import { CampusStudents } from './CampusStudents';
import { CampusCameraRig } from './CampusCameraRig';
import { AvatarAgent } from '../navigation/AvatarAgent';
import { RouteMesh } from '../../components/3d/RouteMesh';

export const CampusCanvas: React.FC = () => {
  return (
    <div className="w-full h-full relative select-none">
      <Canvas
        shadows
        camera={{ position: [0, 65, 115], fov: 45, near: 0.5, far: 500 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
        }}
      >
        <Suspense fallback={null}>
          <CampusSky />
          <CampusCameraRig />
          <CampusTerrain />
          <CampusBuildings />
          <CampusFountain />
          <CampusNature />
          <CampusStreetFurniture />
          <CampusStudents />
          <RouteMesh explodeFactor={0} />
          <AvatarAgent />
        </Suspense>
      </Canvas>
    </div>
  );
};
