import type { MaterialKey, SceneDefinition, Vec3, VoxelBlock } from "../../game/types";
import { seededNoise } from "../../utils/math";
import { BLOCK_SIZE } from "../Materials";

interface ScenicInstance {
  id: string;
  materialKey: MaterialKey;
  position: Vec3;
  scale: Vec3;
  rotationY: number;
  colorSeed: number;
}

export interface ScenicTree {
  id: string;
  position: Vec3;
  trunkHeight: number;
  canopyRadius: number;
  colorSeed: number;
}

export interface ScenicHill {
  id: string;
  position: Vec3;
  scale: Vec3;
  color: string;
}

export interface ScenicWater {
  position: Vec3;
  size: [number, number];
  reeds: ScenicInstance[];
  lilyPads: ScenicInstance[];
}

export interface ScenicEnvironment {
  size: { x: number; y: number; z: number };
  terrain: VoxelBlock[];
  underlay: VoxelBlock[];
  pathStones: VoxelBlock[];
  mossStones: VoxelBlock[];
  fences: ScenicInstance[];
  rocks: ScenicInstance[];
  crates: ScenicInstance[];
  lanterns: ScenicInstance[];
  distantLights: ScenicInstance[];
  flora: {
    grass: ScenicInstance[];
    flowers: ScenicInstance[];
    snowClumps: ScenicInstance[];
  };
  trees: ScenicTree[];
  hills: ScenicHill[];
  water: ScenicWater | null;
}

const ENV_SIZE = { x: 56, y: 8, z: 38 };
const GROUND_TOP = BLOCK_SIZE;
const BUILDING_CLEARING = {
  minX: 21,
  maxX: 35,
  minZ: 13,
  maxZ: 25,
};

function hashSeed(seed: string): number {
  let hash = 2166136261;

  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  return hash >>> 0;
}

function random(seed: number, salt: number): number {
  return seededNoise(seed * 0.001 + salt * 17.13);
}

function randomBetween(seed: number, salt: number, min: number, max: number): number {
  return min + random(seed, salt) * (max - min);
}

function gridToWorld(x: number, y: number, z: number): Vec3 {
  return [
    (x - ENV_SIZE.x / 2 + 0.5) * BLOCK_SIZE,
    y * BLOCK_SIZE + BLOCK_SIZE * 0.5,
    (z - ENV_SIZE.z / 2 + 0.5) * BLOCK_SIZE,
  ];
}

function block(
  id: string,
  materialKey: MaterialKey,
  x: number,
  y: number,
  z: number,
): VoxelBlock {
  return {
    id,
    materialKey,
    position: [x, y, z],
    revealPhase: "decor",
  };
}

function prop(
  id: string,
  materialKey: MaterialKey,
  position: Vec3,
  scale: Vec3,
  rotationY: number,
  colorSeed: number,
): ScenicInstance {
  return { id, materialKey, position, scale, rotationY, colorSeed };
}

function pathCenterX(z: number, sceneSeed: number): number {
  const bend = Math.sin(z * 0.34 + sceneSeed * 0.0001) * 2.25;
  const foregroundPull = Math.max(0, z - 24) * 0.08;
  return ENV_SIZE.x / 2 + bend + foregroundPull;
}

function isInBuildingClearing(x: number, z: number): boolean {
  return (
    x >= BUILDING_CLEARING.minX &&
    x <= BUILDING_CLEARING.maxX &&
    z >= BUILDING_CLEARING.minZ &&
    z <= BUILDING_CLEARING.maxZ
  );
}

function isPath(x: number, z: number, sceneSeed: number): boolean {
  const center = pathCenterX(z, sceneSeed);
  const width = z > 27 ? 2.45 : z > 20 ? 2.05 : 1.45;
  return z >= 18 && Math.abs(x - center) <= width;
}

function isWater(x: number, z: number, scene: SceneDefinition, sceneSeed: number): boolean {
  if (!scene.water) {
    return false;
  }

  const leftPond =
    x < 16 + Math.sin(z * 0.42 + sceneSeed * 0.0003) * 1.4 && z > 21;
  const backRiver =
    z < 6 + Math.sin(x * 0.33 + sceneSeed * 0.0002) * 1.2 && x > 8 && x < 48;

  return leftPond || backRiver;
}

function isPropAllowed(x: number, z: number, scene: SceneDefinition, sceneSeed: number) {
  return !isInBuildingClearing(x, z) && !isPath(x, z, sceneSeed) && !isWater(x, z, scene, sceneSeed);
}

function placeFlora(scene: SceneDefinition, sceneSeed: number) {
  const grass: ScenicInstance[] = [];
  const flowers: ScenicInstance[] = [];
  const snowClumps: ScenicInstance[] = [];
  const flowerKeys: MaterialKey[] = [
    "flowerRed",
    "flowerPink",
    "flowerYellow",
    "flowerWhite",
    "flowerBlue",
    "flowerPurple",
  ];
  const grassTarget = scene.snow ? 120 : 330;
  const flowerTarget = scene.snow ? 44 : 360;

  for (let i = 0; grass.length < grassTarget && i < grassTarget * 5; i += 1) {
    const x = Math.floor(randomBetween(sceneSeed, i + 20, 3, ENV_SIZE.x - 3));
    const z = Math.floor(randomBetween(sceneSeed, i + 240, 4, ENV_SIZE.z - 3));

    if (!isPropAllowed(x, z, scene, sceneSeed)) {
      continue;
    }

    const nearPath = Math.max(0, 4 - Math.abs(x - pathCenterX(z, sceneSeed)));
    const height = randomBetween(sceneSeed, i + 730, 0.12, scene.snow ? 0.2 : 0.36);
    const world = gridToWorld(x, 0, z);
    grass.push(
      prop(
        `grass-${grass.length}`,
        scene.snow ? "snow" : "tallGrass",
        [world[0] + randomBetween(sceneSeed, i + 3000, -0.18, 0.18), GROUND_TOP + height / 2, world[2] + randomBetween(sceneSeed, i + 4000, -0.18, 0.18)],
        [0.035 + nearPath * 0.008, height, 0.035],
        randomBetween(sceneSeed, i + 5000, 0, Math.PI),
        i,
      ),
    );
  }

  for (let i = 0; flowers.length < flowerTarget && i < flowerTarget * 8; i += 1) {
    const cluster = i % 5;
    const clusterX = [18, 23, 33, 38, 14][cluster] + randomBetween(sceneSeed, i + 80, -5, 5);
    const clusterZ = [29, 24, 26, 17, 14][cluster] + randomBetween(sceneSeed, i + 180, -5, 5);
    const x = Math.round(clusterX + randomBetween(sceneSeed, i + 280, -4, 4));
    const z = Math.round(clusterZ + randomBetween(sceneSeed, i + 380, -4, 4));

    if (
      x < 2 ||
      x > ENV_SIZE.x - 3 ||
      z < 2 ||
      z > ENV_SIZE.z - 3 ||
      !isPropAllowed(x, z, scene, sceneSeed)
    ) {
      continue;
    }

    const world = gridToWorld(x, 0, z);
    const flowerKey = flowerKeys[Math.floor(randomBetween(sceneSeed, i + 480, 0, flowerKeys.length))] ?? "flowerYellow";
    flowers.push(
      prop(
        `flower-${flowers.length}`,
        flowerKey,
        [world[0] + randomBetween(sceneSeed, i + 900, -0.16, 0.16), GROUND_TOP + 0.25, world[2] + randomBetween(sceneSeed, i + 1000, -0.16, 0.16)],
        [randomBetween(sceneSeed, i + 1100, 0.13, 0.22), randomBetween(sceneSeed, i + 1200, 0.07, 0.12), randomBetween(sceneSeed, i + 1300, 0.13, 0.22)],
        randomBetween(sceneSeed, i + 1400, 0, Math.PI),
        i + 600,
      ),
    );
  }

  if (!scene.snow) {
    [
      [15, 25, "flowerBlue"],
      [16, 27, "flowerWhite"],
      [17, 29, "flowerYellow"],
      [18, 31, "flowerPink"],
      [38, 23, "flowerPurple"],
      [40, 25, "flowerYellow"],
      [42, 27, "flowerRed"],
      [43, 30, "flowerWhite"],
      [12, 18, "flowerPurple"],
      [44, 18, "flowerBlue"],
    ].forEach(([xValue, zValue, material], index) => {
      const x = Number(xValue);
      const z = Number(zValue);

      if (!isPropAllowed(x, z, scene, sceneSeed)) {
        return;
      }

      const world = gridToWorld(x, 0, z);
      flowers.push(
        prop(
          `hero-flower-${index}`,
          material as MaterialKey,
          [world[0], GROUND_TOP + 0.26, world[2]],
          [0.22, 0.12, 0.22],
          randomBetween(sceneSeed, index + 4500, 0, Math.PI),
          index + 5000,
        ),
      );
    });
  }

  if (scene.snow) {
    for (let i = 0; i < 115; i += 1) {
      const x = Math.floor(randomBetween(sceneSeed, i + 1700, 2, ENV_SIZE.x - 2));
      const z = Math.floor(randomBetween(sceneSeed, i + 1800, 2, ENV_SIZE.z - 2));

      if (!isPropAllowed(x, z, scene, sceneSeed)) {
        continue;
      }

      const world = gridToWorld(x, 0, z);
      snowClumps.push(
        prop(
          `snow-clump-${snowClumps.length}`,
          "snow",
          [world[0], GROUND_TOP + 0.04, world[2]],
          [randomBetween(sceneSeed, i + 1900, 0.22, 0.5), 0.08, randomBetween(sceneSeed, i + 2000, 0.2, 0.48)],
          randomBetween(sceneSeed, i + 2100, 0, Math.PI),
          i + 1000,
        ),
      );
    }
  }

  return { grass, flowers, snowClumps };
}

function placeTrees(scene: SceneDefinition, sceneSeed: number): ScenicTree[] {
  const anchors = [
    [6, 9],
    [11, 15],
    [7, 30],
    [16, 34],
    [42, 8],
    [49, 12],
    [45, 25],
    [51, 32],
    [36, 5],
    [20, 7],
    [13, 23],
    [40, 34],
    [4, 20],
    [52, 21],
  ];

  return anchors
    .map(([baseX, baseZ], index) => {
      const x = Math.round(baseX + randomBetween(sceneSeed, index + 2300, -2, 2));
      const z = Math.round(baseZ + randomBetween(sceneSeed, index + 2400, -2, 2));

      if (!isPropAllowed(x, z, scene, sceneSeed)) {
        return null;
      }

      const world = gridToWorld(x, 0, z);
      return {
        id: `tree-${index}`,
        position: [world[0], GROUND_TOP, world[2]] satisfies Vec3,
        trunkHeight: Math.round(randomBetween(sceneSeed, index + 2500, scene.snow ? 3 : 3.5, scene.snow ? 5 : 6)),
        canopyRadius: randomBetween(sceneSeed, index + 2600, 0.75, 1.05),
        colorSeed: index,
      };
    })
    .filter((tree): tree is ScenicTree => tree !== null)
    .slice(0, 14);
}

function placeWater(scene: SceneDefinition, sceneSeed: number): ScenicWater | null {
  if (!scene.water) {
    return null;
  }

  const reeds: ScenicInstance[] = [];
  const lilyPads: ScenicInstance[] = [];
  const waterWorldA = gridToWorld(1, 0, 22);
  const waterWorldB = gridToWorld(16, 0, ENV_SIZE.z - 2);
  const center: Vec3 = [
    (waterWorldA[0] + waterWorldB[0]) / 2,
    GROUND_TOP - 0.12,
    (waterWorldA[2] + waterWorldB[2]) / 2,
  ];

  for (let i = 0; i < 42; i += 1) {
    const z = Math.floor(randomBetween(sceneSeed, i + 2700, 22, ENV_SIZE.z - 2));
    const x = Math.floor(15 + Math.sin(z * 0.42 + sceneSeed * 0.0003) * 1.4 + randomBetween(sceneSeed, i + 2800, -1, 2));
    const world = gridToWorld(x, 0, z);
    reeds.push(
      prop(
        `reed-${i}`,
        "reed",
        [world[0], GROUND_TOP + randomBetween(sceneSeed, i + 2900, 0.17, 0.3), world[2]],
        [0.035, randomBetween(sceneSeed, i + 3000, 0.32, 0.58), 0.035],
        randomBetween(sceneSeed, i + 3100, 0, Math.PI),
        i,
      ),
    );
  }

  for (let i = 0; i < 16; i += 1) {
    const x = Math.floor(randomBetween(sceneSeed, i + 3200, 3, 13));
    const z = Math.floor(randomBetween(sceneSeed, i + 3300, 25, ENV_SIZE.z - 4));
    const world = gridToWorld(x, 0, z);
    lilyPads.push(
      prop(
        `lily-${i}`,
        "lilyPad",
        [world[0], GROUND_TOP + 0.04, world[2]],
        [randomBetween(sceneSeed, i + 3400, 0.22, 0.38), 0.035, randomBetween(sceneSeed, i + 3500, 0.18, 0.32)],
        randomBetween(sceneSeed, i + 3600, 0, Math.PI),
        i,
      ),
    );
  }

  return {
    position: center,
    size: [
      Math.abs(waterWorldB[0] - waterWorldA[0]) + BLOCK_SIZE,
      Math.abs(waterWorldB[2] - waterWorldA[2]) + BLOCK_SIZE,
    ],
    reeds,
    lilyPads,
  };
}

function placeSmallProps(scene: SceneDefinition, sceneSeed: number) {
  const fences: ScenicInstance[] = [];
  const rocks: ScenicInstance[] = [];
  const crates: ScenicInstance[] = [];
  const lanterns: ScenicInstance[] = [];
  const distantLights: ScenicInstance[] = [];

  for (let z = 18; z < 35; z += 4) {
    const center = pathCenterX(z, sceneSeed);
    [-3.25, 3.25].forEach((offset, side) => {
      const world = gridToWorld(Math.round(center + offset), 0, z);
      if (side === z % 2) {
        lanterns.push(
          prop(
            `path-lantern-${z}-${side}`,
            "lanternCore",
            [world[0], GROUND_TOP + 0.72, world[2]],
            [0.18, 0.22, 0.18],
            0,
            z + side,
          ),
        );
      } else {
        fences.push(
          prop(
            `fence-${z}-${side}`,
            "darkOak",
            [world[0], GROUND_TOP + 0.33, world[2]],
            [0.08, 0.58, 0.08],
            0,
            z + side,
          ),
        );
      }
    });
  }

  for (let i = 0; i < 42; i += 1) {
    const x = Math.floor(randomBetween(sceneSeed, i + 3700, 2, ENV_SIZE.x - 2));
    const z = Math.floor(randomBetween(sceneSeed, i + 3800, 2, ENV_SIZE.z - 2));

    if (!isPropAllowed(x, z, scene, sceneSeed)) {
      continue;
    }

    const world = gridToWorld(x, 0, z);
    rocks.push(
      prop(
        `rock-${rocks.length}`,
        i % 2 === 0 ? "mossStone" : "pathStone",
        [world[0], GROUND_TOP + 0.08, world[2]],
        [randomBetween(sceneSeed, i + 3900, 0.14, 0.32), randomBetween(sceneSeed, i + 4000, 0.08, 0.18), randomBetween(sceneSeed, i + 4100, 0.12, 0.3)],
        randomBetween(sceneSeed, i + 4200, 0, Math.PI),
        i,
      ),
    );
  }

  [
    [18, 18],
    [37, 20],
    [36, 28],
    [20, 27],
    [31, 12],
  ].forEach(([x, z], index) => {
    const world = gridToWorld(x, 0, z);
    crates.push(
      prop(
        `crate-${index}`,
        index % 2 === 0 ? "crate" : "barrel",
        [world[0], GROUND_TOP + 0.22, world[2]],
        [0.32, 0.38, 0.32],
        randomBetween(sceneSeed, index + 4300, 0, Math.PI),
        index,
      ),
    );
  });

  for (let i = 0; i < 12; i += 1) {
    const world = gridToWorld(8 + i * 4, 0, 4 + (i % 2));
    distantLights.push(
      prop(
        `distant-light-${i}`,
        "sunsetGlow",
        [world[0], GROUND_TOP + randomBetween(sceneSeed, i + 4400, 0.35, 0.9), world[2]],
        [0.08, 0.08, 0.08],
        0,
        i,
      ),
    );
  }

  return { fences, rocks, crates, lanterns, distantLights };
}

function placeHills(scene: SceneDefinition): ScenicHill[] {
  const colors = scene.snow
    ? ["#d9edf0", "#b9d2dc", "#7d96a6"]
    : ["#274d3b", "#355f42", "#4f7448", "#233f46"];

  return Array.from({ length: 8 }, (_, index) => ({
    id: `hill-${index}`,
    position: [
      -12.5 + index * 3.55,
      -0.22 + (index % 2) * 0.05,
      -8.8 - (index % 3) * 0.55,
    ],
    scale: [2.8 + (index % 3) * 0.8, 1.2 + (index % 2) * 0.45, 1.2],
    color: colors[index % colors.length] ?? colors[0],
  }));
}

export function generateScenicEnvironment(scene: SceneDefinition): ScenicEnvironment {
  const sceneSeed = hashSeed(scene.id);
  const terrain: VoxelBlock[] = [];
  const underlay: VoxelBlock[] = [];
  const pathStones: VoxelBlock[] = [];
  const mossStones: VoxelBlock[] = [];
  let blockId = 0;

  for (let x = 0; x < ENV_SIZE.x; x += 1) {
    for (let z = 0; z < ENV_SIZE.z; z += 1) {
      if (isWater(x, z, scene, sceneSeed)) {
        if ((x + z) % 3 === 0) {
          underlay.push(block(`env-under-${blockId++}`, "dirt", x, -1, z));
        }
        continue;
      }

      if (isPath(x, z, sceneSeed)) {
        pathStones.push(block(`env-path-${blockId++}`, "pathStone", x, 0, z));
      } else {
        const groundKey: MaterialKey = scene.snow
          ? "snow"
          : random(sceneSeed, x * 91 + z * 13) > 0.68
            ? "grassLight"
            : random(sceneSeed, x * 47 + z * 29) > 0.74
              ? "grassDark"
              : scene.ground;
        terrain.push(block(`env-ground-${blockId++}`, groundKey, x, 0, z));
      }

      if (
        x < 2 ||
        z < 2 ||
        x > ENV_SIZE.x - 3 ||
        z > ENV_SIZE.z - 3 ||
        random(sceneSeed, x * 131 + z * 37) > 0.92
      ) {
        underlay.push(
          block(
            `env-under-${blockId++}`,
            scene.snow ? "snow" : random(sceneSeed, x * 19 + z * 23) > 0.65 ? "mossStone" : "dirt",
            x,
            -1,
            z,
          ),
        );
      }

      if (
        !isInBuildingClearing(x, z) &&
        !isPath(x, z, sceneSeed) &&
        random(sceneSeed, x * 173 + z * 53) > 0.982
      ) {
        mossStones.push(block(`env-moss-${blockId++}`, "mossStone", x, 0, z));
      }
    }
  }

  return {
    size: ENV_SIZE,
    terrain,
    underlay,
    pathStones,
    mossStones,
    flora: placeFlora(scene, sceneSeed),
    trees: placeTrees(scene, sceneSeed),
    hills: placeHills(scene),
    water: placeWater(scene, sceneSeed),
    ...placeSmallProps(scene, sceneSeed),
  };
}

export type { ScenicInstance };
