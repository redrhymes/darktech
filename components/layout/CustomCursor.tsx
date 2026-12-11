"use client";

import { motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useState } from "react";

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [viewProject, setViewProject] = useState(false);
  const x = useMotionValue(-40);
  const y = useMotionValue(-40);
  const springX = useSpring(x, { stiffness: 500, damping: 38, mass: 0.35 });
  const springY = useSpring(y, { stiffness: 500, damping: 38, mass: 0.35 });

  useEffect(() => {
    const pointerQuery = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (min-width: 768px)"
    );
    if (!pointerQuery.matches) return;

    setEnabled(true);
    document.body.classList.add("custom-cursor-enabled");

    const onPointerMove = (event: PointerEvent) => {
      x.set(event.clientX);
      y.set(event.clientY);
    };
    const onPointerOver = (event: PointerEvent) => {
      const target = event.target as HTMLElement | null;
      const project = target?.closest("[data-cursor='view']");
      const interactive = target?.closest("a, button, [role='button']");
      setViewProject(Boolean(project));
      setHovering(Boolean(project || interactive));
    };
    const onPointerOut = (event: PointerEvent) => {
      if (!event.relatedTarget) {
        setHovering(false);
        setViewProject(false);
      }
    };
    const onQueryChange = (event: MediaQueryListEvent) => {
      if (!event.matches) setEnabled(false);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerover", onPointerOver);
    document.addEventListener("pointerout", onPointerOut);
    pointerQuery.addEventListener("change", onQueryChange);

    return () => {
      document.body.classList.remove("custom-cursor-enabled");
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerover", onPointerOver);
      document.removeEventListener("pointerout", onPointerOut);
      pointerQuery.removeEventListener("change", onQueryChange);
    };
  }, [x, y]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[10001]">
      <motion.span
        className="fixed left-[-2px] top-[-2px] size-1 rounded-full bg-[#0A0A0A]"
        style={{ x: springX, y: springY }}
      />
      <motion.span
        className={`fixed grid place-items-center rounded-full font-medium ${
          viewProject
            ? "left-[-42px] top-[-42px] size-[84px] bg-white text-base text-[#0A0A0A] shadow-[0_8px_24px_rgba(0,0,0,0.18)]"
            : "left-[-18px] top-[-18px] size-9 border border-white text-[9px] text-white mix-blend-difference"
        }`}
        animate={{
          scale: viewProject ? 1 : hovering ? 1.45 : 1,
          borderColor: "rgba(255,255,255,0.95)",
          backgroundColor: viewProject ? "#FFFFFF" : "rgba(255,255,255,0)"
        }}
        transition={{
          duration: 0.2,
          ease: "easeOut",
          type: "spring",
          stiffness: 420,
          damping: 32
        }}
        style={{ x: springX, y: springY }}
      >
        {viewProject ? "View" : ""}
      </motion.span>
    </div>
  );
}
