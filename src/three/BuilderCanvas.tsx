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
        gl.toneMappingExposure = 1.35;
      }}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      }}
    >
      <color attach="background" args={[scene.skyBottom]} />
      <fog attach="fog" args={[scene.fog, 11, 25]} />
      <hemisphereLight args={[scene.skyTop, "#263529", 1.7]} />
      <ambientLight intensity={1.48} />
      <directionalLight
        castShadow
        position={[-4.5, 8, 5.5]}
        intensity={3.2}
        color={scene.skyTop}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-far={32}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
      />
      <directionalLight
        position={[4, 5, 4]}
        intensity={0.92}
        color="#fff0cc"
      />
      <pointLight position={[-2.8, 2.2, 2.8]} intensity={3.1} color="#ff9f45" />
      <pointLight position={[2.6, 2.2, -2.4]} intensity={1.8} color={scene.accent} />
      <CameraRig
        reducedMotion={reducedMotion}
        completionPulseId={completionPulseId}
      />
      <EnvironmentScene scene={scene} />
      <BuildingRenderer
        building={building}
        revealedBlockCount={revealedBlockCount}
        activeReveals={activeReveals}
        reducedMotion={reducedMotion}
      />
    </Canvas>
  );
}
