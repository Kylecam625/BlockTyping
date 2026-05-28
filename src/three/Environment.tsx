import { Sparkles } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";
import type { SceneDefinition, VoxelBlock } from "../game/types";
import { InstancedBlockLayer } from "./InstancedBlockLayer";

const ENV_SIZE = { x: 34, y: 7, z: 24 };

function makeEnvironmentBlocks(scene: SceneDefinition) {
  const grass: VoxelBlock[] = [];
  const dirt: VoxelBlock[] = [];
  const stone: VoxelBlock[] = [];
  const flowers: VoxelBlock[] = [];
  const logs: VoxelBlock[] = [];
  const leaves: VoxelBlock[] = [];
  let id = 0;

  const add = (
    list: VoxelBlock[],
    materialKey: VoxelBlock["materialKey"],
    x: number,
    y: number,
    z: number,
  ) => {
    list.push({
      id: `env-${id++}`,
      materialKey,
      position: [x, y, z],
      revealPhase: "decor",
    });
  };

  for (let x = 0; x < ENV_SIZE.x; x += 1) {
    for (let z = 0; z < ENV_SIZE.z; z += 1) {
      const isWater = scene.water && z > 16 && x > 5 && x < 29;
      const isPath = Math.abs(x - ENV_SIZE.x / 2) < 2 && z > 12;
      const edge = x < 2 || z < 2 || x > ENV_SIZE.x - 3 || z > ENV_SIZE.z - 3;

      if (isWater) {
        continue;
      }

      add(grass, scene.ground, x, 0, z);
      if (edge || (x + z) % 11 === 0) {
        add(dirt, scene.ground === "snow" ? "snow" : "dirt", x, -1, z);
      }
      if (isPath && z % 2 === 0) {
        add(stone, "stone", x, 1, z);
      }
    }
  }

  const treeBases = [
    [5, 5],
    [27, 5],
    [4, 14],
    [30, 13],
    [8, 20],
  ] as const;

  treeBases.forEach(([x, z]) => {
    add(logs, "oakLog", x, 1, z);
    add(logs, "oakLog", x, 2, z);
    for (let ox = -1; ox <= 1; ox += 1) {
      for (let oz = -1; oz <= 1; oz += 1) {
        add(leaves, "leaf", x + ox, 3, z + oz);
      }
    }
    add(leaves, "leaf", x, 4, z);
  });

  for (let i = 0; i < 34; i += 1) {
    const x = (i * 7) % (ENV_SIZE.x - 4) + 2;
    const z = (i * 11) % (ENV_SIZE.z - 5) + 2;
    const materialKey =
      i % 3 === 0 ? "flowerRed" : i % 3 === 1 ? "flowerPink" : "flowerYellow";
    if (z < 16 || !scene.water) {
      add(flowers, materialKey, x, 1, z);
    }
  }

  return { grass, dirt, stone, flowers, logs, leaves };
}

export function EnvironmentScene({ scene }: { scene: SceneDefinition }) {
  const blocks = useMemo(() => makeEnvironmentBlocks(scene), [scene]);

  return (
    <group position={[0, -0.32, 0]}>
      <mesh scale={[42, 42, 42]}>
        <sphereGeometry args={[1, 32, 18]} />
        <meshBasicMaterial color={scene.skyTop} side={THREE.BackSide} />
      </mesh>
      <mesh position={[-4.6, 4.4, -10.5]}>
        <sphereGeometry args={[0.62, 24, 16]} />
        <meshBasicMaterial color="#fff0a8" />
      </mesh>
      <InstancedBlockLayer
        blocks={blocks.dirt}
        materialKey="dirt"
        size={ENV_SIZE}
        castShadow={false}
        receiveShadow={false}
      />
      <InstancedBlockLayer
        blocks={blocks.grass}
        materialKey={scene.ground}
        size={ENV_SIZE}
        castShadow={false}
        receiveShadow={false}
      />
      <InstancedBlockLayer
        blocks={blocks.stone}
        materialKey="stone"
        size={ENV_SIZE}
        castShadow={false}
        receiveShadow={false}
      />
      <InstancedBlockLayer
        blocks={blocks.flowers.filter((block) => block.materialKey === "flowerRed")}
        materialKey="flowerRed"
        size={ENV_SIZE}
        castShadow={false}
        receiveShadow={false}
      />
      <InstancedBlockLayer
        blocks={blocks.flowers.filter((block) => block.materialKey === "flowerPink")}
        materialKey="flowerPink"
        size={ENV_SIZE}
        castShadow={false}
        receiveShadow={false}
      />
      <InstancedBlockLayer
        blocks={blocks.flowers.filter(
          (block) => block.materialKey === "flowerYellow",
        )}
        materialKey="flowerYellow"
        size={ENV_SIZE}
        castShadow={false}
        receiveShadow={false}
      />
      <InstancedBlockLayer
        blocks={blocks.logs}
        materialKey="oakLog"
        size={ENV_SIZE}
        receiveShadow={false}
      />
      <InstancedBlockLayer
        blocks={blocks.leaves}
        materialKey="leaf"
        size={ENV_SIZE}
        receiveShadow={false}
      />

      {scene.water ? (
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.09, 3.15]} receiveShadow>
          <planeGeometry args={[9.2, 3.2, 1, 1]} />
          <meshStandardMaterial
            color="#165c73"
            roughness={0.24}
            metalness={0.05}
            transparent
            opacity={0.78}
          />
        </mesh>
      ) : null}

      {scene.fireflies ? (
        <Sparkles
          count={48}
          scale={[9, 3.2, 8]}
          size={2.8}
          speed={0.22}
          color="#ffd86d"
          opacity={0.6}
          position={[0, 1.25, 0.8]}
        />
      ) : null}

      {scene.snow ? (
        <Sparkles
          count={80}
          scale={[10, 4.5, 9]}
          size={2.6}
          speed={0.35}
          color="#ffffff"
          opacity={0.72}
          position={[0, 2.2, 0.2]}
        />
      ) : null}

      {scene.rain ? (
        <Sparkles
          count={110}
          scale={[10, 4.2, 9]}
          size={1.5}
          speed={0.9}
          color="#9bd2e2"
          opacity={0.55}
          position={[0, 2.15, 0.2]}
        />
      ) : null}
    </group>
  );
}
