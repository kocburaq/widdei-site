"use client";

import { ContactShadows } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import type * as THREE from "three";
import type { ProgressRef } from "@/types/three";
import { DroneCameraRig } from "./DroneCameraRig";
import { DroneLighting } from "./DroneLighting";
import { DroneModel } from "./DroneModel";
import { ScanRings } from "./ScanEffect";
import { SceneCanvas, useSceneState } from "./SceneController";

interface DroneSceneProps {
  /** Hero scroll-out progress (0 at top, 1 when hero has scrolled away). */
  scroll?: ProgressRef;
  label: string;
  fallbackMessage: string;
  /** "hero" places the drone right on desktop; "center" for product pages. */
  layout?: "hero" | "center";
}

function HeroDrone({ scroll, layout }: Pick<DroneSceneProps, "scroll" | "layout">) {
  const group = useRef<THREE.Group>(null);
  const { tier, reducedMotion } = useSceneState();
  const size = useThree((s) => s.size);
  const viewport = useThree((s) => s.viewport);
  const wide = size.width >= 1024;
  const x = layout === "hero" && wide ? viewport.width * 0.2 : 0;
  const y = 0;
  const scale = wide ? 1 : Math.min(1, size.width / 520) * 0.9;

  useFrame(({ clock }) => {
    const g = group.current;
    if (!g) return;
    const t = reducedMotion ? 0 : clock.elapsedTime;
    const p = scroll?.current ?? 0;
    g.position.y = y + Math.sin(t * 1.1) * 0.06 + p * 0.9;
    g.rotation.y = -0.65 + Math.sin(t * 0.22) * 0.28 + p * 1.1;
    g.rotation.x = 0.2 + Math.sin(t * 0.7) * 0.02 + p * 0.25;
    g.rotation.z = Math.sin(t * 0.5) * 0.025;
  });

  return (
    <>
      <DroneLighting />
      <group ref={group} position={[x, y, 0]} scale={scale}>
        <DroneModel spin />
      </group>
      {tier !== "low" ? (
        <ContactShadows
          position={[x, y - 1.1, 0]}
          opacity={0.55}
          scale={7 * scale}
          blur={2.6}
          far={2.2}
          resolution={tier === "high" ? 512 : 256}
          frames={reducedMotion ? 1 : Infinity}
          color="#000000"
        />
      ) : null}
      <ScanRings position={[x, y - 1.09, 0]} radius={1.7 * scale} opacity={0.28} />
      <DroneCameraRig
        base={[0, 0.45, 5.6]}
        target={[x * 0.55, y * 0.6, 0]}
        strength={0.4}
        scroll={scroll}
        scrollOffset={[0, 0.3, -0.6]}
      />
    </>
  );
}

/** Scene 01 — cinematic hero drone. Default export so it can be dynamically imported. */
export default function DroneScene({
  scroll,
  label,
  fallbackMessage,
  layout = "hero",
}: DroneSceneProps) {
  return (
    <SceneCanvas
      label={label}
      fallbackMessage={fallbackMessage}
      camera={{ position: [0, 0.45, 5.6], fov: 32, near: 0.1, far: 50 }}
      mountMargin="100% 0px"
    >
      <HeroDrone scroll={scroll} layout={layout} />
    </SceneCanvas>
  );
}
