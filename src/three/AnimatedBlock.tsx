import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { MaterialKey, Vec3 } from "../game/types";
import { easeOutBack, easeOutCubic } from "../utils/math";
import { BLOCK_SIZE, standardMaterialProps } from "./Materials";
import { SparkleBurst } from "./Particles";

interface AnimatedBlockProps {
  position: Vec3;
  materialKey: MaterialKey;
  createdAt: number;
  reducedMotion: boolean;
}

export function AnimatedBlock({
  position,
  materialKey,
  createdAt,
  reducedMotion,
}: AnimatedBlockProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.MeshStandardMaterial>(null);
  const materialProps = useMemo(
    () => standardMaterialProps(materialKey),
    [materialKey],
  );

  useFrame(() => {
    const mesh = meshRef.current;
    const material = materialRef.current;

    if (!mesh || !material) {
      return;
    }

    if (reducedMotion) {
      mesh.position.set(position[0], position[1], position[2]);
      mesh.scale.setScalar(1);
      material.opacity = materialProps.opacity;
      return;
    }

    const elapsed = performance.now() - createdAt;
    const progress = Math.min(1, Math.max(0, elapsed / 360));
    const eased = easeOutCubic(progress);
    const settle = easeOutBack(progress);
    const startY = position[1] + 0.58;

    mesh.position.set(
      position[0],
      startY + (position[1] - startY) * eased + Math.sin(progress * Math.PI) * 0.05,
      position[2],
    );
    mesh.rotation.y = (1 - eased) * 0.3;
    mesh.scale.setScalar(Math.max(0.001, settle));
    material.opacity = Math.min(materialProps.opacity, 0.18 + eased * 0.82);
  });

  return (
    <>
      <mesh ref={meshRef} castShadow receiveShadow>
        <boxGeometry args={[BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE]} />
        <meshStandardMaterial
          ref={materialRef}
          {...materialProps}
          transparent
          opacity={0}
        />
      </mesh>
      <SparkleBurst
        position={position}
        createdAt={createdAt}
        reducedMotion={reducedMotion}
      />
    </>
  );
}
