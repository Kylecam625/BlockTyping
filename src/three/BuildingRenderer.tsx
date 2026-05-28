import { useMemo } from "react";
import type {
  BuildingBlueprint,
  MaterialKey,
  RevealEvent,
  VoxelBlock,
} from "../game/types";
import { AnimatedBlock } from "./AnimatedBlock";
import { blockToWorld } from "./Materials";
import { InstancedBlockLayer } from "./InstancedBlockLayer";

interface BuildingRendererProps {
  building: BuildingBlueprint;
  revealedBlockCount: number;
  activeReveals: RevealEvent[];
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

export function BuildingRenderer({
  building,
  revealedBlockCount,
  activeReveals,
  reducedMotion,
}: BuildingRendererProps) {
  const activeSet = useMemo(
    () => new Set(activeReveals.map((event) => event.blockIndex)),
    [activeReveals],
  );
  const completedBlocks = useMemo(
    () =>
      building.blocks
        .slice(0, revealedBlockCount)
        .filter((_, index) => !activeSet.has(index)),
    [activeSet, building.blocks, revealedBlockCount],
  );
  const groupedBlocks = useMemo(
    () => groupBlocksByMaterial(completedBlocks),
    [completedBlocks],
  );

  const visibleActiveReveals = activeReveals.filter(
    (event) => event.blockIndex < revealedBlockCount && building.blocks[event.blockIndex],
  );

  return (
    <group position={[-0.85, 0.1, -0.95]}>
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <boxGeometry args={[building.size.x * 0.44, 0.05, building.size.z * 0.44]} />
        <meshStandardMaterial
          color="#13352f"
          emissive="#0b7f70"
          emissiveIntensity={0.18}
          transparent
          opacity={0.32}
        />
      </mesh>

      {Object.entries(groupedBlocks).map(([materialKey, blocks]) => (
        <InstancedBlockLayer
          key={materialKey}
          blocks={blocks}
          materialKey={materialKey as MaterialKey}
          size={building.size}
        />
      ))}

      {visibleActiveReveals.map((event) => {
        const block = building.blocks[event.blockIndex];
        const world = blockToWorld(block.position, building.size);

        return (
          <AnimatedBlock
            key={event.id}
            position={[world.x, world.y, world.z]}
            materialKey={block.materialKey}
            createdAt={event.createdAt}
            reducedMotion={reducedMotion}
          />
        );
      })}
    </group>
  );
}
