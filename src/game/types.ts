export type Vec3 = [number, number, number];

export type RevealPhase =
  | "foundation"
  | "floor"
  | "walls"
  | "windows"
  | "roof"
  | "chimney"
  | "decor"
  | "final";

export type MaterialKey =
  | "grass"
  | "grassDark"
  | "grassLight"
  | "dirt"
  | "stone"
  | "cobblestone"
  | "pathStone"
  | "mossStone"
  | "oakPlanks"
  | "oakLog"
  | "barkDark"
  | "darkOak"
  | "plaster"
  | "roofTile"
  | "roofDark"
  | "roofTrim"
  | "glassGlow"
  | "warmWindow"
  | "door"
  | "tallGrass"
  | "flowerRed"
  | "flowerPink"
  | "flowerYellow"
  | "flowerWhite"
  | "flowerBlue"
  | "flowerPurple"
  | "leaf"
  | "leafLight"
  | "leafDark"
  | "water"
  | "reed"
  | "lilyPad"
  | "lantern"
  | "lanternCore"
  | "sunsetGlow"
  | "crop"
  | "snow"
  | "barrel"
  | "crate"
  | "smoke"
  | "awningRed"
  | "awningCream";

export interface VoxelBlock {
  id: string;
  materialKey: MaterialKey;
  position: Vec3;
  properties?: Record<string, string | number | boolean>;
  revealPhase?: RevealPhase;
}

export interface BuildingBlueprint {
  id: string;
  name: string;
  shortName: string;
  description: string;
  style: string;
  size: { x: number; y: number; z: number };
  revenuePerSecond: number;
  residentCount: number;
  blocks: VoxelBlock[];
}

export type SceneId = "sunset" | "rain" | "fireflies" | "snow";

export interface SceneDefinition {
  id: SceneId;
  name: string;
  buttonLabel: string;
  description: string;
  unlockCost: number;
  skyTop: string;
  skyBottom: string;
  fog: string;
  ground: MaterialKey;
  accent: string;
  water: boolean;
  rain: boolean;
  snow: boolean;
  fireflies: boolean;
}

export type TypingMode = "character" | "word" | "line";

export interface RevealEvent {
  id: number;
  blockIndex: number;
  createdAt: number;
}

export interface MaterialDefinition {
  key: MaterialKey;
  color: string;
  roughness: number;
  metalness?: number;
  emissive?: string;
  emissiveIntensity?: number;
  transparent?: boolean;
  opacity?: number;
}
