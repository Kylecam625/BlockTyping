import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { MaterialKey, RevealPhase } from "../src/game/types";

interface NormalizedBlock {
  id: string;
  blockId: string;
  materialKey: MaterialKey;
  position: [number, number, number];
  properties: Record<string, string | number | boolean>;
  revealPhase: RevealPhase;
}

interface NormalizedSchematic {
  id: string;
  name: string;
  type: "schematic";
  source: {
    path: string;
    convertedAt: string;
    parser: string | null;
    bytes: number;
  };
  size: { x: number; y: number; z: number };
  blocks: NormalizedBlock[];
  limitations: string[];
}

const MATERIAL_MAP: Record<string, MaterialKey> = {
  "minecraft:grass_block": "grass",
  "minecraft:grass": "tallGrass",
  "minecraft:tall_grass": "tallGrass",
  "minecraft:dirt": "dirt",
  "minecraft:coarse_dirt": "dirt",
  "minecraft:podzol": "dirt",
  "minecraft:stone": "stone",
  "minecraft:cobblestone": "cobblestone",
  "minecraft:mossy_cobblestone": "mossStone",
  "minecraft:stone_bricks": "pathStone",
  "minecraft:oak_planks": "oakPlanks",
  "minecraft:spruce_planks": "darkOak",
  "minecraft:dark_oak_planks": "darkOak",
  "minecraft:oak_log": "oakLog",
  "minecraft:spruce_log": "barkDark",
  "minecraft:dark_oak_log": "barkDark",
  "minecraft:glass": "warmWindow",
  "minecraft:glass_pane": "warmWindow",
  "minecraft:yellow_stained_glass": "warmWindow",
  "minecraft:oak_door": "door",
  "minecraft:spruce_door": "door",
  "minecraft:lantern": "lanternCore",
  "minecraft:torch": "lanternCore",
  "minecraft:water": "water",
  "minecraft:lily_pad": "lilyPad",
  "minecraft:wheat": "crop",
  "minecraft:poppy": "flowerRed",
  "minecraft:red_tulip": "flowerRed",
  "minecraft:pink_tulip": "flowerPink",
  "minecraft:dandelion": "flowerYellow",
  "minecraft:oxeye_daisy": "flowerWhite",
  "minecraft:blue_orchid": "flowerBlue",
  "minecraft:allium": "flowerPurple",
  "minecraft:oak_leaves": "leaf",
  "minecraft:spruce_leaves": "leafDark",
  "minecraft:azalea_leaves": "leafLight",
  "minecraft:snow": "snow",
  "minecraft:snow_block": "snow",
  "minecraft:barrel": "barrel",
};

function usage() {
  console.log(
    "Usage: npm run convert:schematics -- assets/schematics/input.schem output-id",
  );
  console.log("Only local source paths are supported. Remote URLs are rejected.");
}

function titleFromId(id: string) {
  return id
    .split("-")
    .filter(Boolean)
    .map((part) => part.slice(0, 1).toUpperCase() + part.slice(1))
    .join(" ");
}

function assertLocalPath(sourceArg: string) {
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(sourceArg)) {
    throw new Error("Remote schematic URLs are not supported. Download and review the file locally first.");
  }

  return path.resolve(sourceArg);
}

function mapBlockIdToMaterial(blockId: string): MaterialKey {
  const direct = MATERIAL_MAP[blockId];

  if (direct) {
    return direct;
  }

  if (blockId.includes("stair") || blockId.includes("slab")) {
    return blockId.includes("stone") || blockId.includes("brick") ? "pathStone" : "roofTile";
  }

  if (blockId.includes("log") || blockId.includes("wood")) {
    return "oakLog";
  }

  if (blockId.includes("plank")) {
    return "oakPlanks";
  }

  if (blockId.includes("glass")) {
    return "warmWindow";
  }

  if (blockId.includes("flower")) {
    return "flowerYellow";
  }

  if (blockId.includes("leaf") || blockId.includes("leaves")) {
    return "leaf";
  }

  if (blockId.includes("roof") || blockId.includes("tile")) {
    return "roofTile";
  }

  return "stone";
}

function guessRevealPhase(
  blockId: string,
  materialKey: MaterialKey,
  y: number,
): RevealPhase {
  if (
    y <= 0 ||
    materialKey === "stone" ||
    materialKey === "cobblestone" ||
    materialKey === "pathStone" ||
    materialKey === "mossStone" ||
    materialKey === "dirt" ||
    materialKey === "grass" ||
    materialKey === "snow"
  ) {
    return "foundation";
  }

  if (materialKey === "oakPlanks" && y <= 1) {
    return "floor";
  }

  if (
    materialKey === "warmWindow" ||
    materialKey === "glassGlow" ||
    materialKey === "door" ||
    blockId.includes("door") ||
    blockId.includes("glass")
  ) {
    return "windows";
  }

  if (
    materialKey === "roofTile" ||
    materialKey === "roofDark" ||
    materialKey === "roofTrim" ||
    blockId.includes("stair") ||
    blockId.includes("slab")
  ) {
    return "roof";
  }

  if (blockId.includes("chimney")) {
    return "chimney";
  }

  if (
    materialKey === "lanternCore" ||
    materialKey === "sunsetGlow" ||
    materialKey === "smoke"
  ) {
    return "final";
  }

  if (
    materialKey.startsWith("flower") ||
    materialKey === "leaf" ||
    materialKey === "leafLight" ||
    materialKey === "leafDark" ||
    materialKey === "reed" ||
    materialKey === "lilyPad" ||
    materialKey === "barrel" ||
    materialKey === "crate"
  ) {
    return "decor";
  }

  return "walls";
}

async function loadOptionalParser() {
  try {
    await import("prismarine-schematic");
    return "prismarine-schematic";
  } catch {
    try {
      await import("schematicjs");
      return "schematicjs";
    } catch {
      return null;
    }
  }
}

function emptyNormalized(
  id: string,
  sourcePath: string,
  bytes: number,
  parser: string | null,
): NormalizedSchematic {
  return {
    id,
    name: titleFromId(id),
    type: "schematic",
    source: {
      path: path.relative(process.cwd(), sourcePath),
      convertedAt: new Date().toISOString(),
      parser,
      bytes,
    },
    size: { x: 0, y: 0, z: 0 },
    blocks: [],
    limitations: [
      parser
        ? "Parser package was detected, but block iteration is intentionally left as an integration scaffold."
        : "No optional schematic parser package is installed.",
      "Review creator license before committing generated data.",
      "Map parser block records through mapBlockIdToMaterial() and guessRevealPhase().",
    ],
  };
}

async function main() {
  const [, , sourceArg, idArg] = process.argv;

  if (!sourceArg || !idArg) {
    usage();
    process.exitCode = 1;
    return;
  }

  const sourcePath = assertLocalPath(sourceArg);
  const outputDir = path.resolve("src/data/generated");
  const outputPath = path.join(outputDir, `${idArg}.json`);
  const sourceBuffer = await readFile(sourcePath);
  const parser = await loadOptionalParser();
  const normalized = emptyNormalized(
    idArg,
    sourcePath,
    sourceBuffer.byteLength,
    parser,
  );

  await mkdir(outputDir, { recursive: true });
  await writeFile(outputPath, `${JSON.stringify(normalized, null, 2)}\n`, "utf8");

  if (!parser) {
    console.warn(
      "No optional parser installed. Wrote a normalized scaffold with documented limitations.",
    );
  } else {
    console.warn(
      `Detected ${parser}, but parser-specific block iteration is still a scaffold.`,
    );
  }

  console.log(`Wrote ${path.relative(process.cwd(), outputPath)}`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
