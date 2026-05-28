import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import type { SceneDefinition } from "../../game/types";
import type { ScenicWater } from "./EnvironmentGenerator";
import { InstancedPropLayer } from "./InstancedProps";

interface WaterProps {
  scene: SceneDefinition;
  water: ScenicWater | null;
  reducedMotion: boolean;
}

export function Water({ scene, water, reducedMotion }: WaterProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(({ clock }) => {
    if (!water || reducedMotion) {
      return;
    }

    const t = clock.getElapsedTime();
    if (meshRef.current) {
      meshRef.current.position.y = water.position[1] + Math.sin(t * 0.7) * 0.012;
    }
    if (materialRef.current) {
      materialRef.current.opacity = 0.64 + Math.sin(t * 0.42) * 0.04;
    }
  });

  if (!water) {
    return null;
  }

  return (
    <group>
      <mesh
        ref={meshRef}
        rotation-x={-Math.PI / 2}
        position={water.position}
        receiveShadow
      >
        <planeGeometry args={[water.size[0], water.size[1], 18, 18]} />
        <meshStandardMaterial
          ref={materialRef}
          color={scene.rain ? "#205c6d" : "#176778"}
          emissive={scene.fireflies ? "#145d69" : "#0a2d34"}
          emissiveIntensity={scene.fireflies ? 0.28 : 0.14}
          roughness={0.16}
          metalness={0.02}
          transparent
          opacity={0.66}
          depthWrite={false}
        />
      </mesh>
      <InstancedPropLayer instances={water.reeds} materialKey="reed" />
      <InstancedPropLayer instances={water.lilyPads} materialKey="lilyPad" />
    </group>
  );
}
