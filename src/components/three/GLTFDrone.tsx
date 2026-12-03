"use client";

import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { ModelAsset } from "@/config/assets";
import { DRONE_PARTS, type DronePartKey } from "@/types/three";
import { easeExplode, EXPLODE_OFFSETS, PROPULSION_EXPLODE } from "./droneParts";
import type { DroneRenderProps } from "./ProceduralDrone";
import { useSceneState } from "./SceneController";

interface PartNode {
  node: THREE.Object3D;
  part: DronePartKey;
  rest: THREE.Vector3;
  /** Normalised horizontal direction from the model centre (propulsion explode). */
  dir: THREE.Vector2;
  isRotor: boolean;
}

function matchPart(name: string, asset: ModelAsset): DronePartKey | null {
  const n = name.toLowerCase();
  for (const part of DRONE_PARTS) {
    if (asset.partNodes[part]?.some((prefix) => n.startsWith(prefix.toLowerCase()))) return part;
  }
  return null;
}

/**
 * Loads a real drone GLB (Draco / Meshopt supported) and maps its nodes onto the
 * WIDDEI part contract so the exploded view and propeller spin keep working.
 */
export function GLTFDrone({
  asset,
  explode,
  spin = true,
}: DroneRenderProps & { asset: ModelAsset }) {
  const gltf = useGLTF(asset.url, asset.dracoPath, asset.meshopt);
  const { reducedMotion } = useSceneState();
  const scene = useMemo(() => gltf.scene.clone(true), [gltf.scene]);
  const smoothed = useRef(0);

  const parts = useMemo(() => {
    const out: PartNode[] = [];
    scene.traverse((obj) => {
      if (obj === scene) return;
      const part = matchPart(obj.name, asset);
      if (!part) return;
      // Skip nodes whose ancestor is already mapped (move the whole sub-assembly).
      let p = obj.parent;
      while (p && p !== scene) {
        if (out.some((o) => o.node === p)) return;
        p = p.parent;
      }
      const lname = obj.name.toLowerCase();
      out.push({
        node: obj,
        part,
        rest: obj.position.clone(),
        dir: new THREE.Vector2(obj.position.x, obj.position.z).normalize(),
        isRotor: lname.startsWith("prop") || lname.startsWith("rotor"),
      });
    });
    return out;
  }, [scene, asset]);

  useFrame((_, dt) => {
    const delta = Math.min(dt, 0.05);
    smoothed.current +=
      (easeExplode(explode?.current ?? 0) - smoothed.current) * (1 - Math.exp(-8 * delta));
    const e = smoothed.current;
    for (const { node, part, rest, dir, isRotor } of parts) {
      if (part === "propulsion") {
        node.position.set(
          rest.x + dir.x * PROPULSION_EXPLODE.radial * e,
          rest.y + PROPULSION_EXPLODE.lift * e,
          rest.z + dir.y * PROPULSION_EXPLODE.radial * e,
        );
        if (isRotor && spin && !reducedMotion) node.rotation.y += 38 * delta * (1 - e * 0.85);
      } else {
        const o = EXPLODE_OFFSETS[part];
        node.position.set(rest.x + o[0] * e, rest.y + o[1] * e, rest.z + o[2] * e);
      }
    }
  });

  return (
    <primitive
      object={scene}
      scale={asset.scale}
      rotation={asset.rotation}
      position={asset.position}
    />
  );
}
