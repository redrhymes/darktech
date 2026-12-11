"use client";

import { useEffect, useState } from "react";

export function useViewportScale() {
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const updateScale = () => {
      setScale(Math.min(1.25, Math.max(0.6, window.innerWidth / 1900)));
    };

    updateScale();
    window.addEventListener("resize", updateScale, { passive: true });

    return () => window.removeEventListener("resize", updateScale);
  }, []);

  return scale;
}
