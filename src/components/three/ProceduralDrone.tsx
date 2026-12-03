"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { colors } from "@/config/theme";
import type { DronePartKey, ProgressRef } from "@/types/three";
import {
  easeExplode,
  EXPLODE_OFFSETS,
  MOTOR_CORNERS,
  MOTOR_DISTANCE,
  PROPULSION_EXPLODE,
} from "./droneParts";
import { useSceneState } from "./SceneController";

export interface DroneRenderProps {
  /** 0‥1 exploded-view progress (mutable ref, read every frame). */
  explode?: ProgressRef;
  /** Spin propellers. */
  spin?: boolean;
  /** Highlighted subsystem (emissive accent). */
  activePart?: DronePartKey | null;
  /** Optional per-part overlay (e.g. drei <Html> labels) rendered inside each part group. */
  renderPartOverlay?: (part: DronePartKey) => ReactNode;
}

function useDroneMaterials() {
  const mats = useMemo(
    () => ({
      hull: new THREE.MeshPhysicalMaterial({
        color: "#1b232d",
        metalness: 0.55,
        roughness: 0.38,
        clearcoat: 0.6,
        clearcoatRoughness: 0.3,
      }),
      shell: new THREE.MeshPhysicalMaterial({
        color: "#a7b1bc",
        metalness: 0.9,
        roughness: 0.26,
        clearcoat: 0.4,
      }),
      carbon: new THREE.MeshStandardMaterial({
        color: "#10161d",
        metalness: 0.35,
        roughness: 0.55,
      }),
      metal: new THREE.MeshStandardMaterial({
        color: colors.titanium,
        metalness: 0.95,
        roughness: 0.22,
      }),
      dark: new THREE.MeshStandardMaterial({ color: "#0b0f14", metalness: 0.4, roughness: 0.45 }),
      glass: new THREE.MeshPhysicalMaterial({
        color: "#04060a",
        metalness: 1,
        roughness: 0.04,
        clearcoat: 1,
      }),
      duct: new THREE.MeshStandardMaterial({
        color: "#202a35",
        metalness: 0.6,
        roughness: 0.35,
        side: THREE.DoubleSide,
      }),
      blade: new THREE.MeshStandardMaterial({ color: "#2b3540", metalness: 0.3, roughness: 0.5 }),
      accent: new THREE.MeshStandardMaterial({
        color: colors.cyan,
        emissive: colors.cyan,
        emissiveIntensity: 1.4,
        toneMapped: false,
      }),
      ledWarm: new THREE.MeshStandardMaterial({
        color: "#ffd9a0",
        emissive: "#ffb347",
        emissiveIntensity: 0.9,
        toneMapped: false,
      }),
      highlight: new THREE.MeshStandardMaterial({
        color: "#1d3440",
        metalness: 0.6,
        roughness: 0.3,
        emissive: colors.cyan,
        emissiveIntensity: 0.45,
      }),
      disc: new THREE.MeshBasicMaterial({
        color: colors.titanium,
        transparent: true,
        opacity: 0.05,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    }),
    [],
  );

  useEffect(() => () => Object.values(mats).forEach((m) => m.dispose()), [mats]);
  return mats;
}

/**
 * Low-poly but considered industrial inspection drone, built from Three.js primitives.
 * Ducted guards suit close-proximity indoor flight. Clearly a CONCEPT — replace via
 * the asset registry (src/config/assets.ts) when a real GLB is available.
 */
export function ProceduralDrone({
  explode,
  spin = true,
  activePart = null,
  renderPartOverlay,
}: DroneRenderProps) {
  const m = useDroneMaterials();
  const { tier, reducedMotion } = useSceneState();
  const seg = tier === "low" ? 20 : 40;

  const groups = useRef<Partial<Record<DronePartKey, THREE.Group | null>>>({});
  const motorGroups = useRef<Array<THREE.Group | null>>([]);
  const props = useRef<Array<THREE.Group | null>>([]);
  const smoothed = useRef(0);

  useFrame((_, dt) => {
    const delta = Math.min(dt, 0.05);
    const target = easeExplode(explode?.current ?? 0);
    smoothed.current += (target - smoothed.current) * (1 - Math.exp(-8 * delta));
    const e = smoothed.current;

    (Object.keys(EXPLODE_OFFSETS) as Array<keyof typeof EXPLODE_OFFSETS>).forEach((key) => {
      const g = groups.current[key];
      const o = EXPLODE_OFFSETS[key];
      if (g) g.position.set(o[0] * e, o[1] * e, o[2] * e);
    });
    motorGroups.current.forEach((g, i) => {
      const c = MOTOR_CORNERS[i];
      if (!g || !c) return;
      const r = PROPULSION_EXPLODE.radial * e;
      g.position.set(
        c[0] * (MOTOR_DISTANCE + r),
        0.04 + PROPULSION_EXPLODE.lift * e,
        c[1] * (MOTOR_DISTANCE + r),
      );
    });

    if (spin && !reducedMotion) {
      const speed = 38 * delta * (1 - e * 0.85);
      props.current.forEach((p, i) => p && (p.rotation.y += i % 2 === 0 ? speed : -speed));
    }
  });

  const highlight = (part: DronePartKey) => (activePart === part ? m.highlight : undefined);
  const setGroup = (key: DronePartKey) => (el: THREE.Group | null) => {
    groups.current[key] = el;
  };

  return (
    <group>
      {/* ───────── Frame: hull, top shell, arms, landing gear ───────── */}
      <group ref={setGroup("frame")} name="frame">
        <RoundedBox
          args={[0.78, 0.2, 1.05]}
          radius={0.06}
          smoothness={tier === "low" ? 2 : 4}
          material={highlight("frame") ?? m.hull}
        />
        <RoundedBox
          args={[0.6, 0.06, 0.78]}
          radius={0.025}
          smoothness={3}
          position={[0, 0.12, 0.02]}
          material={m.shell}
        />
        <mesh position={[0, 0.155, 0.42]} material={m.accent}>
          <boxGeometry args={[0.5, 0.008, 0.008]} />
        </mesh>
        {/* side vents */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.395, 0, 0.1]}>
            {[0, 1, 2, 3].map((i) => (
              <mesh key={i} position={[0, 0.03 - i * 0.025, 0]} material={m.dark}>
                <boxGeometry args={[0.01, 0.01, 0.3]} />
              </mesh>
            ))}
          </group>
        ))}
        {/* arms */}
        {MOTOR_CORNERS.map(([sx, sz]) => (
          <mesh
            key={`arm-${sx}-${sz}`}
            position={[sx * 0.48, 0, sz * 0.48]}
            rotation={[0, Math.atan2(sx, sz), 0]}
            material={m.carbon}
          >
            <boxGeometry args={[0.085, 0.05, 0.78]} />
          </mesh>
        ))}
        {/* landing gear */}
        {[-1, 1].map((s) => (
          <group key={`skid-${s}`} position={[s * 0.3, 0, 0]}>
            <mesh position={[0, -0.34, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.metal}>
              <cylinderGeometry args={[0.014, 0.014, 0.92, 10]} />
            </mesh>
            {[-1, 1].map((z) => (
              <mesh key={z} position={[0, -0.22, z * 0.3]} material={m.carbon}>
                <cylinderGeometry args={[0.012, 0.012, 0.24, 8]} />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* ───────── Camera: gimbal + housing + lens ───────── */}
      <group ref={setGroup("camera")} name="camera">
        <group position={[0, -0.14, 0.5]}>
          <mesh position={[0, 0.07, 0]} material={m.carbon}>
            <boxGeometry args={[0.26, 0.03, 0.06]} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.12, -0.01, 0]} material={m.metal}>
              <boxGeometry args={[0.02, 0.15, 0.07]} />
            </mesh>
          ))}
          <RoundedBox
            args={[0.19, 0.16, 0.18]}
            radius={0.035}
            smoothness={3}
            position={[0, -0.02, 0.02]}
            material={highlight("camera") ?? m.hull}
          />
          <mesh position={[0, -0.02, 0.12]} rotation={[Math.PI / 2, 0, 0]} material={m.glass}>
            <cylinderGeometry args={[0.055, 0.06, 0.05, seg]} />
          </mesh>
          <mesh position={[0, -0.02, 0.146]} material={m.accent}>
            <torusGeometry args={[0.058, 0.005, 8, seg]} />
          </mesh>
        </group>
      </group>

      {/* ───────── Sensors: top spatial sensor, front ToF pair, downward flow sensor ───────── */}
      <group ref={setGroup("sensors")} name="sensors">
        <mesh position={[0, 0.2, -0.04]} material={highlight("sensors") ?? m.metal}>
          <cylinderGeometry args={[0.105, 0.115, 0.06, seg]} />
        </mesh>
        <mesh position={[0, 0.245, -0.04]} material={m.glass}>
          <cylinderGeometry args={[0.1, 0.1, 0.03, seg]} />
        </mesh>
        <mesh position={[0, 0.245, -0.04]} rotation={[Math.PI / 2, 0, 0]} material={m.accent}>
          <torusGeometry args={[0.101, 0.004, 6, seg]} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.22, 0.02, 0.528]} material={m.glass}>
            <boxGeometry args={[0.07, 0.035, 0.012]} />
          </mesh>
        ))}
        <mesh position={[0, -0.105, 0.05]} material={m.glass}>
          <cylinderGeometry args={[0.035, 0.035, 0.015, 16]} />
        </mesh>
      </group>

      {/* ───────── Processing unit: rear compute pod with heat-sink fins ───────── */}
      <group ref={setGroup("processing")} name="processing">
        <RoundedBox
          args={[0.38, 0.07, 0.3]}
          radius={0.02}
          smoothness={2}
          position={[0, 0.17, -0.32]}
          material={highlight("processing") ?? m.hull}
        />
        {Array.from({ length: 7 }).map((_, i) => (
          <mesh key={i} position={[-0.15 + i * 0.05, 0.22, -0.32]} material={m.metal}>
            <boxGeometry args={[0.008, 0.04, 0.26]} />
          </mesh>
        ))}
      </group>

      {/* ───────── Communication: dual antennas + radio module ───────── */}
      <group ref={setGroup("communication")} name="communication">
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.2, 0.12, -0.48]} rotation={[-0.25, 0, s * -0.3]}>
            <mesh position={[0, 0.15, 0]} material={highlight("communication") ?? m.carbon}>
              <cylinderGeometry args={[0.009, 0.012, 0.3, 8]} />
            </mesh>
            <mesh position={[0, 0.31, 0]} material={m.ledWarm}>
              <sphereGeometry args={[0.014, 10, 10]} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 0.115, -0.5]} material={m.metal}>
          <cylinderGeometry args={[0.05, 0.05, 0.025, 20]} />
        </mesh>
      </group>

      {/* ───────── Propulsion: motors, propellers, ducted guards, nav LEDs ───────── */}
      <group ref={setGroup("propulsion")} name="propulsion">
        {MOTOR_CORNERS.map(([sx, sz], i) => (
          <group
            key={`motor-${sx}-${sz}`}
            ref={(el) => {
              motorGroups.current[i] = el;
            }}
            position={[sx * MOTOR_DISTANCE, 0.04, sz * MOTOR_DISTANCE]}
          >
            <mesh material={highlight("propulsion") ?? m.metal}>
              <cylinderGeometry args={[0.075, 0.085, 0.09, seg]} />
            </mesh>
            <mesh position={[0, 0.055, 0]} material={m.dark}>
              <cylinderGeometry args={[0.035, 0.035, 0.03, 16]} />
            </mesh>
            <group
              position={[0, 0.075, 0]}
              ref={(el) => {
                props.current[i] = el;
              }}
            >
              {[0, Math.PI].map((r) => (
                <mesh
                  key={r}
                  rotation={[0.12, r, 0]}
                  position={[Math.cos(r) * 0.15, 0, -Math.sin(r) * 0.15]}
                  material={m.blade}
                >
                  <boxGeometry args={[0.3, 0.006, 0.05]} />
                </mesh>
              ))}
            </group>
            <mesh position={[0, 0.075, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.disc}>
              <circleGeometry args={[0.31, seg]} />
            </mesh>
            {/* duct */}
            <mesh position={[0, 0.06, 0]} material={m.duct}>
              <cylinderGeometry args={[0.36, 0.36, 0.085, seg * 2, 1, true]} />
            </mesh>
            <mesh position={[0, 0.103, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.metal}>
              <torusGeometry args={[0.362, 0.012, 8, seg * 2]} />
            </mesh>
            <mesh position={[0, 0.018, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.carbon}>
              <torusGeometry args={[0.362, 0.01, 8, seg * 2]} />
            </mesh>
            {/* nav LED on the outer duct edge: cyan front, warm rear */}
            <mesh position={[sx * 0.26, 0.06, sz * 0.26]} material={sz > 0 ? m.accent : m.ledWarm}>
              <sphereGeometry args={[0.016, 10, 10]} />
            </mesh>
          </group>
        ))}
      </group>

      {renderPartOverlay
        ? (
            ["frame", "camera", "sensors", "processing", "propulsion", "communication"] as const
          ).map((part) => (
            <PartOverlayFollower key={part} part={part} groups={groups} motorGroups={motorGroups}>
              {renderPartOverlay(part)}
            </PartOverlayFollower>
          ))
        : null}
    </group>
  );
}

const MOTOR_REST = new THREE.Vector3(MOTOR_DISTANCE, 0.04, MOTOR_DISTANCE);

/** Keeps an overlay (label) attached to a part group while it explodes. */
function PartOverlayFollower({
  part,
  groups,
  motorGroups,
  children,
}: {
  part: DronePartKey;
  groups: React.RefObject<Partial<Record<DronePartKey, THREE.Group | null>>>;
  motorGroups: React.RefObject<Array<THREE.Group | null>>;
  children: ReactNode;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    const target = part === "propulsion" ? motorGroups.current[0] : groups.current[part];
    if (!ref.current || !target) return;
    ref.current.position.copy(target.position);
    // Motor groups carry their resting corner position; keep only the explode displacement.
    if (part === "propulsion") ref.current.position.sub(MOTOR_REST);
  });
  return <group ref={ref}>{children}</group>;
}
