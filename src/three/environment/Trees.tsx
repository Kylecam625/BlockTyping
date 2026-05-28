import { useMemo } from "react";
import type { ScenicInstance, ScenicTree } from "./EnvironmentGenerator";
import { InstancedPropLayer } from "./InstancedProps";

function treeInstances(trees: ScenicTree[]) {
  const trunks: ScenicInstance[] = [];
  const leavesLight: ScenicInstance[] = [];
  const leavesDark: ScenicInstance[] = [];

  trees.forEach((tree, treeIndex) => {
    for (let level = 0; level < tree.trunkHeight; level += 1) {
      trunks.push({
        id: `${tree.id}-trunk-${level}`,
        materialKey: level % 2 === 0 ? "barkDark" : "oakLog",
        position: [
          tree.position[0],
          tree.position[1] + 0.19 + level * 0.34,
          tree.position[2],
        ],
        scale: [0.24, 0.38, 0.24],
        rotationY: 0,
        colorSeed: tree.colorSeed + level,
      });
    }

    const canopyY = tree.position[1] + tree.trunkHeight * 0.34 + 0.18;
    for (let y = 0; y < 3; y += 1) {
      for (let x = -2; x <= 2; x += 1) {
        for (let z = -2; z <= 2; z += 1) {
          const distance = Math.abs(x) + Math.abs(z) + y * 0.55;

          if (distance > 3.25 || (y === 0 && Math.abs(x) === 2 && Math.abs(z) === 2)) {
            continue;
          }

          const instance = {
            id: `${tree.id}-leaf-${x}-${y}-${z}`,
            materialKey: (x + z + y + treeIndex) % 3 === 0 ? "leafLight" : "leafDark",
            position: [
              tree.position[0] + x * 0.34 * tree.canopyRadius,
              canopyY + y * 0.3,
              tree.position[2] + z * 0.34 * tree.canopyRadius,
            ],
            scale: [
              0.34 * tree.canopyRadius,
              0.3 * tree.canopyRadius,
              0.34 * tree.canopyRadius,
            ],
            rotationY: (treeIndex + x + z) * 0.3,
            colorSeed: tree.colorSeed + x * 11 + z * 17 + y,
          } satisfies ScenicInstance;

          if (instance.materialKey === "leafLight") {
            leavesLight.push(instance);
          } else {
            leavesDark.push(instance);
          }
        }
      }
    }
  });

  return { trunks, leavesLight, leavesDark };
}

export function Trees({ trees }: { trees: ScenicTree[] }) {
  const instances = useMemo(() => treeInstances(trees), [trees]);

  return (
    <group>
      <InstancedPropLayer instances={instances.trunks} />
      <InstancedPropLayer instances={instances.leavesLight} materialKey="leafLight" />
      <InstancedPropLayer instances={instances.leavesDark} materialKey="leafDark" />
    </group>
  );
}
