"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { colors } from "@/config/theme";
import { useSceneState } from "./SceneController";

/**
 * Controlled studio lighting: key, cool rim, soft fill and a locally generated
 * environment map built from Lightformers (no HDR download from third-party CDNs).
 */
export function DroneLighting({ intensity = 1 }: { intensity?: number }) {
  const { tier } = useSceneState();
  return (
    <>
      <ambientLight intensity={0.12} />
      <directionalLight position={[4, 6, 5]} intensity={2.4 * intensity} color={colors.offwhite} />
      <directionalLight position={[-5, 2.5, -4]} intensity={1.8 * intensity} color={colors.cyan} />
      <pointLight position={[0, -2.5, 2]} intensity={0.8 * intensity} color="#6f90ad" />
      <Environment resolution={tier === "low" ? 32 : 128} frames={1}>
        <Lightformer
          form="rect"
          intensity={2.6}
          position={[0, 5, -1]}
          rotation-x={Math.PI / 2}
          scale={[10, 3, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.6}
          color={colors.cyan}
          position={[-5, 1, -1]}
          rotation-y={Math.PI / 2}
          scale={[2, 6, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          position={[5, 1.5, 1]}
          rotation-y={-Math.PI / 2}
          scale={[3, 6, 1]}
        />
        <Lightformer form="ring" intensity={0.9} position={[0, 0.5, 6]} scale={3} />
      </Environment>
    </>
  );
}
