"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { ProgressRef } from "@/types/three";
import { useSceneState } from "./SceneController";

type Vec3 = [number, number, number];

interface DroneCameraRigProps {
  base?: Vec3;
  target?: Vec3;
  /** Pointer parallax amount in scene units. */
  strength?: number;
  /** Optional scroll progress that moves the camera by `scrollOffset`. */
  scroll?: ProgressRef;
  scrollOffset?: Vec3;
}

/**
 * Smooth camera rig: subtle reaction to the pointer (window-level, so overlay text
 * does not block it) plus optional scroll-linked dolly. Disabled with reduced motion.
 */
export function DroneCameraRig({
  base = [0, 0.5, 5.2],
  target = [0, 0, 0],
  strength = 0.35,
  scroll,
  scrollOffset = [0, 0, 0],
}: DroneCameraRigProps) {
  const camera = useThree((s) => s.camera);
  const { reducedMotion } = useSceneState();
  const pointer = useRef({ x: 0, y: 0 });
  const desired = useRef(new THREE.Vector3());
  const look = useRef(new THREE.Vector3(...target));

  useEffect(() => {
    if (reducedMotion || !window.matchMedia("(pointer: fine)").matches) return;
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reducedMotion]);

  useEffect(() => {
    look.current.set(...target);
  }, [target]);

  useFrame((_, dt) => {
    const p = scroll?.current ?? 0;
    desired.current.set(
      base[0] + pointer.current.x * strength + scrollOffset[0] * p,
      base[1] - pointer.current.y * strength * 0.6 + scrollOffset[1] * p,
      base[2] + scrollOffset[2] * p,
    );
    const k = reducedMotion ? 1 : 1 - Math.exp(-3 * Math.min(dt, 0.05));
    camera.position.lerp(desired.current, k);
    camera.lookAt(look.current);
  });

  return null;
}
