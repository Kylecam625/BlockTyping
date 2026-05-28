import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { MaterialKey, VoxelBlock } from "../game/types";
import {
  BLOCK_SIZE,
  blockToWorld,
  materialColor,
  standardMaterialProps,
} from "./Materials";

interface InstancedBlockLayerProps {
  blocks: VoxelBlock[];
  materialKey: MaterialKey;
  size: { x: number; y: number; z: number };
  opacity?: number;
  castShadow?: boolean;
  receiveShadow?: boolean;
}

const dummy = new THREE.Object3D();

export function InstancedBlockLayer({
  blocks,
  materialKey,
  size,
  opacity,
  castShadow = true,
  receiveShadow = true,
}: InstancedBlockLayerProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const materialProps = useMemo(
    () => standardMaterialProps(materialKey),
    [materialKey],
  );

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) {
      return;
    }

    blocks.forEach((block, index) => {
      const world = blockToWorld(block.position, size);
      dummy.position.copy(world);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(0.96);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
      mesh.setColorAt(index, materialColor(materialKey, index + world.x * 11));
    });

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
  }, [blocks, materialKey, size]);

  if (blocks.length === 0) {
    return null;
  }

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, blocks.length]}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
      frustumCulled={false}
    >
      <boxGeometry args={[BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE]} />
      <meshStandardMaterial
        {...materialProps}
        vertexColors
        transparent={materialProps.transparent || opacity !== undefined}
        opacity={opacity ?? materialProps.opacity}
      />
    </instancedMesh>
  );
}
