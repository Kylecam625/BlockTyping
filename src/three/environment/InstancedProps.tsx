import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { MaterialKey } from "../../game/types";
import { materialColor, standardMaterialProps } from "../Materials";
import type { ScenicInstance } from "./EnvironmentGenerator";

interface InstancedPropLayerProps {
  instances: ScenicInstance[];
  materialKey?: MaterialKey;
  geometry?: "box" | "sphere" | "circle";
  castShadow?: boolean;
  receiveShadow?: boolean;
  opacity?: number;
}

const dummy = new THREE.Object3D();

export function InstancedPropLayer({
  instances,
  materialKey,
  geometry = "box",
  castShadow = true,
  receiveShadow = true,
  opacity,
}: InstancedPropLayerProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const resolvedMaterialKey = materialKey ?? instances[0]?.materialKey;
  const materialProps = useMemo(
    () => (resolvedMaterialKey ? standardMaterialProps(resolvedMaterialKey) : null),
    [resolvedMaterialKey],
  );

  useLayoutEffect(() => {
    const mesh = meshRef.current;

    if (!mesh || !resolvedMaterialKey) {
      return;
    }

    instances.forEach((instance, index) => {
      dummy.position.set(
        instance.position[0],
        instance.position[1],
        instance.position[2],
      );
      dummy.rotation.set(
        geometry === "circle" ? -Math.PI / 2 : 0,
        instance.rotationY,
        0,
      );
      dummy.scale.set(
        instance.scale[0],
        instance.scale[1],
        instance.scale[2],
      );
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
      mesh.setColorAt(
        index,
        materialColor(instance.materialKey, instance.colorSeed + index * 3),
      );
    });

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
  }, [geometry, instances, resolvedMaterialKey]);

  if (!materialProps || !resolvedMaterialKey || instances.length === 0) {
    return null;
  }

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, instances.length]}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
      frustumCulled={false}
    >
      {geometry === "sphere" ? (
        <sphereGeometry args={[1, 8, 6]} />
      ) : geometry === "circle" ? (
        <circleGeometry args={[1, 16]} />
      ) : (
        <boxGeometry args={[1, 1, 1]} />
      )}
      <meshStandardMaterial
        {...materialProps}
        vertexColors
        transparent={materialProps.transparent || opacity !== undefined}
        opacity={opacity ?? materialProps.opacity}
        toneMapped={(materialProps.emissiveIntensity ?? 0) < 1.2}
      />
    </instancedMesh>
  );
}

export function groupInstancesByMaterial(instances: ScenicInstance[]) {
  return instances.reduce<Partial<Record<MaterialKey, ScenicInstance[]>>>(
    (groups, instance) => {
      groups[instance.materialKey] ??= [];
      groups[instance.materialKey]?.push(instance);
      return groups;
    },
    {},
  );
}
