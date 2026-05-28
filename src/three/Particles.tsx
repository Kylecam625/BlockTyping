import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { Vec3 } from "../game/types";
import { easeOutCubic, seededNoise } from "../utils/math";

interface SparkleBurstProps {
  position: Vec3;
  createdAt: number;
  color?: string;
  reducedMotion: boolean;
}

export function SparkleBurst({
  position,
  createdAt,
  color = "#16d6b8",
  reducedMotion,
}: SparkleBurstProps) {
  const groupRef = useRef<THREE.Group>(null);
  const materialRefs = useRef<THREE.MeshBasicMaterial[]>([]);
  const sparks = useMemo(
    () =>
      Array.from({ length: reducedMotion ? 0 : 8 }, (_, index) => ({
        id: index,
        x: seededNoise(index + position[0] * 19) * 0.42 - 0.21,
        y: seededNoise(index + position[1] * 23) * 0.28 + 0.08,
        z: seededNoise(index + position[2] * 29) * 0.42 - 0.21,
      })),
    [position, reducedMotion],
  );

  useFrame(() => {
    const group = groupRef.current;
    if (!group) {
      return;
    }

    const elapsed = Math.max(0, performance.now() - createdAt);
    const progress = Math.min(1, elapsed / 420);
    const eased = easeOutCubic(progress);

    group.scale.setScalar(0.5 + eased * 1.25);
    group.position.y = position[1] + eased * 0.12;
    materialRefs.current.forEach((material) => {
      material.opacity = Math.max(0, 0.7 - progress);
    });
  });

  if (sparks.length === 0) {
    return null;
  }

  return (
    <group ref={groupRef} position={position}>
      {sparks.map((spark, index) => (
        <mesh key={spark.id} position={[spark.x, spark.y, spark.z]}>
          <sphereGeometry args={[0.025, 6, 6]} />
          <meshBasicMaterial
            ref={(material) => {
              if (material) {
                materialRefs.current[index] = material;
              }
            }}
            color={color}
            transparent
            opacity={0.7}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}
