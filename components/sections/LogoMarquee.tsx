"use client";

import { useEffect, useRef } from "react";
import { useMotionValueEvent } from "framer-motion";

import { pageScrollVelocity } from "@/lib/scroll";

import { trustContent } from "@/lib/data";

const firstRow = "Strategy • Creative • Media • Growth •";
const secondRow = "Growth • Media • Creative • Strategy •";

type MarqueeRowProps = {
  text: string;
  direction: "right" | "left";
  outlined?: boolean;
  trackRef: (element: HTMLDivElement | null) => void;
};

function MarqueeRow({
  text,
  direction,
  outlined = false,
  trackRef
}: MarqueeRowProps) {
  return (
    <div className="overflow-hidden">
      <div
        ref={trackRef}
        className="flex w-max will-change-transform"
        data-direction={direction}
      >
        {[0, 1].map((copy) => (
          <div
            key={copy}
            aria-hidden={copy === 1 ? "true" : undefined}
            className="shrink-0 whitespace-nowrap pr-8 font-heading text-[9vw] font-medium leading-[0.95] tracking-[-0.065em] sm:pr-12"
            style={
              outlined
                ? {
                    color: "transparent",
                    WebkitTextStroke: "1px #BDBDBD"
                  }
                : { color: "rgba(10, 10, 10, 0.85)" }
            }
          >
            {text}
          </div>
        ))}
      </div>
    </div>
  );
}

export function LogoMarquee() {
  const rightwardTrack = useRef<HTMLDivElement | null>(null);
  const leftwardTrack = useRef<HTMLDivElement | null>(null);
  const scrollVelocity = useRef(0);

  useMotionValueEvent(pageScrollVelocity, "change", (velocity) => {
    scrollVelocity.current = Number.isFinite(velocity) ? velocity : 0;
  });

  useEffect(() => {
    let previousTime = 0;
    let rightwardOffset = 0;
    let leftwardOffset = 0;

    const animate = (time: number) => {
      if (previousTime === 0) previousTime = time;
      const elapsed = Math.min((time - previousTime) / 1000, 0.05);
      previousTime = time;

      const scrollInfluence =
        Math.max(-1.5, Math.min(1.5, scrollVelocity.current)) * 32;

      if (rightwardTrack.current) {
        const track = rightwardTrack.current;
        const loopWidth = track.scrollWidth / 2;
        if (loopWidth > 0) {
          rightwardOffset =
            ((rightwardOffset +
              (44 + scrollInfluence) * elapsed +
              loopWidth) %
              loopWidth);
          track.style.transform = `translate3d(${rightwardOffset - loopWidth}px, 0, 0)`;
        }
      }

      if (leftwardTrack.current) {
        const track = leftwardTrack.current;
        const loopWidth = track.scrollWidth / 2;
        if (loopWidth > 0) {
          leftwardOffset =
            ((leftwardOffset +
              (44 + scrollInfluence) * elapsed +
              loopWidth) %
              loopWidth);
          track.style.transform = `translate3d(${-leftwardOffset}px, 0, 0)`;
        }
      }

      frameId = window.requestAnimationFrame(animate);
    };

    let frameId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, []);

  return (
    <section
      aria-label="Client brands and services"
      className="section-dark relative overflow-hidden border-y border-border py-8 sm:py-10"
    >
      <div className="site-container">
        <p className="text-center text-[10px] font-semibold uppercase tracking-[0.24em] text-white/40 sm:text-xs">
          {trustContent.label}
        </p>
        <div className="mx-auto mt-5 grid max-w-5xl grid-cols-2 gap-x-6 gap-y-3 text-center sm:grid-cols-3 sm:gap-x-10">
          {trustContent.logos.slice(0, 6).map((logo) => (
            <span
              key={logo}
              className="font-heading text-sm font-medium tracking-[-0.02em] text-white/35 sm:text-base"
            >
              {logo}
            </span>
          ))}
        </div>
      </div>

      <div
        className="mx-auto mt-8 flex max-w-[100rem] flex-col gap-1 [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)] sm:mt-10 sm:gap-2"
        aria-label="Strategy, creative, media and growth"
      >
        <MarqueeRow
          text={firstRow}
          direction="right"
          trackRef={(element) => {
            rightwardTrack.current = element;
          }}
        />
        <MarqueeRow
          text={secondRow}
          direction="left"
          outlined
          trackRef={(element) => {
            leftwardTrack.current = element;
          }}
        />
      </div>
    </section>
  );
}
