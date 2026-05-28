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
    const drift = reducedMotion ? 0 : Math.sin(t * 0.22) * 0.34;
    const pulseAge = (performance.now() - pulseStart.current) / 1000;
    const pulse = pulseAge > 0 && pulseAge < 1.2 ? Math.sin(pulseAge * Math.PI) : 0;
    const desired = new THREE.Vector3(
      5.35 + drift * 0.24 - pulse * 0.28,
      5.35 + Math.sin(t * 0.18) * (reducedMotion ? 0 : 0.1),
      6.3 - drift * 0.7 - pulse * 0.45,
    );

    camera.position.lerp(desired, 0.045);
    camera.lookAt(target.current);
  });

  return (
    <PerspectiveCamera
      makeDefault
      fov={42}
      near={0.1}
      far={80}
      position={[5.35, 5.35, 6.3]}
    />
  );
}
