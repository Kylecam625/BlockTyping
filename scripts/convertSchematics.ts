import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

interface NormalizedBlock {
  blockId: string;
  materialKey: string;
  position: [number, number, number];
  properties: Record<string, string | number | boolean>;
  revealPhase: "foundation" | "walls" | "roof" | "details";
}

interface NormalizedSchematic {
  id: string;
  name: string;
  type: "schematic";
  size: { x: number; y: number; z: number };
  blocks: NormalizedBlock[];
}

const MATERIAL_MAP: Record<string, string> = {
  "minecraft:grass_block": "grass",
  "minecraft:dirt": "dirt",
  "minecraft:stone": "stone",
  "minecraft:cobblestone": "cobblestone",
  "minecraft:oak_planks": "oakPlanks",
  "minecraft:oak_log": "oakLog",
  "minecraft:dark_oak_planks": "darkOak",
  "minecraft:glass": "glassGlow",
  "minecraft:lantern": "lantern",
  "minecraft:water": "water",
};

function usage() {
  console.log(
    "Usage: npm run convert:schematics -- assets/schematics/input.schem output-id",
  );
}

function guessRevealPhase(blockId: string, y: number): NormalizedBlock["revealPhase"] {
  if (y <= 1 || blockId.includes("stone") || blockId.includes("dirt")) {
    return "foundation";
  }

  if (blockId.includes("roof") || blockId.includes("tile") || blockId.includes("stair")) {
    return "roof";
  }

  if (
    blockId.includes("flower") ||
    blockId.includes("lantern") ||
    blockId.includes("leaf") ||
    blockId.includes("water")
  ) {
    return "details";
  }

  return "walls";
}

async function loadOptionalParser() {
  try {
    return await import("prismarine-schematic");
  } catch {
    try {
      return await import("schematicjs");
    } catch {
      return null;
    }
  }
}

async function main() {
  const [, , sourceArg, idArg] = process.argv;

  if (!sourceArg || !idArg) {
    usage();
    process.exitCode = 1;
    return;
  }

  const sourcePath = path.resolve(sourceArg);
  const outputDir = path.resolve("src/data/generated");
  const outputPath = path.join(outputDir, `${idArg}.json`);
  const sourceBuffer = await readFile(sourcePath);
  const parser = await loadOptionalParser();
  let normalized: NormalizedSchematic;

  if (!parser) {
    normalized = {
      id: idArg,
      name: idArg
        .split("-")
        .map((part) => part.slice(0, 1).toUpperCase() + part.slice(1))
        .join(" "),
      type: "schematic",
      size: { x: 0, y: 0, z: 0 },
      blocks: [],
    };
    console.warn(
      "No optional schematic parser is installed. Wrote an empty normalized scaffold.",
    );
    console.warn(
      "Install prismarine-schematic or SchematicJS locally, then adapt this script to its block iterator API.",
    );
  } else {
    normalized = {
      id: idArg,
      name: idArg,
      type: "schematic",
      size: { x: 0, y: 0, z: 0 },
      blocks: [],
    };
    console.warn(
      `Loaded parser package, but parser-specific block iteration is intentionally left as a scaffold. Source bytes: ${sourceBuffer.byteLength}`,
    );
    console.warn(
      "Map parser blocks into NormalizedSchematic.blocks using MATERIAL_MAP and guessRevealPhase().",
    );
  }

  await mkdir(outputDir, { recursive: true });
  await writeFile(outputPath, `${JSON.stringify(normalized, null, 2)}\n`, "utf8");
  console.log(`Wrote ${outputPath}`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
