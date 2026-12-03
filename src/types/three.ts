export const DRONE_PARTS = [
  "frame",
  "camera",
  "sensors",
  "processing",
  "propulsion",
  "communication",
] as const;

export type DronePartKey = (typeof DRONE_PARTS)[number];

/** Rendering quality tier chosen from device capabilities + live performance. */
export type QualityTier = "low" | "medium" | "high";

/** A mutable number container updated outside React (scroll progress, pointer, …). */
export interface ProgressRef {
  current: number;
}
