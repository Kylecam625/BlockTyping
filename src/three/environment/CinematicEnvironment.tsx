import { Sparkles } from "@react-three/drei";
import { useMemo } from "react";
import type { MaterialKey, SceneDefinition, VoxelBlock } from "../../game/types";
import { InstancedBlockLayer } from "../InstancedBlockLayer";
import { BackgroundHills } from "./BackgroundHills";
import { generateScenicEnvironment } from "./EnvironmentGenerator";
import { Flora } from "./Flora";
import { ScenicProps } from "./ScenicProps";
import { Sky } from "./Sky";
import { Trees } from "./Trees";
import { Water } from "./Water";

interface CinematicEnvironmentProps {
  scene: SceneDefinition;
  reducedMotion: boolean;
}

function groupBlocksByMaterial(blocks: VoxelBlock[]) {
  return blocks.reduce<Partial<Record<MaterialKey, VoxelBlock[]>>>(
    (groups, block) => {
      groups[block.materialKey] ??= [];
      groups[block.materialKey]?.push(block);
      return groups;
    },
    {},
  );
}

function BlockGroups({
  blocks,
  size,
  receiveShadow = true,
}: {
  blocks: VoxelBlock[];
  size: { x: number; y: number; z: number };
  receiveShadow?: boolean;
}) {
  const groups = useMemo(() => groupBlocksByMaterial(blocks), [blocks]);

  return (
    <>
      {Object.entries(groups).map(([materialKey, materialBlocks]) => (
        <InstancedBlockLayer
          key={materialKey}
          blocks={materialBlocks}
          materialKey={materialKey as MaterialKey}
          size={size}
          castShadow={false}
          receiveShadow={receiveShadow}
        />
      ))}
    </>
  );
}

export function CinematicEnvironment({
  scene,
  reducedMotion,
}: CinematicEnvironmentProps) {
  const environment = useMemo(() => generateScenicEnvironment(scene), [scene]);

  return (
    <group position={[0, -0.34, 0]}>
      <Sky scene={scene} />
      <BackgroundHills hills={environment.hills} />
      <BlockGroups
        blocks={environment.underlay}
        size={environment.size}
        receiveShadow={false}
      />
      <BlockGroups blocks={environment.terrain} size={environment.size} />
      <BlockGroups blocks={environment.pathStones} size={environment.size} />
      <BlockGroups blocks={environment.mossStones} size={environment.size} />
      <Water
        scene={scene}
        water={environment.water}
        reducedMotion={reducedMotion}
      />
      <Trees trees={environment.trees} />
      <Flora flora={environment.flora} />
      <ScenicProps environment={environment} />

      {scene.fireflies && !reducedMotion ? (
        <Sparkles
          count={95}
          scale={[13, 3.5, 10]}
          size={2.25}
          speed={0.22}
          color="#ffd86d"
          opacity={0.58}
          position={[0.2, 1.55, 0.4]}
        />
      ) : null}

      {scene.snow && !reducedMotion ? (
        <Sparkles
          count={105}
          scale={[14, 5.2, 11]}
          size={2.35}
          speed={0.3}
          color="#ffffff"
          opacity={0.64}
          position={[0, 2.55, 0.2]}
        />
      ) : null}

      {scene.rain && !reducedMotion ? (
        <Sparkles
          count={145}
          scale={[14, 4.6, 11]}
          size={1.35}
          speed={0.95}
          color="#9bd2e2"
          opacity={0.48}
          position={[0, 2.3, 0.2]}
        />
      ) : null}
    </group>
  );
}
