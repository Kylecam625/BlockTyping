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
  const sparkleColor =
    materialKey === "lantern" ||
    materialKey === "lanternCore" ||
    materialKey === "warmWindow" ||
    materialKey === "glassGlow"
      ? "#ffd36a"
      : materialKey.startsWith("flower")
        ? "#f7d37a"
        : "#16d6b8";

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
    const progress = Math.min(1, Math.max(0, elapsed / 430));
    const eased = easeOutCubic(progress);
    const settle = easeOutBack(progress);
    const startY = position[1] - 0.46;
    const squash = Math.sin(progress * Math.PI) * 0.08;

    mesh.position.set(
      position[0],
      startY + (position[1] - startY) * eased + Math.sin(progress * Math.PI) * 0.055,
      position[2],
    );
    mesh.rotation.set((1 - eased) * 0.08, (1 - eased) * 0.22, 0);
    mesh.scale.set(
      Math.max(0.001, settle * (1 + squash * 0.55)),
      Math.max(0.001, settle * (1 - squash)),
      Math.max(0.001, settle * (1 + squash * 0.55)),
    );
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
        color={sparkleColor}
        reducedMotion={reducedMotion}
      />
    </>
  );
}
