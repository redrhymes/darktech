"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

import { CustomCursor } from "@/components/layout/CustomCursor";
import { Preloader } from "@/components/layout/Preloader";

function SceneFallback() {
  return <div aria-hidden="true" className="scene-fallback fixed inset-0 z-0" />;
}

const GlobalScene = dynamic(
  () => import("@/components/three/GlobalScene"),
  {
    ssr: false,
    loading: SceneFallback
  }
);

type IdleWindow = Window & {
  requestIdleCallback?: (
    callback: () => void,
    options?: { timeout: number }
  ) => number;
  cancelIdleCallback?: (handle: number) => void;
};

export function GlobalExperience() {
  const [loadScene, setLoadScene] = useState(false);

  useEffect(() => {
    const idleWindow = window as IdleWindow;
    let idleHandle: number | undefined;
    let fallbackTimer: number | undefined;

    if (idleWindow.requestIdleCallback) {
      idleHandle = idleWindow.requestIdleCallback(
        () => setLoadScene(true),
        { timeout: 1500 }
      );
    } else {
      fallbackTimer = window.setTimeout(() => setLoadScene(true), 200);
    }

    return () => {
      if (idleHandle !== undefined) {
        idleWindow.cancelIdleCallback?.(idleHandle);
      }
      if (fallbackTimer !== undefined) window.clearTimeout(fallbackTimer);
    };
  }, []);

  return (
    <>
      {loadScene ? <GlobalScene /> : <SceneFallback />}
      <Preloader />
      <CustomCursor />
    </>
  );
}
