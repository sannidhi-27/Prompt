import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';

export const CampusNature: React.FC = () => {
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const foliageRef = useRef<THREE.InstancedMesh>(null);

  // Generate tree positions across campus grounds
  const treeTransforms = useMemo(() => {
    const list: { pos: [number, number, number]; scale: number }[] = [];

    // Tree avenues along North-South Road (x = -9 and x = +9, z from -120 to -35)
    for (let z = -120; z <= -35; z += 12) {
      list.push({ pos: [-10, 0, z], scale: 0.9 + Math.sin(z) * 0.2 });
      list.push({ pos: [10, 0, z], scale: 0.9 + Math.cos(z) * 0.2 });
    }

    // Plaza ring trees (radius ~ 36 around center x=0, z=10)
    for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 8) {
      const x = Math.cos(angle) * 36;
      const z = 10 + Math.sin(angle) * 36;
      list.push({ pos: [x, 0, z], scale: 1.1 + Math.sin(angle * 3) * 0.2 });
    }

    // Perimeter grove clusters (North-West, North-East, South-West, South-East)
    const groves = [
      { cx: -125, cz: -90, count: 12 },
      { cx: 125, cz: -90, count: 12 },
      { cx: -130, cz: 80, count: 14 },
      { cx: 130, cz: 80, count: 14 },
      { cx: 0, cz: -140, count: 10 },
    ];

    groves.forEach(({ cx, cz, count }) => {
      for (let i = 0; i < count; i++) {
        const ox = (Math.random() - 0.5) * 30;
        const oz = (Math.random() - 0.5) * 30;
        list.push({ pos: [cx + ox, 0, cz + oz], scale: 0.8 + Math.random() * 0.5 });
      }
    });

    return list;
  }, []);

  const totalTrees = treeTransforms.length;

  useEffect(() => {
    if (!trunkRef.current || !foliageRef.current) return;

    const dummy = new THREE.Object3D();

    treeTransforms.forEach((tree, i) => {
      // Trunk transform
      dummy.position.set(tree.pos[0], tree.scale * 1.5, tree.pos[2]);
      dummy.scale.set(tree.scale, tree.scale, tree.scale);
      dummy.rotation.set(0, Math.random() * Math.PI, 0);
      dummy.updateMatrix();
      trunkRef.current!.setMatrixAt(i, dummy.matrix);

      // Foliage transform (elevated on top of trunk)
      dummy.position.set(tree.pos[0], tree.scale * 4.2, tree.pos[2]);
      dummy.scale.set(tree.scale * 1.4, tree.scale * 1.6, tree.scale * 1.4);
      dummy.updateMatrix();
      foliageRef.current!.setMatrixAt(i, dummy.matrix);
    });

    trunkRef.current.instanceMatrix.needsUpdate = true;
    foliageRef.current.instanceMatrix.needsUpdate = true;
  }, [treeTransforms]);

  return (
    <group>
      {/* Instanced Trunks */}
      <instancedMesh
        ref={trunkRef}
        args={[undefined as any, undefined as any, totalTrees]}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[0.25, 0.4, 3.0, 8]} />
        <meshStandardMaterial color="#451A03" roughness={0.9} />
      </instancedMesh>

      {/* Instanced Foliage Canopies */}
      <instancedMesh
        ref={foliageRef}
        args={[undefined as any, undefined as any, totalTrees]}
        castShadow
        receiveShadow
      >
        <dodecahedronGeometry args={[2.2, 1]} />
        <meshStandardMaterial
          color="#15803D"
          roughness={0.7}
          metalness={0.05}
        />
      </instancedMesh>
    </group>
  );
};
