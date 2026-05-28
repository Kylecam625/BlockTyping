import { Canvas } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";
import { SCENES } from "../data/scenes";
import { useGameStore } from "../game/store";
import { BuildingRenderer } from "./BuildingRenderer";
import { CameraRig } from "./CameraRig";
import { EnvironmentScene } from "./Environment";

export function BuilderCanvas() {
  const building = useGameStore((state) => state.currentBuilding());
  const revealedBlockCount = useGameStore((state) => state.revealedBlockCount);
  const activeReveals = useGameStore((state) => state.activeReveals);
  const selectedScene = useGameStore((state) => state.selectedScene);
  const reducedMotion = useGameStore((state) => state.reducedMotion);
  const completionPulseId = useGameStore((state) => state.completionPulseId);
  const scene = useMemo(
    () => SCENES.find((item) => item.id === selectedScene) ?? SCENES[0],
    [selectedScene],
  );

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.22;
        gl.shadowMap.enabled = true;
        gl.shadowMap.type = THREE.PCFSoftShadowMap;
      }}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      }}
    >
      <color attach="background" args={[scene.skyBottom]} />
      <fog attach="fog" args={[scene.fog, 13, 32]} />
      <hemisphereLight args={[scene.skyTop, "#1f342c", 1.28]} />
      <ambientLight intensity={0.72} />
      <directionalLight
        castShadow
        position={[-7.5, 9.5, 4.8]}
        intensity={3.6}
        color={scene.id === "snow" ? "#f4fbff" : "#ffd08b"}
        shadow-mapSize-width={1536}
        shadow-mapSize-height={1536}
        shadow-camera-far={42}
        shadow-camera-left={-13}
        shadow-camera-right={13}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
      />
      <directionalLight
        position={[5.5, 4.5, 6.5]}
        intensity={0.62}
        color={scene.rain ? "#9ed2e2" : "#d6f0ff"}
      />
      <pointLight
        position={[-2.8, 2.15, 2.8]}
        intensity={2.45}
        distance={5.6}
        color="#ff9f45"
      />
      <pointLight
        position={[2.6, 2.1, -2.4]}
        intensity={1.2}
        distance={6.4}
        color={scene.accent}
      />
      <CameraRig
        reducedMotion={reducedMotion}
        completionPulseId={completionPulseId}
      />
      <EnvironmentScene scene={scene} reducedMotion={reducedMotion} />
      <BuildingRenderer
        building={building}
        revealedBlockCount={revealedBlockCount}
        activeReveals={activeReveals}
        reducedMotion={reducedMotion}
      />
    </Canvas>
  );
}
