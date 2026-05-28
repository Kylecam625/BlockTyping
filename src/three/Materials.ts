import * as THREE from "three";
import { MATERIALS } from "../data/materials";
import type { MaterialDefinition, MaterialKey, Vec3 } from "../game/types";
import { seededNoise } from "../utils/math";

export const BLOCK_SIZE = 0.42;

export function blockToWorld(
  position: Vec3,
  size: { x: number; y: number; z: number },
): THREE.Vector3 {
  const [x, y, z] = position;
  return new THREE.Vector3(
    (x - size.x / 2 + 0.5) * BLOCK_SIZE,
    y * BLOCK_SIZE + BLOCK_SIZE / 2,
    (z - size.z / 2 + 0.5) * BLOCK_SIZE,
  );
}

export function materialDefinition(key: MaterialKey): MaterialDefinition {
  return MATERIALS[key];
}

export function materialColor(
  key: MaterialKey,
  variationSeed = 0,
): THREE.Color {
  const material = materialDefinition(key);
  const color = new THREE.Color(material.color);
  const variance = seededNoise(variationSeed) * 0.16 - 0.08;

  return color.offsetHSL(0, 0, variance);
}

export function standardMaterialProps(key: MaterialKey) {
  const material = materialDefinition(key);

  return {
    color: material.color,
    roughness: material.roughness,
    metalness: material.metalness ?? 0,
    emissive: material.emissive ?? material.color,
    emissiveIntensity: material.emissiveIntensity ?? 0.04,
    transparent: material.transparent ?? false,
    opacity: material.opacity ?? 1,
  };
}
