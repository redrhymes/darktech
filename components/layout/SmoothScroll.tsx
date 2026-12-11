"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";

import {
  pageScroll,
  pageScrollProgress,
  pageScrollVelocity
} from "@/lib/scroll";

type SmoothScrollProps = {
  children: ReactNode;
};

export function SmoothScroll({ children }: SmoothScrollProps) {
  const pathname = usePathname();
  const previousPathname = useRef(pathname);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const reportNativeProgress = () => {
      const range =
        document.documentElement.scrollHeight - window.innerHeight;
      const scroll = window.scrollY;
      pageScroll.set(scroll);
      pageScrollProgress.set(range > 0 ? scroll / range : 0);
      pageScrollVelocity.set(0);
    };

    reportNativeProgress();
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion) {
      window.addEventListener("scroll", reportNativeProgress, {
        passive: true
      });
      window.addEventListener("resize", reportNativeProgress, {
        passive: true
      });
      return () => {
        window.removeEventListener("scroll", reportNativeProgress);
        window.removeEventListener("resize", reportNativeProgress);
      };
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (time: number) =>
        Math.min(1, 1.001 - Math.pow(2, -10 * time)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.4,
      syncTouch: false,
      autoResize: true
    });
    lenisRef.current = lenis;
    let active = true;

    const eagerImageLoads = Array.from(document.images)
      .filter((image) => image.loading !== "lazy" && !image.complete)
      .map(
        (image) =>
          new Promise<void>((resolve) => {
            image.addEventListener("load", () => resolve(), { once: true });
            image.addEventListener("error", () => resolve(), { once: true });
          })
      );
    void Promise.all([document.fonts.ready, ...eagerImageLoads]).then(() => {
      if (active) lenis.resize();
    });

    let frameId = 0;

    const frame = (time: number) => {
      lenis.raf(time);
      frameId = window.requestAnimationFrame(frame);
    };

    lenis.on("scroll", ({ scroll, limit, velocity }) => {
      pageScroll.set(scroll);
      pageScrollProgress.set(limit > 0 ? scroll / limit : 0);
      pageScrollVelocity.set(velocity);
    });
    frameId = window.requestAnimationFrame(frame);

    const handleScrollLock = (event: Event) => {
      const locked = (event as CustomEvent<{ locked?: boolean }>).detail
        ?.locked;
      if (locked) {
        lenis.stop();
      } else {
        lenis.start();
      }
    };

    const handleAnchorClick = (event: MouseEvent) => {
      const element = event.target as HTMLElement;
      const anchor = element.closest<HTMLAnchorElement>('a[href*="#"]');

      if (!anchor) {
        return;
      }

      const destination = new URL(anchor.href, window.location.href);

      if (
        destination.pathname !== window.location.pathname ||
        !destination.hash
      ) {
        return;
      }

      const target = document.querySelector<HTMLElement>(destination.hash);

      if (!target) {
        return;
      }

      event.preventDefault();
      lenis.scrollTo(target, {
        offset: -88,
        duration: 1.2
      });

      window.history.pushState(null, "", destination.hash);
    };

    window.addEventListener("darktech:scroll-lock", handleScrollLock);
    document.addEventListener("click", handleAnchorClick, true);

    return () => {
      active = false;
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("darktech:scroll-lock", handleScrollLock);
      document.removeEventListener("click", handleAnchorClick, true);
      window.removeEventListener("scroll", reportNativeProgress);
      window.removeEventListener("resize", reportNativeProgress);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (previousPathname.current === pathname) return;
    previousPathname.current = pathname;

    const frameId = window.requestAnimationFrame(() => {
      const hash = window.location.hash;
      const target = hash ? document.querySelector<HTMLElement>(hash) : null;
      const lenis = lenisRef.current;

      lenis?.start();
      lenis?.resize();
      if (target && lenis) {
        lenis.scrollTo(target, { offset: -88, duration: 1.2 });
      } else if (target) {
        target.scrollIntoView({ behavior: "auto" });
      } else if (lenis) {
        lenis.scrollTo(0, { immediate: true });
      } else {
        window.scrollTo(0, 0);
      }
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [pathname]);

  return children;
}
