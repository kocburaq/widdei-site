/**
 * Central 3D / media asset registry.
 *
 * To replace the procedural concept drone with a real Blender/CAD export:
 *  1. Export GLB (optionally Draco or Meshopt compressed) to /public/models/.
 *  2. Set `url` below and `enabled: true`.
 *  3. Map the node names inside your GLB to WIDDEI part keys in `partNodes`
 *     so the exploded view and highlights keep working. Unmapped nodes are
 *     rendered as part of the "frame".
 * If the file is missing or fails to load, the site automatically falls back to
 * the procedural concept model — no runtime error is shown to visitors.
 */
import type { DronePartKey } from "@/types/three";

export interface ModelAsset {
  /** Public URL, e.g. "/models/widdei-drone.glb". */
  url: string;
  /** Feature flag; keep false until the file actually exists. */
  enabled: boolean;
  /** Uniform scale applied after load to match the scene's ~2.4 unit wingspan. */
  scale: number;
  /** Rotation correction in radians [x, y, z] (CAD exports are often Z-up). */
  rotation: [number, number, number];
  /** Offset to centre the model. */
  position: [number, number, number];
  /** GLB node name → WIDDEI part. Matching is case-insensitive "startsWith". */
  partNodes: Partial<Record<DronePartKey, string[]>>;
  /** Draco decoder path served from our origin (copied by scripts/copy-draco.mjs). */
  dracoPath: string;
  /** Enable Meshopt decoding for gltfpack-compressed files. */
  meshopt: boolean;
  source?: string;
  license?: string;
}

const droneModel: ModelAsset = {
  url: "/models/widdei-drone.glb",
  enabled: false,
  scale: 1,
  rotation: [0, 0, 0],
  position: [0, 0, 0],
  partNodes: {
    frame: ["frame", "body", "chassis"],
    camera: ["camera", "gimbal"],
    sensors: ["sensor", "lidar"],
    processing: ["compute", "processing", "board"],
    propulsion: ["motor", "prop", "rotor"],
    communication: ["antenna", "radio", "comm"],
  },
  dracoPath: "/draco/",
  meshopt: true,
};

export const assetRegistry = {
  models: {
    drone: droneModel,
  },
} as const;

export type ModelKey = keyof typeof assetRegistry.models;
