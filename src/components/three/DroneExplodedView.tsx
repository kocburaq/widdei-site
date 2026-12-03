"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import type { DronePartKey, ProgressRef } from "@/types/three";
import { DroneCameraRig } from "./DroneCameraRig";
import { DroneLighting } from "./DroneLighting";
import { DroneModel } from "./DroneModel";
import { LABEL_ANCHORS } from "./droneParts";
import { SceneCanvas, useSceneState } from "./SceneController";

export type LabelRefs = RefObject<Partial<Record<DronePartKey, HTMLElement | null>>>;

interface ExplodedViewProps {
  /** 0‥1 explode amount (already mapped from scroll by the section). */
  explode: ProgressRef;
  /** 0‥1 overall section progress (drives slow turntable rotation). */
  progress: ProgressRef;
  activePart: DronePartKey | null;
  /**
   * DOM label elements rendered by the section on top of the canvas. Their
   * positions are projected from 3D anchors every frame (no extra React roots).
   */
  labelRefs: LabelRefs;
  label: string;
  fallbackMessage: string;
}

function ExplodedContent({
  explode,
  progress,
  activePart,
  labelRefs,
}: Omit<ExplodedViewProps, "label" | "fallbackMessage">) {
  const group = useRef<THREE.Group>(null);
  const anchors = useRef<Partial<Record<DronePartKey, THREE.Object3D | null>>>({});
  const { reducedMotion } = useSceneState();
  const width = useThree((s) => s.size.width);
  const scale = width < 640 ? 1.1 : 1;
  const v = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock, camera, size }) => {
    if (group.current) {
      const t = reducedMotion ? 0 : clock.elapsedTime;
      group.current.rotation.y = -0.75 + progress.current * 1.3 + Math.sin(t * 0.3) * 0.05;
      group.current.position.y = Math.sin(t * 0.9) * 0.03;
    }
    const labels = labelRefs.current;
    for (const [part, anchor] of Object.entries(anchors.current) as Array<
      [DronePartKey, THREE.Object3D | null]
    >) {
      const el = labels?.[part];
      if (!anchor || !el) continue;
      anchor.getWorldPosition(v).project(camera);
      const x = (v.x * 0.5 + 0.5) * size.width;
      const y = (-v.y * 0.5 + 0.5) * size.height;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-6px, -50%)`;
      el.style.visibility = v.z < 1 ? "visible" : "hidden";
    }
  });

  return (
    <>
      <DroneLighting intensity={1.1} />
      <group ref={group} scale={scale}>
        <DroneModel
          explode={explode}
          activePart={activePart}
          spin={false}
          renderPartOverlay={(part) => (
            <group
              position={LABEL_ANCHORS[part]}
              ref={(el) => {
                anchors.current[part] = el;
              }}
            />
          )}
        />
      </group>
      <DroneCameraRig base={[3.3, 1.9, 4.8]} target={[0, 0.15, 0]} strength={0.25} />
    </>
  );
}

/** Scene 06 — scroll-driven exploded view of the concept airframe. */
export default function DroneExplodedView({ label, fallbackMessage, ...rest }: ExplodedViewProps) {
  return (
    <SceneCanvas
      label={label}
      fallbackMessage={fallbackMessage}
      camera={{ position: [3.3, 1.9, 4.8], fov: 36, near: 0.1, far: 50 }}
    >
      <ExplodedContent {...rest} />
    </SceneCanvas>
  );
}
