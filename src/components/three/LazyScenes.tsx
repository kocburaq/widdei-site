"use client";

/**
 * Code-split entry points for every WebGL scene. Three.js / R3F are only
 * downloaded when a scene is actually rendered, and never on the server.
 */
import dynamic from "next/dynamic";

const placeholder = () => <div className="h-full w-full" aria-hidden />;

export const LazyDroneScene = dynamic(() => import("./DroneScene"), {
  ssr: false,
  loading: placeholder,
});
export const LazyFactoryScene = dynamic(() => import("./FactoryScene"), {
  ssr: false,
  loading: placeholder,
});
export const LazyDroneExplodedView = dynamic(() => import("./DroneExplodedView"), {
  ssr: false,
  loading: placeholder,
});
