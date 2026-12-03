"use client";

import { useFrame, type ThreeElements } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { colors } from "@/config/theme";
import { useSceneState } from "./SceneController";

/** Expanding floor rings — a calm "sensing" pulse under the drone. */
export function ScanRings({
  radius = 1.4,
  count = 3,
  period = 3.2,
  opacity = 0.35,
  ...props
}: {
  radius?: number;
  count?: number;
  period?: number;
  opacity?: number;
} & ThreeElements["group"]) {
  const { reducedMotion } = useSceneState();
  const rings = useRef<Array<THREE.Mesh | null>>([]);
  const mats = useMemo(
    () =>
      Array.from(
        { length: count },
        () =>
          new THREE.MeshBasicMaterial({
            color: colors.cyan,
            transparent: true,
            opacity: 0,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            side: THREE.DoubleSide,
          }),
      ),
    [count],
  );
  useEffect(() => () => mats.forEach((m) => m.dispose()), [mats]);

  useFrame(({ clock }) => {
    const t = reducedMotion ? 0.5 * period : clock.elapsedTime;
    rings.current.forEach((ring, i) => {
      if (!ring) return;
      const phase = (((t / period + i / count) % 1) + 1) % 1;
      const s = 0.15 + phase * 0.85;
      ring.scale.set(s, s, s);
      const m = mats[i];
      if (m) m.opacity = opacity * Math.sin(Math.PI * phase);
    });
  });

  return (
    <group {...props}>
      {mats.map((m, i) => (
        <mesh
          key={i}
          ref={(el) => {
            rings.current[i] = el;
          }}
          rotation={[-Math.PI / 2, 0, 0]}
          material={m}
        >
          <ringGeometry args={[radius * 0.97, radius, 96]} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Camera field-of-view frustum: a translucent rectangular pyramid with crisp edges,
 * apex at the group origin, opening along local -Y.
 */
export function ScanFrustum({
  length = 3,
  width = 1.6,
  opacity = 0.09,
  ...props
}: { length?: number; width?: number; opacity?: number } & ThreeElements["group"]) {
  const { reducedMotion } = useSceneState();
  const geom = useMemo(() => {
    const g = new THREE.ConeGeometry(width, length, 4, 1, true);
    g.rotateY(Math.PI / 4);
    g.translate(0, -length / 2, 0); // apex at origin, opening toward -Y
    return g;
  }, [length, width]);
  const edges = useMemo(() => new THREE.EdgesGeometry(geom, 1), [geom]);
  const fill = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: colors.cyan,
        transparent: true,
        opacity,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    [opacity],
  );
  const line = useMemo(
    () => new THREE.LineBasicMaterial({ color: colors.cyan, transparent: true, opacity: 0.55 }),
    [],
  );
  const sweep = useRef<THREE.Mesh>(null);
  const sweepMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: colors.cyanSoft,
        transparent: true,
        opacity: 0.25,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    [],
  );

  useEffect(
    () => () => {
      geom.dispose();
      edges.dispose();
      fill.dispose();
      line.dispose();
      sweepMat.dispose();
    },
    [geom, edges, fill, line, sweepMat],
  );

  // A scan plane travels from apex to base, scaled to the frustum cross-section.
  useFrame(({ clock }) => {
    if (!sweep.current) return;
    const phase = reducedMotion ? 0.7 : (clock.elapsedTime * 0.6) % 1;
    const d = 0.1 + phase * 0.9;
    sweep.current.position.y = -length * d;
    const s = width * d * Math.SQRT2;
    sweep.current.scale.set(s, s, 1);
    sweepMat.opacity = 0.28 * Math.sin(Math.PI * phase);
  });

  return (
    <group {...props}>
      <mesh geometry={geom} material={fill} />
      <lineSegments geometry={edges} material={line} />
      <mesh ref={sweep} rotation={[-Math.PI / 2, 0, 0]} material={sweepMat}>
        <planeGeometry args={[1, 1]} />
      </mesh>
    </group>
  );
}
