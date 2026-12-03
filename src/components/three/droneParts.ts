import type { DronePartKey } from "@/types/three";

type Vec3 = [number, number, number];

/**
 * Shared drone part contract used by both the procedural concept model and a
 * future GLB model: explode direction per part and label anchor positions.
 * Units: scene units, wingspan ≈ 2.6.
 */
export const EXPLODE_OFFSETS: Record<Exclude<DronePartKey, "propulsion">, Vec3> = {
  frame: [0, 0, 0],
  camera: [0, -0.5, 0.8],
  sensors: [0, 0.8, 0.15],
  processing: [0, 0.55, -0.6],
  communication: [0, 0.75, -1.05],
};

/** Motor corners (x sign, z sign). Propulsion explodes outward diagonally per motor. */
export const MOTOR_CORNERS: Array<[number, number]> = [
  [1, 1],
  [-1, 1],
  [1, -1],
  [-1, -1],
];
export const MOTOR_DISTANCE = 0.78;
export const PROPULSION_EXPLODE = { radial: 0.45, lift: 0.18 };

/** Label anchors, in the coordinate space of each part group. */
export const LABEL_ANCHORS: Record<DronePartKey, Vec3> = {
  frame: [-0.45, -0.05, 0.25],
  camera: [0, -0.14, 0.62],
  sensors: [0, 0.27, -0.05],
  processing: [0, 0.24, -0.32],
  propulsion: [MOTOR_DISTANCE, 0.1, MOTOR_DISTANCE],
  communication: [0.2, 0.45, -0.5],
};

/** Smoothstep easing so parts separate with a mechanical feel. */
export function easeExplode(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
}
