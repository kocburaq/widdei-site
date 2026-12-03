"use client";

import { Suspense } from "react";
import { assetRegistry } from "@/config/assets";
import { GLTFDrone } from "./GLTFDrone";
import { ProceduralDrone, type DroneRenderProps } from "./ProceduralDrone";
import { SceneErrorBoundary } from "./SceneErrorBoundary";

/**
 * DroneModel — the only component scenes use to render the drone.
 * Uses the GLB from the asset registry when enabled; otherwise (or if loading
 * fails) renders the procedural concept model. Animation code is shared.
 */
export function DroneModel(props: DroneRenderProps) {
  const asset = assetRegistry.models.drone;
  const procedural = <ProceduralDrone {...props} />;
  if (!asset.enabled) return procedural;

  return (
    <SceneErrorBoundary fallback={procedural}>
      <Suspense fallback={procedural}>
        <GLTFDrone asset={asset} {...props} />
      </Suspense>
    </SceneErrorBoundary>
  );
}
