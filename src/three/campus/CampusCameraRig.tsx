import React, { useRef, useEffect } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { useCampusStore } from '../../store/useCampusStore';
import { campusDataService } from '../../services/campusDataService';

export const CampusCameraRig: React.FC = () => {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const keysPressed = useRef<Set<string>>(new Set());

  const focusedBuildingId = useCampusStore((state) => state.focusedBuildingId);
  const isTopView = useCampusStore((state) => state.isTopView);
  const isCinematicIntro = useCampusStore((state) => state.isCinematicIntro);
  const setCinematicIntro = useCampusStore((state) => state.setCinematicIntro);

  // Keyboard controls for moving across campus (WASD / Arrow Keys / Q / E)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept if user is typing in an input
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }
      keysPressed.current.add(e.code);
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keysPressed.current.delete(e.code);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Listen for custom viewpoint changes (from HUD pills)
  useEffect(() => {
    const handleViewpoint = (e: CustomEvent) => {
      const { pos, target } = e.detail;
      if (!pos || !target) return;

      gsap.to(camera.position, {
        x: pos[0],
        y: pos[1],
        z: pos[2],
        duration: 1.5,
        ease: 'power2.inOut',
      });

      if (controlsRef.current) {
        gsap.to(controlsRef.current.target, {
          x: target[0],
          y: target[1],
          z: target[2],
          duration: 1.5,
          ease: 'power2.inOut',
        });
      }
    };

    window.addEventListener('campus-viewpoint-change' as any, handleViewpoint);
    return () => window.removeEventListener('campus-viewpoint-change' as any, handleViewpoint);
  }, [camera]);

  // Smooth keyboard camera movement in useFrame
  useFrame((_, delta) => {
    if (!controlsRef.current || isCinematicIntro) return;

    const keys = keysPressed.current;
    if (keys.size === 0) return;

    const moveSpeed = (keys.has('ShiftLeft') || keys.has('ShiftRight') ? 90 : 45) * delta;

    // Get forward horizontal direction
    const forward = new THREE.Vector3();
    camera.getWorldDirection(forward);
    forward.y = 0;
    forward.normalize();

    // Right direction
    const right = new THREE.Vector3();
    right.crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

    const deltaMove = new THREE.Vector3(0, 0, 0);

    if (keys.has('KeyW') || keys.has('ArrowUp')) {
      deltaMove.addScaledVector(forward, moveSpeed);
    }
    if (keys.has('KeyS') || keys.has('ArrowDown')) {
      deltaMove.addScaledVector(forward, -moveSpeed);
    }
    if (keys.has('KeyA') || keys.has('ArrowLeft')) {
      deltaMove.addScaledVector(right, -moveSpeed);
    }
    if (keys.has('KeyD') || keys.has('ArrowRight')) {
      deltaMove.addScaledVector(right, moveSpeed);
    }
    if (keys.has('KeyQ')) {
      deltaMove.y += moveSpeed * 0.7;
    }
    if (keys.has('KeyE')) {
      deltaMove.y -= moveSpeed * 0.7;
    }

    if (deltaMove.lengthSq() > 0) {
      camera.position.add(deltaMove);
      controlsRef.current.target.add(deltaMove);
      controlsRef.current.update();
    }
  });

  // Initial cinematic fly-in (matching real campus entrance to overview)
  useEffect(() => {
    if (isCinematicIntro) {
      camera.position.set(0, 14, -135);
      if (controlsRef.current) {
        controlsRef.current.target.set(0, 4, -80);
        controlsRef.current.update();
      }

      const tl = gsap.timeline({
        onComplete: () => {
          setCinematicIntro(false);
        },
      });

      tl.to(camera.position, {
        x: 92,
        y: 88,
        z: 112,
        duration: 3.5,
        ease: 'power3.inOut',
      });

      if (controlsRef.current) {
        tl.to(
          controlsRef.current.target,
          {
            x: 0,
            y: 0,
            z: 0,
            duration: 3.5,
            ease: 'power3.inOut',
          },
          '<'
        );
      }
    }
  }, [isCinematicIntro, camera, setCinematicIntro]);

  // Handle Top-View toggle
  useEffect(() => {
    if (isCinematicIntro) return;

    if (isTopView) {
      gsap.to(camera.position, {
        x: 0,
        y: 160,
        z: 0.1,
        duration: 1.2,
        ease: 'power2.inOut',
      });
      if (controlsRef.current) {
        gsap.to(controlsRef.current.target, {
          x: 0,
          y: 0,
          z: 0,
          duration: 1.2,
          ease: 'power2.inOut',
        });
      }
    } else if (!focusedBuildingId) {
      // Normal overview matching the official AMC isometric view
      gsap.to(camera.position, {
        x: 92,
        y: 88,
        z: 112,
        duration: 1.2,
        ease: 'power2.inOut',
      });
      if (controlsRef.current) {
        gsap.to(controlsRef.current.target, {
          x: 0,
          y: 0,
          z: 0,
          duration: 1.2,
          ease: 'power2.inOut',
        });
      }
    }
  }, [isTopView, isCinematicIntro, camera]);

  // Handle Building Focus Fly-to
  useEffect(() => {
    if (isCinematicIntro || isTopView) return;

    if (focusedBuildingId) {
      const building = campusDataService.getBuildingById(focusedBuildingId);
      if (building) {
        const { x: bx, y: by, z: bz } = building.position;
        const targetPos = new THREE.Vector3(bx, by + 5, bz);
        const camPos = new THREE.Vector3(bx + 25, by + 28, bz + 38);

        gsap.to(camera.position, {
          x: camPos.x,
          y: camPos.y,
          z: camPos.z,
          duration: 1.5,
          ease: 'power2.out',
        });

        if (controlsRef.current) {
          gsap.to(controlsRef.current.target, {
            x: targetPos.x,
            y: targetPos.y,
            z: targetPos.z,
            duration: 1.5,
            ease: 'power2.out',
          });
        }
      }
    }
  }, [focusedBuildingId, isCinematicIntro, isTopView, camera]);

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.06}
      rotateSpeed={0.8}
      panSpeed={1.2}
      screenSpacePanning
      enablePan
      minDistance={15}
      maxDistance={280}
      maxPolarAngle={isTopView ? 0.05 : Math.PI / 2 - 0.02}
      minPolarAngle={0}
    />
  );
};
