import type { ScenicHill } from "./EnvironmentGenerator";

export function BackgroundHills({ hills }: { hills: ScenicHill[] }) {
  return (
    <group>
      {hills.map((hill) => (
        <mesh key={hill.id} position={hill.position} scale={hill.scale} receiveShadow>
          <coneGeometry args={[1, 1, 6]} />
          <meshStandardMaterial
            color={hill.color}
            roughness={0.94}
            metalness={0}
            emissive={hill.color}
            emissiveIntensity={0.06}
          />
        </mesh>
      ))}
    </group>
  );
}
