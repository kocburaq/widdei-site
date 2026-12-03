"use client";

import { Grid } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { colors } from "@/config/theme";
import type { ProgressRef } from "@/types/three";
import { DroneModel } from "./DroneModel";
import { ScanFrustum, ScanRings } from "./ScanEffect";
import { SceneCanvas, useSceneState } from "./SceneController";

/** Inspection route through the representative facility (world units ≈ metres). */
const ROUTE = [
  [0, 3.2, 7],
  [-3.4, 3.0, -1.5],
  [-3.0, 2.6, -8],
  [0.4, 3.4, -12.5],
  [0.6, 3.0, -17],
  [4.4, 3.2, -21],
  [4.2, 2.8, -26],
  [0, 3.5, -29.5],
] as const;

/** Inspection zones: centre x/z, size w/d. Order matches the DOM waypoint list. */
const ZONES = [
  { id: "A", x: -6, z: -5.5, w: 5, d: 8 },
  { id: "B", x: 2, z: -14, w: 4.5, d: 11 },
  { id: "C", x: 7.2, z: -22.5, w: 4, d: 9 },
  { id: "D", x: 0, z: -29.5, w: 7, d: 4 },
] as const;

/** Camera offsets relative to the drone, blended along the route for cinematic angles. */
const CAMERA_KEYS: Array<[number, number, number]> = [
  [4, 3.6, 7],
  [4.5, 2.6, 4.5],
  [-4.2, 2.8, 3.2],
  [0.4, 7, 4],
];

function useFactoryMaterials() {
  const m = useMemo(
    () => ({
      concrete: new THREE.MeshStandardMaterial({
        color: "#0d1319",
        roughness: 0.95,
        metalness: 0.05,
      }),
      steel: new THREE.MeshStandardMaterial({ color: "#2a3542", roughness: 0.45, metalness: 0.7 }),
      darkSteel: new THREE.MeshStandardMaterial({
        color: "#161e27",
        roughness: 0.5,
        metalness: 0.6,
      }),
      tank: new THREE.MeshStandardMaterial({ color: "#3b4756", roughness: 0.32, metalness: 0.85 }),
      crate: new THREE.MeshStandardMaterial({ color: "#1d2733", roughness: 0.8, metalness: 0.1 }),
      machine: new THREE.MeshStandardMaterial({ color: "#222c38", roughness: 0.4, metalness: 0.6 }),
      hazard: new THREE.MeshBasicMaterial({
        color: colors.signalAmber,
        transparent: true,
        opacity: 0.55,
      }),
      lamp: new THREE.MeshBasicMaterial({ color: "#dfe8f0", toneMapped: false }),
    }),
    [],
  );
  useEffect(() => () => Object.values(m).forEach((x) => x.dispose()), [m]);
  return m;
}

function Facility() {
  const m = useFactoryMaterials();
  const { tier } = useSceneState();
  const columnsZ = [4, -4, -12, -20, -28];
  const rackZ = tier === "low" ? [-19, -23, -27] : [-18, -20.5, -23, -25.5, -28];

  return (
    <group>
      {/* Structural columns, roof trusses, overhead pipes */}
      {columnsZ.map((z) => (
        <group key={`col-${z}`}>
          {[-10, 10].map((x) => (
            <mesh key={x} position={[x, 4, z]} material={m.darkSteel}>
              <boxGeometry args={[0.5, 8, 0.5]} />
            </mesh>
          ))}
          <mesh position={[0, 7.9, z]} material={m.darkSteel}>
            <boxGeometry args={[20.5, 0.35, 0.3]} />
          </mesh>
          {tier !== "low"
            ? [-6, -2, 2, 6].map((x) => (
                <mesh key={`lamp-${x}`} position={[x, 7.55, z]} material={m.lamp}>
                  <boxGeometry args={[1.2, 0.05, 0.18]} />
                </mesh>
              ))
            : null}
        </group>
      ))}
      {[-7.5, 7.5].map((x) => (
        <mesh
          key={`pipe-${x}`}
          position={[x, 6.2, -12]}
          rotation={[Math.PI / 2, 0, 0]}
          material={m.steel}
        >
          <cylinderGeometry args={[0.16, 0.16, 38, 12]} />
        </mesh>
      ))}

      {/* Zone A — tank farm */}
      {[-3, -8].map((z) => (
        <group key={`tank-${z}`} position={[-6, 0, z]}>
          <mesh position={[0, 2, 0]} material={m.tank}>
            <cylinderGeometry args={[1.25, 1.25, 4, 32]} />
          </mesh>
          <mesh position={[0, 4, 0]} material={m.tank}>
            <sphereGeometry args={[1.25, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          </mesh>
          {[0, 1, 2].map((i) => (
            <mesh
              key={i}
              position={[0, 0.8 + i * 1.2, 0]}
              rotation={[Math.PI / 2, 0, 0]}
              material={m.darkSteel}
            >
              <torusGeometry args={[1.27, 0.03, 6, 40]} />
            </mesh>
          ))}
          <mesh position={[1.6, 1.2, 0]} rotation={[0, 0, Math.PI / 2]} material={m.steel}>
            <cylinderGeometry args={[0.12, 0.12, 1, 10]} />
          </mesh>
        </group>
      ))}

      {/* Zone B — production line */}
      <mesh position={[2, 0.45, -14]} material={m.machine}>
        <boxGeometry args={[1.4, 0.9, 12]} />
      </mesh>
      {[-18, -15, -12, -9.5].map((z, i) => (
        <mesh key={`mach-${z}`} position={[2, 1.6, z]} material={m.machine}>
          <boxGeometry args={[2.4, 1.4 + (i % 2) * 0.8, 1.8]} />
        </mesh>
      ))}

      {/* Restricted area marking */}
      <group position={[-3.5, 0.012, -20]}>
        {[
          [0, -2, 6, 0.12],
          [0, 2, 6, 0.12],
          [-3, 0, 0.12, 4],
          [3, 0, 0.12, 4],
        ].map(([x, z, w, d]) => (
          <mesh
            key={`${x}-${z}`}
            position={[x!, 0, z!]}
            rotation={[-Math.PI / 2, 0, 0]}
            material={m.hazard}
          >
            <planeGeometry args={[w!, d!]} />
          </mesh>
        ))}
        <mesh position={[0, 1, 0]} material={m.machine}>
          <boxGeometry args={[2.2, 2, 2]} />
        </mesh>
      </group>

      {/* Zone C — high-bay racks */}
      {rackZ.map((z) => (
        <group key={`rack-${z}`} position={[7.2, 0, z]}>
          {[-0.6, 0.6].map((dz) =>
            [-1.6, 1.6].map((dx) => (
              <mesh key={`${dx}-${dz}`} position={[dx, 2.5, dz]} material={m.steel}>
                <boxGeometry args={[0.08, 5, 0.08]} />
              </mesh>
            )),
          )}
          {[1, 2.2, 3.4, 4.6].map((y) => (
            <group key={y}>
              <mesh position={[0, y, 0]} material={m.darkSteel}>
                <boxGeometry args={[3.3, 0.06, 1.3]} />
              </mesh>
              <mesh position={[((y * 7) % 3) - 1, y + 0.4, 0]} material={m.crate}>
                <boxGeometry args={[0.9, 0.75, 1]} />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* Zone D — loading dock wall */}
      <mesh position={[0, 4, -33]} material={m.concrete}>
        <boxGeometry args={[21, 8, 0.4]} />
      </mesh>
      {[-5, 0, 5].map((x) => (
        <mesh key={`dock-${x}`} position={[x, 2, -32.75]} material={m.darkSteel}>
          <boxGeometry args={[3.2, 4, 0.1]} />
        </mesh>
      ))}
    </group>
  );
}

function Zone({
  zone,
  intensity,
}: {
  zone: (typeof ZONES)[number];
  intensity: { current: number };
}) {
  const fill = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: colors.cyan,
        transparent: true,
        opacity: 0.04,
        depthWrite: false,
      }),
    [],
  );
  const line = useMemo(
    () => new THREE.LineBasicMaterial({ color: colors.cyan, transparent: true, opacity: 0.3 }),
    [],
  );
  const geom = useMemo(() => {
    const hw = zone.w / 2;
    const hd = zone.d / 2;
    return new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-hw, 0, -hd),
      new THREE.Vector3(hw, 0, -hd),
      new THREE.Vector3(hw, 0, hd),
      new THREE.Vector3(-hw, 0, hd),
    ]);
  }, [zone]);
  useEffect(
    () => () => {
      fill.dispose();
      line.dispose();
      geom.dispose();
    },
    [fill, line, geom],
  );

  useFrame(() => {
    fill.opacity = 0.03 + intensity.current * 0.16;
    line.opacity = 0.25 + intensity.current * 0.75;
  });

  return (
    <group position={[zone.x, 0.02, zone.z]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={fill}>
        <planeGeometry args={[zone.w, zone.d]} />
      </mesh>
      <lineLoop geometry={geom} material={line} />
    </group>
  );
}

function smooth(t: number) {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
}

function InspectionFlight({ progress }: { progress: ProgressRef }) {
  const { reducedMotion } = useSceneState();
  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        ROUTE.map(([x, y, z]) => new THREE.Vector3(x, y, z)),
        false,
        "centripetal",
      ),
    [],
  );
  const drone = useRef<THREE.Group>(null);
  const footprint = useRef<THREE.Group>(null);
  const zoneIntensity = useMemo(() => ZONES.map(() => ({ current: 0 })), []);
  const tmp = useMemo(
    () => ({
      pos: new THREE.Vector3(),
      tan: new THREE.Vector3(),
      cam: new THREE.Vector3(),
      look: new THREE.Vector3(),
    }),
    [],
  );
  const smoothed = useRef(progress.current);

  useFrame(({ camera, clock, size }, dt) => {
    const d = Math.min(dt, 0.05);
    smoothed.current += (progress.current - smoothed.current) * (1 - Math.exp(-6 * d));
    const u = Math.min(0.999, Math.max(0.001, smoothed.current));
    curve.getPointAt(u, tmp.pos);
    curve.getTangentAt(u, tmp.tan);
    const hover = reducedMotion ? 0 : Math.sin(clock.elapsedTime * 1.6) * 0.05;

    if (drone.current) {
      drone.current.position.set(tmp.pos.x, tmp.pos.y + hover, tmp.pos.z);
      drone.current.rotation.set(0.12, Math.atan2(tmp.tan.x, tmp.tan.z), -tmp.tan.x * 0.25);
    }
    if (footprint.current) {
      footprint.current.position.set(
        tmp.pos.x + tmp.tan.x * 2.2,
        0.03,
        tmp.pos.z + tmp.tan.z * 2.2,
      );
    }

    ZONES.forEach((z, i) => {
      const dist = Math.hypot(tmp.pos.x - z.x, tmp.pos.z - z.z);
      const target = 1 - smooth((dist - 2) / 5);
      const zi = zoneIntensity[i];
      if (zi) zi.current += (target - zi.current) * (1 - Math.exp(-5 * d));
    });

    // Blend between cinematic camera offsets along the route.
    const seg = u * (CAMERA_KEYS.length - 1);
    const i0 = Math.floor(seg);
    const a = CAMERA_KEYS[i0] ?? CAMERA_KEYS[0]!;
    const b = CAMERA_KEYS[Math.min(i0 + 1, CAMERA_KEYS.length - 1)] ?? a;
    const f = smooth(seg - i0);
    tmp.cam.set(
      tmp.pos.x + a[0] + (b[0] - a[0]) * f,
      tmp.pos.y + a[1] + (b[1] - a[1]) * f,
      tmp.pos.z + a[2] + (b[2] - a[2]) * f,
    );
    camera.position.lerp(tmp.cam, reducedMotion ? 1 : 1 - Math.exp(-3 * d));
    tmp.look.set(tmp.pos.x + tmp.tan.x * 1.5, tmp.pos.y - 1.5, tmp.pos.z + tmp.tan.z * 1.5);
    camera.lookAt(tmp.look);
    // Shift the framing so the drone sits right of the copy on wide screens.
    const cam = camera as THREE.PerspectiveCamera;
    const offset = size.width >= 1024 ? -7 : 0;
    if (cam.filmOffset !== offset) {
      cam.filmOffset = offset;
      cam.updateProjectionMatrix();
    }
  });

  return (
    <>
      <group ref={drone}>
        <group scale={0.6}>
          <DroneModel spin />
        </group>
        {/* camera field of view, tilted forward-down from the gimbal */}
        <ScanFrustum position={[0, -0.1, 0.3]} rotation={[-0.95, 0, 0]} length={3.4} width={1.6} />
        <pointLight position={[0, -0.3, 0.5]} color={colors.cyan} intensity={2.5} distance={5} />
      </group>
      <group ref={footprint}>
        <ScanRings radius={1.2} count={2} period={2.4} opacity={0.4} />
      </group>
      {ZONES.map((z, i) => (
        <Zone key={z.id} zone={z} intensity={zoneIntensity[i]!} />
      ))}
    </>
  );
}

/** Scene 03 — representative facility with scroll-driven autonomous inspection flight. */
export default function FactoryScene({
  progress,
  label,
  fallbackMessage,
}: {
  progress: ProgressRef;
  label: string;
  fallbackMessage: string;
}) {
  return (
    <SceneCanvas
      label={label}
      fallbackMessage={fallbackMessage}
      camera={{ position: [6, 8, 16], fov: 42, near: 0.1, far: 80 }}
    >
      <color attach="background" args={[colors.obsidian]} />
      <fog attach="fog" args={[colors.obsidian, 12, 42]} />
      <ambientLight intensity={0.35} />
      <hemisphereLight args={["#a9bccd", "#0a0f14", 1.1]} />
      <directionalLight position={[8, 14, 6]} intensity={2.2} color="#e8eef4" />
      <directionalLight position={[-10, 6, -20]} intensity={1} color={colors.cyan} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -12]}>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial color="#0a0f14" roughness={0.9} metalness={0.1} />
      </mesh>
      <Grid
        position={[0, 0.006, -12]}
        args={[60, 60]}
        cellSize={1}
        cellThickness={0.5}
        cellColor="#16202a"
        sectionSize={4}
        sectionThickness={0.9}
        sectionColor="#223140"
        fadeDistance={45}
        fadeStrength={1.4}
        infiniteGrid
      />
      <Facility />
      <InspectionFlight progress={progress} />
    </SceneCanvas>
  );
}
