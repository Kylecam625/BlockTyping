import { useMemo } from "react";
import type { MaterialKey } from "../../game/types";
import type { ScenicEnvironment, ScenicInstance } from "./EnvironmentGenerator";
import { groupInstancesByMaterial, InstancedPropLayer } from "./InstancedProps";

function flowerStems(flowers: ScenicInstance[]): ScenicInstance[] {
  return flowers.map((flower) => ({
    ...flower,
    id: `${flower.id}-stem`,
    materialKey: "tallGrass",
    position: [flower.position[0], flower.position[1] - 0.095, flower.position[2]],
    scale: [0.028, 0.2, 0.028],
  }));
}

export function Flora({ flora }: { flora: ScenicEnvironment["flora"] }) {
  const stems = useMemo(() => flowerStems(flora.flowers), [flora.flowers]);
  const flowerGroups = useMemo(
    () => groupInstancesByMaterial(flora.flowers),
    [flora.flowers],
  );

  return (
    <group>
      <InstancedPropLayer instances={flora.grass} />
      <InstancedPropLayer instances={stems} materialKey="tallGrass" />
      {Object.entries(flowerGroups).map(([materialKey, instances]) => (
        <InstancedPropLayer
          key={materialKey}
          instances={instances}
          materialKey={materialKey as MaterialKey}
        />
      ))}
      <InstancedPropLayer instances={flora.snowClumps} receiveShadow={false} />
    </group>
  );
}
