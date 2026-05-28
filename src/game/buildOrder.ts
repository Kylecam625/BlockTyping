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
  grassDark: "foundation",
  grassLight: "foundation",
  dirt: "foundation",
  stone: "foundation",
  cobblestone: "foundation",
  pathStone: "foundation",
  mossStone: "foundation",
  oakPlanks: "walls",
  oakLog: "walls",
  barkDark: "walls",
  darkOak: "walls",
  plaster: "walls",
  glassGlow: "windows",
  warmWindow: "windows",
  door: "windows",
  roofTile: "roof",
  roofDark: "roof",
  roofTrim: "roof",
  lantern: "decor",
  lanternCore: "final",
  sunsetGlow: "final",
  tallGrass: "decor",
  flowerRed: "decor",
  flowerPink: "decor",
  flowerYellow: "decor",
  flowerWhite: "decor",
  flowerBlue: "decor",
  flowerPurple: "decor",
  leaf: "decor",
  leafLight: "decor",
  leafDark: "decor",
  water: "decor",
  reed: "decor",
  lilyPad: "decor",
  crop: "decor",
  snow: "foundation",
  barrel: "decor",
  crate: "decor",
  smoke: "final",
  awningRed: "roof",
  awningCream: "roof",
};

const MATERIAL_ORDER_HINTS: Partial<Record<MaterialKey, number>> = {
  pathStone: -3,
  mossStone: -2,
  stone: -1,
  cobblestone: -1,
  oakLog: -2,
  barkDark: -2,
  darkOak: -1,
  oakPlanks: 0,
  plaster: 1,
  door: -1,
  glassGlow: 0,
  warmWindow: 0,
  roofTile: 0,
  roofDark: 1,
  roofTrim: 2,
  flowerRed: 1,
  flowerPink: 1,
  flowerYellow: 1,
  flowerWhite: 1,
  flowerBlue: 1,
  flowerPurple: 1,
  lanternCore: 4,
  sunsetGlow: 5,
  smoke: 6,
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

    const orderA = MATERIAL_ORDER_HINTS[a.materialKey] ?? 0;
    const orderB = MATERIAL_ORDER_HINTS[b.materialKey] ?? 0;

    if (orderA !== orderB) {
      return orderA - orderB;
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
