import * as THREE from "three";
import type { SceneDefinition } from "../../game/types";

export function Sky({ scene }: { scene: SceneDefinition }) {
  const sunColor = scene.snow ? "#f4fbff" : "#ffe29a";
  const cloudColor = scene.rain ? "#6f8790" : scene.snow ? "#eef6f8" : "#ffd4a0";

  return (
    <group>
      <mesh scale={[58, 58, 58]}>
        <sphereGeometry args={[1, 48, 24]} />
        <meshBasicMaterial color={scene.skyBottom} side={THREE.BackSide} />
      </mesh>
      <mesh position={[-8.2, 8.4, -13.4]}>
        <sphereGeometry args={[1.15, 32, 18]} />
        <meshBasicMaterial color={sunColor} transparent opacity={0.95} />
      </mesh>
      <mesh position={[-8.2, 8.4, -13.45]} scale={[2.1, 2.1, 0.2]}>
        <sphereGeometry args={[1, 32, 12]} />
        <meshBasicMaterial
          color={scene.snow ? "#ffffff" : "#ff9f56"}
          transparent
          opacity={0.18}
          depthWrite={false}
        />
      </mesh>
      {[-10.5, -4.4, 2.6, 8.5].map((x, index) => (
        <mesh
          key={x}
          position={[x, 6.1 + (index % 2) * 0.35, -12.8 - index * 0.24]}
          scale={[2.8 + index * 0.3, 0.32, 0.24]}
        >
          <sphereGeometry args={[1, 16, 8]} />
          <meshBasicMaterial
            color={cloudColor}
            transparent
            opacity={scene.rain ? 0.18 : 0.24}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}
