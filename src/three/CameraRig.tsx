import { PerspectiveCamera } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";

interface CameraRigProps {
  reducedMotion: boolean;
  completionPulseId: number;
}

export function CameraRig({
  reducedMotion,
  completionPulseId,
}: CameraRigProps) {
  const { camera } = useThree();
  const pulseStart = useRef(-10);
  const target = useRef(new THREE.Vector3(-0.35, 0.82, -0.55));

  useEffect(() => {
    pulseStart.current = performance.now();
  }, [completionPulseId]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const driftX = reducedMotion ? 0 : Math.sin(t * 0.16) * 0.14;
    const driftZ = reducedMotion ? 0 : Math.cos(t * 0.12) * 0.18;
    const driftY = reducedMotion ? 0 : Math.sin(t * 0.18 + 1.1) * 0.055;
    const pulseAge = (performance.now() - pulseStart.current) / 1000;
    const pulse = pulseAge > 0 && pulseAge < 1.25 ? Math.sin(pulseAge * Math.PI) : 0;
    const desired = new THREE.Vector3(
      5.55 + driftX - pulse * 0.18,
      5.42 + driftY + pulse * 0.04,
      6.55 + driftZ - pulse * 0.28,
    );
    const lookTarget = target.current.clone();

    if (!reducedMotion) {
      lookTarget.x += Math.sin(t * 0.13) * 0.035;
      lookTarget.y += Math.cos(t * 0.11) * 0.025;
    }

    camera.position.lerp(desired, 0.035);
    camera.lookAt(lookTarget);
  });

  return (
    <PerspectiveCamera
      makeDefault
      fov={42}
      near={0.1}
      far={80}
      position={[5.55, 5.42, 6.55]}
    />
  );
}
