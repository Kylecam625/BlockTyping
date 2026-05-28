import { MATERIALS } from "../data/materials";
import type { MaterialKey, RevealPhase, VoxelBlock } from "./types";

const PHASE_WEIGHT: Record<RevealPhase, number> = {
  foundation: 0,
  floor: 1,
  walls: 2,
  windows: 3,
  roof: 4,
  chimney: 5,
  decor: 6,
  final: 7,
};

const MATERIAL_PHASE_HINTS: Partial<Record<MaterialKey, RevealPhase>> = {
  grass: "foundation",
  dirt: "foundation",
  stone: "foundation",
  cobblestone: "foundation",
  oakPlanks: "walls",
  oakLog: "walls",
  darkOak: "walls",
  plaster: "walls",
  glassGlow: "windows",
  door: "windows",
  roofTile: "roof",
  roofDark: "roof",
  lantern: "decor",
  flowerRed: "decor",
  flowerPink: "decor",
  flowerYellow: "decor",
  leaf: "decor",
  water: "decor",
  crop: "decor",
  snow: "foundation",
  awningRed: "roof",
  awningCream: "roof",
};

export function getRevealPhase(block: VoxelBlock): RevealPhase {
  return block.revealPhase ?? MATERIAL_PHASE_HINTS[block.materialKey] ?? "walls";
}

export function orderBlocks(blocks: VoxelBlock[]): VoxelBlock[] {
  if (blocks.length === 0) {
    return [];
  }

  const centerX =
    blocks.reduce((sum, block) => sum + block.position[0], 0) / blocks.length;
  const centerZ =
    blocks.reduce((sum, block) => sum + block.position[2], 0) / blocks.length;

  return [...blocks].sort((a, b) => {
    const phaseA = PHASE_WEIGHT[getRevealPhase(a)];
    const phaseB = PHASE_WEIGHT[getRevealPhase(b)];

    if (phaseA !== phaseB) {
      return phaseA - phaseB;
    }

    if (a.position[1] !== b.position[1]) {
      return a.position[1] - b.position[1];
    }

    const distanceA =
      Math.abs(a.position[0] - centerX) + Math.abs(a.position[2] - centerZ);
    const distanceB =
      Math.abs(b.position[0] - centerX) + Math.abs(b.position[2] - centerZ);

    if (distanceA !== distanceB) {
      return distanceA - distanceB;
    }

    const materialA = MATERIALS[a.materialKey]?.key ?? a.materialKey;
    const materialB = MATERIALS[b.materialKey]?.key ?? b.materialKey;
    return materialA.localeCompare(materialB);
  });
}
