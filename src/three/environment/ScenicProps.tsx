import { useMemo } from "react";
import type { ScenicEnvironment, ScenicInstance } from "./EnvironmentGenerator";
import { InstancedPropLayer } from "./InstancedProps";

function lanternPosts(lanterns: ScenicInstance[]): ScenicInstance[] {
  return lanterns.map((lantern) => ({
    ...lantern,
    id: `${lantern.id}-post`,
    materialKey: "darkOak",
    position: [lantern.position[0], lantern.position[1] - 0.35, lantern.position[2]],
    scale: [0.07, 0.7, 0.07],
  }));
}

function lanternCaps(lanterns: ScenicInstance[]): ScenicInstance[] {
  return lanterns.flatMap((lantern) => [
    {
      ...lantern,
      id: `${lantern.id}-cap-top`,
      materialKey: "darkOak",
      position: [lantern.position[0], lantern.position[1] + 0.14, lantern.position[2]],
      scale: [0.24, 0.05, 0.24],
    },
    {
      ...lantern,
      id: `${lantern.id}-cap-bottom`,
      materialKey: "darkOak",
      position: [lantern.position[0], lantern.position[1] - 0.14, lantern.position[2]],
      scale: [0.2, 0.05, 0.2],
    },
  ]);
}

export function ScenicProps({ environment }: { environment: ScenicEnvironment }) {
  const posts = useMemo(
    () => lanternPosts(environment.lanterns),
    [environment.lanterns],
  );
  const caps = useMemo(() => lanternCaps(environment.lanterns), [environment.lanterns]);

  return (
    <group>
      <InstancedPropLayer instances={environment.fences} materialKey="darkOak" />
      <InstancedPropLayer instances={environment.rocks} />
      <InstancedPropLayer instances={environment.crates} />
      <InstancedPropLayer instances={posts} materialKey="darkOak" />
      <InstancedPropLayer instances={caps} materialKey="darkOak" />
      <InstancedPropLayer instances={environment.lanterns} materialKey="lanternCore" />
      <InstancedPropLayer
        instances={environment.distantLights}
        materialKey="sunsetGlow"
        geometry="sphere"
        castShadow={false}
        receiveShadow={false}
      />
      {environment.lanterns.slice(0, 5).map((lantern) => (
        <pointLight
          key={lantern.id}
          position={lantern.position}
          intensity={0.48}
          distance={2.4}
          color="#ffb35c"
        />
      ))}
    </group>
  );
}
