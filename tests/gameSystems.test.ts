import assert from "node:assert/strict";
import { SCENES } from "../src/data/scenes";
import { orderBlocks } from "../src/game/buildOrder";
import type { MaterialKey, VoxelBlock } from "../src/game/types";
import { generateScenicEnvironment } from "../src/three/environment/EnvironmentGenerator";

function block(
  id: string,
  materialKey: MaterialKey,
  position: VoxelBlock["position"],
  revealPhase?: VoxelBlock["revealPhase"],
): VoxelBlock {
  return { id, materialKey, position, revealPhase };
}

function testScenicEnvironment() {
  const sunset = SCENES.find((scene) => scene.id === "sunset");
  const snow = SCENES.find((scene) => scene.id === "snow");

  assert.ok(sunset);
  assert.ok(snow);

  const environment = generateScenicEnvironment(sunset);
  const repeated = generateScenicEnvironment(sunset);
  const snowEnvironment = generateScenicEnvironment(snow);

  assert.deepEqual(environment, repeated, "environment generation is deterministic");
  assert.ok(environment.size.x >= 52, "environment is wide enough for a diorama");
  assert.ok(environment.size.z >= 36, "environment is deep enough for a diorama");
  assert.ok(environment.pathStones.length >= 80, "path has enough visible stones");
  assert.ok(environment.trees.length >= 8, "scene has at least eight trees");
  assert.ok(environment.trees.length <= 16, "tree count stays within budget");
  assert.ok(
    environment.flora.grass.length + environment.flora.flowers.length >= 240,
    "scene has dense grass and flowers",
  );
  assert.ok(environment.water, "sunset scene includes water details");
  assert.ok(environment.water.reeds.length >= 24, "water has reeds along the edge");
  assert.ok(
    snowEnvironment.flora.flowers.length < environment.flora.flowers.length / 2,
    "snow scene substantially reduces flowers",
  );
}

function testRevealOrdering() {
  const input = [
    block("flower", "flowerPurple" as MaterialKey, [0, 1, 0]),
    block("roof", "roofTile", [0, 5, 0]),
    block("window", "warmWindow" as MaterialKey, [0, 3, 0]),
    block("path", "pathStone" as MaterialKey, [0, 0, 0]),
    block("lantern", "lanternCore" as MaterialKey, [0, 4, 0]),
    block("wall", "plaster", [0, 2, 0]),
    block("floor", "oakPlanks", [0, 1, 1], "floor"),
    block("chimney", "cobblestone", [0, 7, 0], "chimney"),
    block("post", "oakLog", [1, 2, 0]),
  ];

  const orderedIds = orderBlocks(input).map((item) => item.id);

  assert.deepEqual(orderedIds, [
    "path",
    "floor",
    "post",
    "wall",
    "window",
    "roof",
    "chimney",
    "flower",
    "lantern",
  ]);
}

testScenicEnvironment();
testRevealOrdering();
console.log("game systems tests passed");
