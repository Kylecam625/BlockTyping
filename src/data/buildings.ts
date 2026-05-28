import { orderBlocks } from "../game/buildOrder";
import type {
  BuildingBlueprint,
  MaterialKey,
  RevealPhase,
  VoxelBlock,
} from "../game/types";

type BlueprintDraft = Omit<BuildingBlueprint, "blocks"> & {
  blocks: VoxelBlock[];
};

function createBlockFactory(prefix: string) {
  let count = 0;
  const blocks: VoxelBlock[] = [];

  const add = (
    materialKey: MaterialKey,
    x: number,
    y: number,
    z: number,
    revealPhase: RevealPhase,
  ) => {
    blocks.push({
      id: `${prefix}-${count++}`,
      materialKey,
      position: [x, y, z],
      revealPhase,
    });
  };

  const box = (
    materialKey: MaterialKey,
    from: [number, number, number],
    to: [number, number, number],
    revealPhase: RevealPhase,
  ) => {
    for (let x = from[0]; x <= to[0]; x += 1) {
      for (let y = from[1]; y <= to[1]; y += 1) {
        for (let z = from[2]; z <= to[2]; z += 1) {
          add(materialKey, x, y, z, revealPhase);
        }
      }
    }
  };

  const hollowBox = (
    materialKey: MaterialKey,
    from: [number, number, number],
    to: [number, number, number],
    revealPhase: RevealPhase,
  ) => {
    for (let x = from[0]; x <= to[0]; x += 1) {
      for (let y = from[1]; y <= to[1]; y += 1) {
        for (let z = from[2]; z <= to[2]; z += 1) {
          const isWall =
            x === from[0] || x === to[0] || z === from[2] || z === to[2];
          if (isWall) {
            add(materialKey, x, y, z, revealPhase);
          }
        }
      }
    }
  };

  const fence = (
    materialKey: MaterialKey,
    fromX: number,
    toX: number,
    z: number,
    y: number,
    revealPhase: RevealPhase,
  ) => {
    for (let x = fromX; x <= toX; x += 1) {
      if (x % 2 === 0 || x === fromX || x === toX) {
        add(materialKey, x, y, z, revealPhase);
      }
    }
  };

  return { add, box, hollowBox, fence, blocks };
}

type BlockFactory = ReturnType<typeof createBlockFactory>;

function flowerBox(
  b: BlockFactory,
  x: number,
  y: number,
  z: number,
  flower: MaterialKey,
) {
  b.add("darkOak", x, y, z, "decor");
  b.add(flower, x, y + 1, z, "decor");
}

function lanternPost(b: BlockFactory, x: number, z: number, y = 1) {
  b.add("darkOak", x, y, z, "decor");
  b.add("darkOak", x, y + 1, z, "decor");
  b.add("lanternCore", x, y + 2, z, "final");
}

function crateStack(b: BlockFactory, x: number, y: number, z: number) {
  b.add("crate", x, y, z, "decor");
  b.add("barrel", x + 1, y, z, "decor");
}

function chimneySmoke(b: BlockFactory, x: number, y: number, z: number) {
  b.add("smoke", x, y, z, "final");
  b.add("smoke", x, y + 1, z, "final");
  b.add("smoke", x + 1, y + 2, z, "final");
}

function ordered(draft: BlueprintDraft): BuildingBlueprint {
  return {
    ...draft,
    blocks: orderBlocks(draft.blocks),
  };
}

function cozyStarterCottage(): BuildingBlueprint {
  const b = createBlockFactory("cottage");

  b.box("cobblestone", [1, 0, 1], [8, 0, 6], "foundation");
  b.box("oakPlanks", [2, 1, 2], [7, 1, 5], "floor");
  b.hollowBox("plaster", [2, 2, 2], [7, 4, 5], "walls");
  b.box("oakLog", [2, 2, 2], [2, 4, 2], "walls");
  b.box("oakLog", [7, 2, 2], [7, 4, 2], "walls");
  b.box("oakLog", [2, 2, 5], [2, 4, 5], "walls");
  b.box("oakLog", [7, 2, 5], [7, 4, 5], "walls");

  b.add("door", 4, 2, 1, "windows");
  b.add("door", 4, 3, 1, "windows");
  b.add("glassGlow", 2, 3, 3, "windows");
  b.add("glassGlow", 7, 3, 3, "windows");
  b.add("glassGlow", 4, 3, 5, "windows");
  b.add("lantern", 3, 2, 1, "decor");
  b.add("lantern", 5, 2, 1, "decor");

  b.box("roofTile", [1, 5, 1], [8, 5, 6], "roof");
  b.box("roofTile", [2, 6, 2], [7, 6, 5], "roof");
  b.box("roofDark", [3, 7, 3], [6, 7, 4], "roof");
  b.box("roofTrim", [0, 5, 0], [9, 5, 0], "roof");
  b.box("roofTrim", [0, 5, 7], [9, 5, 7], "roof");
  b.box("cobblestone", [6, 8, 4], [6, 10, 4], "chimney");
  b.add("lanternCore", 6, 7, 4, "final");
  chimneySmoke(b, 6, 11, 4);

  b.box("stone", [3, 0, 0], [5, 0, 0], "foundation");
  b.box("pathStone", [3, 0, -2], [5, 0, -1], "foundation");
  flowerBox(b, 1, 1, 3, "flowerRed");
  flowerBox(b, 1, 1, 4, "flowerPink");
  flowerBox(b, 8, 1, 3, "flowerYellow");
  flowerBox(b, 8, 1, 4, "flowerBlue");
  lanternPost(b, 2, 0);
  lanternPost(b, 7, 0);
  crateStack(b, 0, 1, 6);
  b.add("leaf", 0, 1, 1, "decor");
  b.add("leaf", 9, 1, 6, "decor");

  return ordered({
    id: "cozy-starter-cottage",
    name: "Cozy Starter Cottage",
    shortName: "Cottage",
    description:
      "A compact plaster-and-red-roof cottage with flower boxes and a stone chimney.",
    style: "Plaster walls, red roof, warm windows",
    size: { x: 10, y: 11, z: 8 },
    revenuePerSecond: 1.4,
    residentCount: 4,
    blocks: b.blocks,
  });
}

function riversideCabin(): BuildingBlueprint {
  const b = createBlockFactory("cabin");

  b.box("stone", [1, 0, 1], [8, 0, 6], "foundation");
  b.box("water", [0, 0, 8], [10, 0, 11], "decor");
  b.box("oakPlanks", [2, 1, 2], [7, 1, 5], "floor");
  b.hollowBox("oakPlanks", [2, 2, 2], [7, 4, 5], "walls");
  b.box("oakLog", [2, 2, 2], [2, 5, 2], "walls");
  b.box("oakLog", [7, 2, 2], [7, 5, 2], "walls");
  b.box("oakLog", [2, 2, 5], [2, 5, 5], "walls");
  b.box("oakLog", [7, 2, 5], [7, 5, 5], "walls");
  b.add("door", 4, 2, 6, "windows");
  b.add("door", 4, 3, 6, "windows");
  b.add("glassGlow", 2, 3, 3, "windows");
  b.add("glassGlow", 7, 3, 3, "windows");
  b.add("glassGlow", 5, 3, 2, "windows");

  b.box("roofDark", [1, 5, 1], [8, 5, 6], "roof");
  b.box("roofTile", [2, 6, 2], [7, 6, 5], "roof");
  b.box("roofDark", [3, 7, 3], [6, 7, 4], "roof");
  b.box("roofTrim", [0, 5, 0], [9, 5, 0], "roof");
  b.box("roofTrim", [0, 5, 7], [9, 5, 7], "roof");
  b.box("cobblestone", [7, 6, 5], [7, 8, 5], "chimney");
  chimneySmoke(b, 7, 9, 5);

  b.box("oakPlanks", [3, 1, 6], [5, 1, 10], "foundation");
  b.add("oakLog", 3, 0, 7, "foundation");
  b.add("oakLog", 5, 0, 7, "foundation");
  b.add("oakLog", 3, 0, 10, "foundation");
  b.add("oakLog", 5, 0, 10, "foundation");
  b.add("lanternCore", 2, 2, 6, "final");
  b.add("lanternCore", 6, 2, 6, "final");
  b.add("reed", 1, 1, 8, "decor");
  b.add("reed", 8, 1, 8, "decor");
  flowerBox(b, 1, 1, 3, "flowerYellow");
  flowerBox(b, 8, 1, 3, "flowerWhite");
  crateStack(b, 7, 1, 9);
  b.add("leaf", 9, 1, 2, "decor");

  return ordered({
    id: "riverside-cabin",
    name: "Riverside Cabin",
    shortName: "Cabin",
    description: "A wooden cabin with a little dock, lanterns, and water-side details.",
    style: "Log posts, dock boards, river glow",
    size: { x: 11, y: 8, z: 12 },
    revenuePerSecond: 2.1,
    residentCount: 5,
    blocks: b.blocks,
  });
}

function gardenCottage(): BuildingBlueprint {
  const b = createBlockFactory("garden");

  b.box("cobblestone", [2, 0, 2], [8, 0, 7], "foundation");
  b.box("oakPlanks", [3, 1, 3], [7, 1, 6], "floor");
  b.hollowBox("plaster", [3, 2, 3], [7, 4, 6], "walls");
  b.box("oakLog", [3, 2, 3], [3, 4, 3], "walls");
  b.box("oakLog", [7, 2, 3], [7, 4, 3], "walls");
  b.box("oakLog", [3, 2, 6], [3, 4, 6], "walls");
  b.box("oakLog", [7, 2, 6], [7, 4, 6], "walls");
  b.add("door", 5, 2, 2, "windows");
  b.add("door", 5, 3, 2, "windows");
  b.add("glassGlow", 3, 3, 5, "windows");
  b.add("glassGlow", 7, 3, 5, "windows");
  b.box("roofTile", [2, 5, 2], [8, 5, 7], "roof");
  b.box("roofTile", [3, 6, 3], [7, 6, 6], "roof");
  b.box("roofDark", [4, 7, 4], [6, 7, 5], "roof");
  b.box("roofTrim", [1, 5, 1], [9, 5, 1], "roof");
  b.box("roofTrim", [1, 5, 8], [9, 5, 8], "roof");

  b.box("stone", [4, 0, 0], [6, 0, 1], "foundation");
  b.box("pathStone", [4, 0, -2], [6, 0, -1], "foundation");
  b.fence("darkOak", 0, 10, 9, 1, "decor");
  b.fence("darkOak", 0, 10, 0, 1, "decor");
  for (let z = 1; z <= 8; z += 2) {
    b.add("darkOak", 0, 1, z, "decor");
    b.add("darkOak", 10, 1, z, "decor");
  }

  for (let x = 1; x <= 9; x += 2) {
    b.add(x % 4 === 1 ? "flowerPink" : "flowerYellow", x, 1, 8, "decor");
    b.add(x % 4 === 1 ? "flowerRed" : "flowerPink", x, 1, 1, "decor");
  }
  b.box("oakPlanks", [1, 1, 5], [2, 1, 5], "decor");
  b.add("lanternCore", 8, 2, 1, "final");
  lanternPost(b, 2, 1);
  flowerBox(b, 3, 1, 2, "flowerBlue");
  flowerBox(b, 7, 1, 2, "flowerPurple");
  b.add("warmWindow", 5, 3, 6, "windows");

  return ordered({
    id: "garden-cottage",
    name: "Garden Cottage",
    shortName: "Garden",
    description: "A cottage wrapped in a fenced garden with flowers and a small bench.",
    style: "Garden fence, flowers, warm porch",
    size: { x: 11, y: 8, z: 10 },
    revenuePerSecond: 2.4,
    residentCount: 7,
    blocks: b.blocks,
  });
}

function tinyMarketStall(): BuildingBlueprint {
  const b = createBlockFactory("market");

  b.box("stone", [1, 0, 1], [9, 0, 6], "foundation");
  b.box("oakPlanks", [2, 1, 2], [8, 1, 5], "floor");
  b.box("oakLog", [2, 2, 2], [2, 5, 2], "walls");
  b.box("oakLog", [8, 2, 2], [8, 5, 2], "walls");
  b.box("oakLog", [2, 2, 5], [2, 5, 5], "walls");
  b.box("oakLog", [8, 2, 5], [8, 5, 5], "walls");
  b.box("oakPlanks", [3, 2, 5], [7, 3, 5], "walls");
  b.box("oakPlanks", [3, 2, 2], [7, 2, 2], "walls");
  b.add("glassGlow", 4, 3, 5, "windows");
  b.add("glassGlow", 6, 3, 5, "windows");

  for (let x = 1; x <= 9; x += 1) {
    const material = x % 2 === 0 ? "awningCream" : "awningRed";
    b.add(material, x, 5, 1, "roof");
    b.add(material, x, 5, 2, "roof");
    b.add(material, x, 5, 3, "roof");
    b.add(material, x, 5, 4, "roof");
    b.add(material, x, 5, 5, "roof");
    b.add(material, x, 5, 6, "roof");
  }
  b.box("roofDark", [2, 6, 2], [8, 6, 5], "roof");
  b.box("roofTrim", [1, 5, 0], [9, 5, 0], "roof");
  b.box("roofTrim", [1, 5, 7], [9, 5, 7], "roof");

  b.box("oakPlanks", [3, 2, 0], [7, 2, 0], "decor");
  b.add("lanternCore", 2, 3, 1, "final");
  b.add("lanternCore", 8, 3, 1, "final");
  b.box("oakPlanks", [0, 1, 3], [1, 2, 4], "decor");
  b.box("oakPlanks", [9, 1, 3], [10, 2, 4], "decor");
  crateStack(b, 0, 1, 1);
  crateStack(b, 9, 1, 6);
  b.add("warmWindow", 5, 3, 2, "windows");
  b.add("flowerRed", 3, 3, 0, "decor");
  b.add("flowerYellow", 5, 3, 0, "decor");
  b.add("flowerPink", 7, 3, 0, "decor");

  return ordered({
    id: "tiny-market-stall",
    name: "Tiny Market Stall",
    shortName: "Market",
    description: "A small shop stall with a striped awning, crates, and lanterns.",
    style: "Striped awning, crates, cozy counter",
    size: { x: 11, y: 7, z: 7 },
    revenuePerSecond: 3.2,
    residentCount: 2,
    blocks: b.blocks,
  });
}

function windmillFarmhouse(): BuildingBlueprint {
  const b = createBlockFactory("windmill");

  b.box("cobblestone", [1, 0, 2], [8, 0, 7], "foundation");
  b.box("oakPlanks", [2, 1, 3], [7, 1, 6], "floor");
  b.hollowBox("plaster", [2, 2, 3], [7, 4, 6], "walls");
  b.box("oakLog", [2, 2, 3], [2, 4, 3], "walls");
  b.box("oakLog", [7, 2, 3], [7, 4, 3], "walls");
  b.box("oakLog", [2, 2, 6], [2, 4, 6], "walls");
  b.box("oakLog", [7, 2, 6], [7, 4, 6], "walls");
  b.add("door", 4, 2, 2, "windows");
  b.add("door", 4, 3, 2, "windows");
  b.add("glassGlow", 2, 3, 5, "windows");
  b.add("glassGlow", 7, 3, 5, "windows");
  b.box("roofTile", [1, 5, 2], [8, 5, 7], "roof");
  b.box("roofTile", [2, 6, 3], [7, 6, 6], "roof");
  b.box("roofTrim", [0, 5, 1], [9, 5, 1], "roof");
  b.box("roofTrim", [0, 5, 8], [9, 5, 8], "roof");

  b.box("cobblestone", [9, 1, 3], [11, 5, 5], "walls");
  b.box("roofDark", [9, 6, 3], [11, 6, 5], "roof");
  b.add("oakLog", 10, 7, 4, "roof");
  b.add("roofTrim", 10, 9, 4, "final");
  b.add("roofTrim", 10, 8, 4, "final");
  b.add("roofTrim", 10, 6, 4, "final");
  b.add("roofTrim", 10, 5, 4, "final");
  b.add("roofTrim", 8, 7, 4, "final");
  b.add("roofTrim", 9, 7, 4, "final");
  b.add("roofTrim", 11, 7, 4, "final");
  b.add("roofTrim", 12, 7, 4, "final");
  b.add("oakPlanks", 10, 7, 3, "final");
  b.add("oakPlanks", 10, 7, 5, "final");

  b.box("crop", [0, 1, 8], [4, 1, 10], "decor");
  b.box("dirt", [0, 0, 8], [4, 0, 10], "foundation");
  b.box("pathStone", [3, 0, 0], [5, 0, 1], "foundation");
  b.add("lanternCore", 6, 2, 2, "final");
  crateStack(b, 5, 1, 9);
  b.add("flowerYellow", 8, 1, 8, "decor");
  b.add("flowerRed", 8, 1, 9, "decor");

  return ordered({
    id: "windmill-farmhouse",
    name: "Windmill Farmhouse",
    shortName: "Windmill",
    description:
      "A farmhouse with a small windmill tower, crop patches, and warm windows.",
    style: "Farmhouse, crops, windmill tower",
    size: { x: 12, y: 9, z: 11 },
    revenuePerSecond: 3.8,
    residentCount: 9,
    blocks: b.blocks,
  });
}

function lanternBookshop(): BuildingBlueprint {
  const b = createBlockFactory("bookshop");

  b.box("cobblestone", [1, 0, 1], [9, 0, 7], "foundation");
  b.box("pathStone", [4, 0, -2], [6, 0, 0], "foundation");
  b.box("oakPlanks", [2, 1, 2], [8, 1, 6], "floor");
  b.hollowBox("plaster", [2, 2, 2], [8, 5, 6], "walls");
  b.box("oakLog", [2, 2, 2], [2, 6, 2], "walls");
  b.box("oakLog", [8, 2, 2], [8, 6, 2], "walls");
  b.box("oakLog", [2, 2, 6], [2, 6, 6], "walls");
  b.box("oakLog", [8, 2, 6], [8, 6, 6], "walls");
  b.add("door", 5, 2, 1, "windows");
  b.add("door", 5, 3, 1, "windows");
  b.add("warmWindow", 3, 3, 1, "windows");
  b.add("warmWindow", 7, 3, 1, "windows");
  b.add("warmWindow", 2, 4, 4, "windows");
  b.add("warmWindow", 8, 4, 4, "windows");
  b.box("roofDark", [1, 6, 1], [9, 6, 7], "roof");
  b.box("roofTile", [2, 7, 2], [8, 7, 6], "roof");
  b.box("roofDark", [3, 8, 3], [7, 8, 5], "roof");
  b.box("roofTrim", [0, 6, 0], [10, 6, 0], "roof");
  b.box("roofTrim", [0, 6, 8], [10, 6, 8], "roof");
  b.box("darkOak", [3, 2, 6], [7, 3, 6], "decor");
  b.add("glassGlow", 5, 4, 6, "windows");
  lanternPost(b, 2, 0);
  lanternPost(b, 8, 0);
  flowerBox(b, 1, 1, 4, "flowerPurple");
  flowerBox(b, 9, 1, 4, "flowerBlue");
  crateStack(b, 0, 1, 7);
  b.box("cobblestone", [8, 8, 5], [8, 10, 5], "chimney");
  chimneySmoke(b, 8, 11, 5);

  return ordered({
    id: "lantern-bookshop",
    name: "Lantern Bookshop",
    shortName: "Bookshop",
    description:
      "A narrow evening bookshop with glowing display windows and lantern posts.",
    style: "Warm windows, stacked shelves, dark roof trim",
    size: { x: 11, y: 13, z: 9 },
    revenuePerSecond: 4.5,
    residentCount: 6,
    blocks: b.blocks,
  });
}

function flowerBakery(): BuildingBlueprint {
  const b = createBlockFactory("bakery");

  b.box("cobblestone", [1, 0, 2], [10, 0, 8], "foundation");
  b.box("pathStone", [4, 0, 0], [7, 0, 1], "foundation");
  b.box("oakPlanks", [2, 1, 3], [9, 1, 7], "floor");
  b.hollowBox("plaster", [2, 2, 3], [9, 5, 7], "walls");
  b.box("oakLog", [2, 2, 3], [2, 5, 3], "walls");
  b.box("oakLog", [9, 2, 3], [9, 5, 3], "walls");
  b.box("oakLog", [2, 2, 7], [2, 5, 7], "walls");
  b.box("oakLog", [9, 2, 7], [9, 5, 7], "walls");
  b.add("door", 5, 2, 2, "windows");
  b.add("door", 5, 3, 2, "windows");
  b.add("warmWindow", 3, 3, 2, "windows");
  b.add("warmWindow", 8, 3, 2, "windows");
  b.add("warmWindow", 2, 4, 5, "windows");
  b.add("warmWindow", 9, 4, 5, "windows");
  b.box("awningCream", [1, 5, 1], [10, 5, 2], "roof");
  b.box("awningRed", [2, 5, 1], [3, 5, 2], "roof");
  b.box("awningRed", [6, 5, 1], [7, 5, 2], "roof");
  b.box("roofTile", [1, 6, 2], [10, 6, 8], "roof");
  b.box("roofTile", [2, 7, 3], [9, 7, 7], "roof");
  b.box("roofDark", [4, 8, 4], [7, 8, 6], "roof");
  b.box("cobblestone", [8, 9, 6], [8, 11, 6], "chimney");
  chimneySmoke(b, 8, 12, 6);
  for (let x = 1; x <= 10; x += 2) {
    flowerBox(b, x, 1, 9, x % 4 === 1 ? "flowerPink" : "flowerYellow");
  }
  flowerBox(b, 1, 1, 4, "flowerWhite");
  flowerBox(b, 10, 1, 4, "flowerBlue");
  lanternPost(b, 3, 1);
  lanternPost(b, 8, 1);
  crateStack(b, 10, 1, 2);

  return ordered({
    id: "flower-bakery",
    name: "Flower Bakery",
    shortName: "Bakery",
    description:
      "A bright bakery with flower boxes, striped awnings, and a chimney puff.",
    style: "Cream awning, flower boxes, warm oven glow",
    size: { x: 12, y: 14, z: 10 },
    revenuePerSecond: 5.1,
    residentCount: 8,
    blocks: b.blocks,
  });
}

function lakesideMill(): BuildingBlueprint {
  const b = createBlockFactory("mill");

  b.box("mossStone", [1, 0, 2], [9, 0, 8], "foundation");
  b.box("water", [0, 0, 9], [11, 0, 11], "decor");
  b.box("pathStone", [4, 0, 0], [6, 0, 1], "foundation");
  b.box("oakPlanks", [2, 1, 3], [8, 1, 7], "floor");
  b.hollowBox("oakPlanks", [2, 2, 3], [8, 5, 7], "walls");
  b.box("oakLog", [2, 2, 3], [2, 6, 3], "walls");
  b.box("oakLog", [8, 2, 3], [8, 6, 3], "walls");
  b.box("oakLog", [2, 2, 7], [2, 6, 7], "walls");
  b.box("oakLog", [8, 2, 7], [8, 6, 7], "walls");
  b.add("door", 5, 2, 2, "windows");
  b.add("door", 5, 3, 2, "windows");
  b.add("warmWindow", 2, 3, 5, "windows");
  b.add("warmWindow", 8, 3, 5, "windows");
  b.box("roofDark", [1, 6, 2], [9, 6, 8], "roof");
  b.box("roofTile", [2, 7, 3], [8, 7, 7], "roof");
  b.box("roofDark", [3, 8, 4], [7, 8, 6], "roof");
  b.box("oakPlanks", [9, 2, 5], [11, 4, 5], "decor");
  b.add("roofTrim", 10, 5, 5, "final");
  b.add("roofTrim", 10, 3, 5, "final");
  b.add("roofTrim", 9, 4, 5, "final");
  b.add("roofTrim", 11, 4, 5, "final");
  b.add("roofTrim", 10, 4, 4, "final");
  b.add("roofTrim", 10, 4, 6, "final");
  b.add("reed", 1, 1, 9, "decor");
  b.add("reed", 3, 1, 9, "decor");
  b.add("lilyPad", 6, 1, 10, "decor");
  b.add("lilyPad", 9, 1, 10, "decor");
  lanternPost(b, 3, 1);
  crateStack(b, 8, 1, 9);

  return ordered({
    id: "lakeside-mill",
    name: "Lakeside Mill",
    shortName: "Mill",
    description:
      "A water-side timber mill with reeds, a tiny wheel, and lakeside lanterns.",
    style: "Timber walls, mossy foundation, water wheel",
    size: { x: 12, y: 9, z: 12 },
    revenuePerSecond: 6.2,
    residentCount: 10,
    blocks: b.blocks,
  });
}

export const BUILDINGS: BuildingBlueprint[] = [
  cozyStarterCottage(),
  riversideCabin(),
  gardenCottage(),
  tinyMarketStall(),
  windmillFarmhouse(),
  lanternBookshop(),
  flowerBakery(),
  lakesideMill(),
];
