/**
 * Pre-defined, illustrative detections for the ISG360 demonstration scene.
 * These are hand-authored coordinates on a 1200×675 SVG — NOT model output.
 */
export type ModuleKey = "person" | "helmet" | "vest" | "restricted" | "leak";
export const MODULES: ModuleKey[] = ["person", "helmet", "vest", "restricted", "leak"];

export interface Worker {
  id: string;
  x: number;
  feet: number;
  s: number;
  helmet: boolean;
  vest: boolean;
  inZone?: boolean;
  /** Illustrative confidence values per detection. */
  conf: { person: number; head: number; torso: number; zone?: number };
}

export const WORKERS: Worker[] = [
  {
    id: "w1",
    x: 420,
    feet: 610,
    s: 1,
    helmet: true,
    vest: true,
    conf: { person: 0.96, head: 0.94, torso: 0.91 },
  },
  {
    id: "w2",
    x: 615,
    feet: 548,
    s: 0.82,
    helmet: false,
    vest: true,
    conf: { person: 0.93, head: 0.89, torso: 0.88 },
  },
  {
    id: "w3",
    x: 760,
    feet: 626,
    s: 1.04,
    helmet: true,
    vest: false,
    conf: { person: 0.95, head: 0.92, torso: 0.86 },
  },
  {
    id: "w4",
    x: 975,
    feet: 588,
    s: 0.94,
    helmet: true,
    vest: true,
    inZone: true,
    conf: { person: 0.91, head: 0.9, torso: 0.9, zone: 0.93 },
  },
];

export const ZONE_POLYGON = "835,452 1135,452 1192,660 792,660";
export const LEAK_PATH =
  "M232 566 C250 548 300 545 334 552 C372 559 404 566 398 584 C392 602 350 606 318 603 C292 601 270 612 246 604 C222 596 216 582 232 566 Z";
export const LEAK_BOX = { x: 210, y: 536, w: 200, h: 80, conf: 0.81 };

export function personBox(w: Worker) {
  return { x: w.x - 42 * w.s, y: w.feet - 200 * w.s, w: 84 * w.s, h: 206 * w.s };
}
export function headBox(w: Worker) {
  return { x: w.x - 24 * w.s, y: w.feet - 194 * w.s, w: 48 * w.s, h: 46 * w.s };
}
export function torsoBox(w: Worker) {
  return { x: w.x - 34 * w.s, y: w.feet - 154 * w.s, w: 68 * w.s, h: 82 * w.s };
}
