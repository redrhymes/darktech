"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

import { siteConfig } from "@/lib/data";

const MINIMUM_DISPLAY_MS = 1200;
const MAXIMUM_DISPLAY_MS = 2500;
const CURTAIN_EXIT_MS = 750;
const CONTENT_EXIT_MS = 220;

export function Preloader() {
  const reducedMotion = useReducedMotion() ?? false;
  const [visible, setVisible] = useState(true);
  const [exiting, setExiting] = useState(false);
  useEffect(() => {
    let loaded = document.readyState === "complete";
    let minimumElapsed = false;
    let exitStarted = false;
    let exitTimer: number | undefined;
    const contentExitMs = reducedMotion ? 0 : CONTENT_EXIT_MS;
    const startExit = () => {
      if (exitStarted) return;
      exitStarted = true;
      setExiting(true);
      exitTimer = window.setTimeout(
        () => setVisible(false),
        contentExitMs
      );
    };

    const hideIfReady = () => {
      if (loaded && minimumElapsed) startExit();
    };

    const onLoad = () => {
      loaded = true;
      hideIfReady();
    };

    window.addEventListener("load", onLoad, { once: true });
    const hideTimer = window.setTimeout(() => {
      minimumElapsed = true;
      hideIfReady();
    }, MINIMUM_DISPLAY_MS);
    const maximumTimer = window.setTimeout(
      startExit,
      MAXIMUM_DISPLAY_MS - CURTAIN_EXIT_MS - contentExitMs
    );

    return () => {
      window.removeEventListener("load", onLoad);
      window.clearTimeout(hideTimer);
      window.clearTimeout(maximumTimer);
      if (exitTimer !== undefined) window.clearTimeout(exitTimer);
    };
  }, [reducedMotion]);

  return (
    <AnimatePresence>
      {visible ? (
        <motion.div
          aria-label="Loading"
          aria-live="polite"
          role="status"
          initial={false}
          animate={{ y: 0 }}
          exit={
            reducedMotion
              ? { y: 0, opacity: 0, transition: { duration: 0 } }
              : {
                  y: "-100%",
                  transition: {
                    duration: 0.75,
                    ease: [0.76, 0, 0.24, 1]
                  }
                }
          }
          className="fixed inset-0 z-[10000] flex items-center justify-center bg-[#FFFFFF]"
        >
          <motion.div
            animate={
              exiting
                ? { y: reducedMotion ? 0 : -12, opacity: 0 }
                : { y: 0, opacity: 1 }
            }
            transition={{
              duration: reducedMotion ? 0 : CONTENT_EXIT_MS / 1000,
              ease: [0.22, 1, 0.36, 1]
            }}
            className="w-[min(18rem,72vw)]"
          >
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: reducedMotion ? 0 : 0.45 }}
              className="font-heading text-3xl font-semibold tracking-[-0.06em] text-black"
            >
              {siteConfig.name}
              <span className="text-black">.</span>
            </motion.p>
            <div className="mt-7 h-px overflow-hidden bg-black/10">
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{
                  duration: reducedMotion ? 0 : MINIMUM_DISPLAY_MS / 1000,
                  ease: "easeInOut"
                }}
                className="h-full origin-left bg-black shadow-[0_0_16px_rgba(0,0,0,0.12)]"
              />
            </div>
            <p className="mt-3 text-[10px] font-medium uppercase tracking-[0.22em] text-black/45">
              Turning attention into revenue
            </p>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
