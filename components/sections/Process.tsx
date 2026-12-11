"use client";

import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue
} from "framer-motion";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";

import { processSteps, type ProcessStep } from "@/lib/data";

type ProcessStyle = CSSProperties & {
  "--k": number;
};

function ProcessImage({
  step,
  className = ""
}: {
  step: ProcessStep;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={`process-image ${className}`}>
      {failed ? (
        <div className="process-image-fallback" role="img" aria-label={step.imageAlt}>
          <span>
            Add image: {step.image} (840 x 1050)
          </span>
        </div>
      ) : (
        <Image
          src={step.image}
          alt={step.imageAlt}
          fill
          sizes="(min-width: 1024px) 280px, 200px"
          loading="lazy"
          onError={() => setFailed(true)}
          className="process-image-asset"
        />
      )}
    </div>
  );
}

function ProcessMarquee({ scrollY }: { scrollY: MotionValue<number> }) {
  const pairRef = useRef<HTMLDivElement>(null);
  const [pairWidth, setPairWidth] = useState(0);
  const x = useTransform(scrollY, (value) =>
    pairWidth > 0 ? -((value * 0.9) % pairWidth) : 0
  );

  useEffect(() => {
    const pair = pairRef.current;
    if (!pair) return;

    const measure = () => setPairWidth(pair.getBoundingClientRect().width);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(pair);

    return () => observer.disconnect();
  }, []);

  return (
    <div className="process-marquee" aria-hidden="true">
      <motion.div className="process-marquee-row" style={{ x }}>
        {Array.from({ length: 8 }, (_, index) => (
          <div
            className="process-marquee-pair"
            key={index}
            ref={index === 0 ? pairRef : undefined}
          >
            <span className="process-marquee-item process-marquee-dark">
              ✱ OUR PROCESS
            </span>
            <span className="process-marquee-item process-marquee-grey">
              ✱ OUR PROCESS
            </span>
          </div>
        ))}
      </motion.div>
    </div>
  );
}

function ProcessOrbitCard({
  step,
  index,
  progress,
  radius,
  apexY,
  spacing,
  scale,
  viewportWidth
}: {
  step: ProcessStep;
  index: number;
  progress: MotionValue<number>;
  radius: number;
  apexY: number;
  spacing: number;
  scale: number;
  viewportWidth: number;
}) {
  const angle = useTransform(progress, (value) => (value - index) * spacing);
  const x = useTransform(progress, (value) => {
    const radians = ((value - index) * spacing * Math.PI) / 180;
    return radius * Math.sin(radians);
  });
  const y = useTransform(progress, (value) => {
    const radians = ((value - index) * spacing * Math.PI) / 180;
    return radius * (1 - Math.cos(radians));
  });
  const rotate = useTransform(progress, (value) => (value - index) * spacing * 0.4);
  const opacity = useTransform(angle, (value) =>
    Math.max(0, 1 - (Math.abs(value) / 52) ** 1.4)
  );
  const blur = useTransform(
    angle,
    (value) =>
      `blur(${Math.min(8, 7 * (Math.abs(value) / 50) ** 1.2)}px)`
  );
  const visibility = useTransform(angle, (value) =>
    Math.abs(value) > 52 ? "hidden" : "visible"
  );
  const pointerEvents = useTransform(angle, (value) =>
    Math.abs(value) > 52 ? "none" : "auto"
  );
  const zIndex = useTransform(
    progress,
    (value) => 100 - Math.round(Math.abs(value - index) * 10)
  );
  const isSmall = viewportWidth < 1024;
  const imageWidth = isSmall ? 200 : 280 * scale;
  const imageHeight = isSmall ? 250 : 350 * scale;
  const labelSize = isSmall ? 13 : 15 * scale;
  const imageTop = labelSize * 1.2 / 2 + 6 * scale + 31 * scale;

  return (
    <motion.div
      className="process-orbit-group"
      style={{
        left: "50%",
        top: apexY,
        width: imageWidth,
        marginLeft: -imageWidth / 2,
        x,
        y,
        rotate,
        opacity,
        filter: blur,
        visibility,
        pointerEvents,
        zIndex
      }}
    >
      <span className="process-orbit-label">
        [ STEP {step.number} ]
      </span>
      <div
        className="process-orbit-image-wrap"
        style={{
          top: imageTop,
          width: imageWidth,
          height: imageHeight,
          borderRadius: 20 * scale
        }}
      >
        <ProcessImage step={step} />
      </div>
    </motion.div>
  );
}

function ProcessTextCard({
  step,
  index,
  progress,
  top,
  width,
  scale
}: {
  step: ProcessStep;
  index: number;
  progress: MotionValue<number>;
  top: number;
  width: number;
  scale: number;
}) {
  const y = useTransform(progress, (value) => {
    const d = value - index;
    return d < 0
      ? 250 * scale * Math.abs(d)
      : d > 0
        ? 500 * scale * d
        : 0;
  });
  const opacity = useTransform(progress, (value) => {
    const d = value - index;
    return d < 0
      ? Math.max(0, 1 - Math.abs(d) ** 0.85)
      : d > 0
        ? Math.max(0, 1 - 2.6 * d)
        : 1;
  });
  const filter = useTransform(progress, (value) => {
    const d = value - index;
    const amount = d < 0 ? 8 * Math.abs(d) : 10 * d;
    return `blur(${Math.max(0, amount)}px)`;
  });
  const zIndex = useTransform(
    progress,
    (value) => 100 - Math.round(Math.abs(value - index) * 10)
  );

  return (
    <motion.article
      className="process-text-card"
      aria-hidden="true"
      style={{
        top,
        width,
        marginLeft: -width / 2,
        y,
        opacity,
        filter,
        zIndex
      }}
    >
      <h3>{step.title}</h3>
      <p>{step.description}</p>
    </motion.article>
  );
}

export function Process() {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const stageInView = useInView(stageRef, { amount: 0.1 });
  const [viewport, setViewport] = useState({ width: 1920, height: 910 });
  const scale = Math.min(
    1.25,
    Math.max(0.6, Math.min(viewport.width / 1920, viewport.height / 910))
  );
  const isSmall = viewport.width < 1024;
  const radius = isSmall ? viewport.width * 1.3 : 760 * scale;
  const apexY = isSmall ? 150 : 210 * scale;
  const spacing = isSmall ? 28 : 50;
  const textWidth = isSmall ? viewport.width * 0.9 : 680 * scale;
  const textTop = apexY + 417 * scale;

  const { scrollY, scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"]
  });
  const smoothedStep = useTransform(scrollYProgress, (progress) => {
    const s = Math.min(4, Math.max(0, progress * 4.5));
    const start = Math.floor(s);
    const fraction = s - start;
    const x = Math.min(1, Math.max(0, (fraction - 0.35) / 0.65));
    const eased = x * x * x * (x * (x * 6 - 15) + 10);
    return start + eased;
  });
  const stepProgress = useSpring(smoothedStep, {
    stiffness: 120,
    damping: 28,
    mass: 0.5
  });

  useEffect(() => {
    const updateViewport = () => {
      setViewport({
        width: window.innerWidth,
        height: window.innerHeight
      });
    };

    updateViewport();
    window.addEventListener("resize", updateViewport, { passive: true });
    return () => window.removeEventListener("resize", updateViewport);
  }, []);

  const sectionStyle: ProcessStyle = { "--k": scale };

  return (
    <section
      id="process"
      className="process-section"
      style={sectionStyle}
    >
      {!prefersReducedMotion ? (
        <div className="process-track" ref={trackRef}>
          <div
            className="process-stage"
            ref={stageRef}
            role="region"
            aria-label="Our process"
            style={{
              willChange: stageInView ? "transform, opacity" : "auto"
            }}
          >
            <div className="process-stage-visuals" aria-hidden="true">
              <ProcessMarquee scrollY={scrollY} />
              <div
                className="process-arc-mask"
                style={{
                  width: radius * 2,
                  height: radius * 2,
                  top: apexY,
                  marginLeft: -radius
                }}
              >
                <svg
                  className="process-arc"
                  viewBox="0 0 1520 1520"
                  aria-hidden="true"
                >
                  <circle
                    cx="760"
                    cy="760"
                    r="759.5"
                    fill="none"
                    stroke="rgba(10, 10, 10, 0.45)"
                    strokeWidth={scale}
                    strokeDasharray={`${2 * scale} ${5 * scale}`}
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              </div>
              {processSteps.map((step, index) => (
                <ProcessOrbitCard
                  key={step.number}
                  step={step}
                  index={index}
                  progress={stepProgress}
                  radius={radius}
                  apexY={apexY}
                  spacing={spacing}
                  scale={scale}
                  viewportWidth={viewport.width}
                />
              ))}
              {processSteps.map((step, index) => (
                <ProcessTextCard
                  key={step.number}
                  step={step}
                  index={index}
                  progress={stepProgress}
                  top={textTop}
                  width={textWidth}
                  scale={scale}
                />
              ))}
            </div>
          </div>
        </div>
      ) : null}

      <ol className="process-list" aria-label="Darktech process">
        {processSteps.map((step, index) => (
          <motion.li
            key={step.number}
            className="process-list-item"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, delay: index * 0.04 }}
          >
            <ProcessImage step={step} className="process-list-image" />
            <span className="process-list-label">[ STEP {step.number} ]</span>
            <h2>{step.title}</h2>
            <p>{step.description}</p>
          </motion.li>
        ))}
      </ol>

      <style jsx global>{`
        .process-section {
          --k: 1;
          position: relative;
          width: 100%;
          padding-top: calc(120px * var(--k));
          background: #f6f6f6;
          color: #0a0a0a;
        }

        .process-track {
          position: relative;
          width: 100%;
          height: 550vh;
        }

        .process-stage {
          position: sticky;
          top: 0;
          z-index: 20;
          width: 100%;
          height: 100vh;
          overflow: clip;
          isolation: isolate;
        }

        .process-stage-visuals {
          position: absolute;
          inset: 0;
          overflow: clip;
        }

        .process-marquee {
          position: absolute;
          z-index: 1;
          top: 0;
          left: 0;
          width: 100%;
          overflow: hidden;
          line-height: 0.95;
          white-space: nowrap;
          pointer-events: none;
        }

        .process-marquee-row,
        .process-marquee-pair {
          display: flex;
          width: max-content;
          align-items: flex-start;
        }

        .process-marquee-pair {
          gap: calc(40px * var(--k));
          padding-right: calc(40px * var(--k));
        }

        .process-marquee-item {
          flex: none;
          font-family: var(--font-inter), sans-serif;
          font-size: calc(clamp(72px, 8.85vw, 170px) * var(--k));
          font-weight: 800;
          letter-spacing: -0.02em;
          line-height: 0.95;
          text-transform: uppercase;
        }

        .process-marquee-dark {
          color: #0a0a0a;
        }

        .process-marquee-grey {
          color: #8f8f8f;
        }

        .process-arc-mask {
          position: absolute;
          left: 50%;
          -webkit-mask-image: linear-gradient(
            to bottom,
            #000 0,
            #000 calc(100% - 160px * var(--k)),
            transparent 100%
          );
          mask-image: linear-gradient(
            to bottom,
            #000 0,
            #000 calc(100% - 160px * var(--k)),
            transparent 100%
          );
          pointer-events: none;
        }

        .process-arc {
          display: block;
          width: 100%;
          height: 100%;
          overflow: visible;
        }

        .process-orbit-group {
          position: absolute;
          height: 1px;
          transform-origin: top center;
          pointer-events: none;
        }

        .process-orbit-label {
          position: absolute;
          top: 0;
          left: 50%;
          display: block;
          padding: calc(6px * var(--k)) calc(11px * var(--k));
          border-radius: calc(4px * var(--k));
          background: #0a0a0a;
          color: #fff;
          font-size: calc(15px * var(--k));
          font-weight: 500;
          line-height: 1.2;
          white-space: nowrap;
          transform: translate(-50%, -50%);
        }

        .process-orbit-image-wrap {
          position: absolute;
          left: 50%;
          overflow: hidden;
          border-radius: calc(20px * var(--k));
          background: #e6e6e6;
          transform: translateX(-50%);
        }

        .process-image {
          position: relative;
          width: 100%;
          height: 100%;
          overflow: hidden;
          border-radius: inherit;
          background: linear-gradient(145deg, #e6e6e6 0%, #cfcfcf 100%);
        }

        .process-image-asset {
          object-fit: cover;
          filter: grayscale(1);
        }

        .process-image-fallback {
          position: absolute;
          inset: 0;
          display: grid;
          place-items: center;
          padding: calc(12px * var(--k));
          background: linear-gradient(145deg, #e6e6e6 0%, #cfcfcf 100%);
          color: rgba(10, 10, 10, 0.45);
          font-size: calc(13px * var(--k));
          font-weight: 400;
          line-height: 1.4;
          text-align: center;
        }

        .process-text-card {
          position: absolute;
          left: 50%;
          display: flex;
          min-height: calc(187px * var(--k));
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: calc(22px * var(--k)) calc(32px * var(--k))
            calc(28px * var(--k));
          border-radius: calc(20px * var(--k));
          background: #fff;
          text-align: center;
        }

        .process-text-card h3 {
          margin: 0;
          color: #0a0a0a;
          font-size: calc(40px * var(--k));
          font-weight: 500;
          letter-spacing: -0.04em;
          line-height: 1.1;
        }

        .process-text-card p {
          display: -webkit-box;
          max-width: 100%;
          margin: calc(12px * var(--k)) 0 0;
          overflow: hidden;
          color: rgba(10, 10, 10, 0.6);
          font-size: calc(20px * var(--k));
          line-height: calc(30px * var(--k));
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 3;
        }

        .process-list {
          position: absolute;
          width: 1px;
          height: 1px;
          margin: -1px;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
          white-space: nowrap;
          clip-path: inset(50%);
        }

        .process-list-item {
          display: grid;
        }

        .process-list-image {
          width: calc(280px * var(--k));
          height: calc(350px * var(--k));
          border-radius: calc(20px * var(--k));
        }

        .process-list-label {
          display: inline-block;
          width: fit-content;
          margin-top: calc(18px * var(--k));
          padding: calc(6px * var(--k)) calc(11px * var(--k));
          border-radius: calc(4px * var(--k));
          background: #0a0a0a;
          color: #fff;
          font-size: calc(15px * var(--k));
          font-weight: 500;
        }

        .process-list-item h2 {
          margin: calc(14px * var(--k)) 0 0;
          color: #0a0a0a;
          font-size: calc(32px * var(--k));
          font-weight: 500;
          letter-spacing: -0.04em;
        }

        .process-list-item p {
          max-width: 60ch;
          margin: calc(8px * var(--k)) 0 0;
          color: rgba(10, 10, 10, 0.6);
          font-size: calc(18px * var(--k));
          line-height: 1.6;
          white-space: normal;
        }

        @media (max-width: 1023px) {
          .process-marquee-item {
            font-size: 15vw;
          }

          .process-orbit-label {
            font-size: calc(13px * var(--k));
          }

          .process-text-card {
            width: 90vw !important;
          }

          .process-text-card p {
            font-size: calc(18px * var(--k));
          }

          .process-list-image {
            width: calc(200px * var(--k));
            height: calc(250px * var(--k));
          }
        }

        @media (max-width: 639px) {
          .process-track {
            display: none;
          }

          .process-list {
            position: relative;
            width: auto;
            height: auto;
            margin: 0;
            padding: calc(30px * var(--k)) calc(20px * var(--k))
              calc(60px * var(--k));
            overflow: visible;
            clip: auto;
            clip-path: none;
            list-style: none;
            white-space: normal;
          }

          .process-list-item {
            padding: calc(28px * var(--k)) 0;
            border-bottom: 1px solid rgba(10, 10, 10, 0.12);
          }

          .process-list-item:first-child {
            padding-top: 0;
          }

          .process-list-image {
            width: min(calc(200px * var(--k)), 100%);
            height: auto;
            aspect-ratio: 200 / 250;
          }

          .process-list-label {
            margin-top: calc(20px * var(--k));
          }

          .process-list-item h2 {
            font-size: calc(32px * var(--k));
          }

          .process-list-item p {
            font-size: calc(18px * var(--k));
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .process-track {
            display: none;
          }

          .process-list {
            position: relative;
            width: auto;
            height: auto;
            margin: 0;
            padding: calc(30px * var(--k)) calc(20px * var(--k))
              calc(60px * var(--k));
            overflow: visible;
            clip: auto;
            clip-path: none;
            list-style: none;
            white-space: normal;
          }

          .process-list-item {
            padding: calc(28px * var(--k)) 0;
            border-bottom: 1px solid rgba(10, 10, 10, 0.12);
          }

          .process-list-image {
            width: min(calc(280px * var(--k)), 100%);
            height: auto;
            aspect-ratio: 4 / 5;
          }

          .process-list-label {
            margin-top: calc(20px * var(--k));
          }

          .process-list-item h2 {
            font-size: calc(32px * var(--k));
          }

          .process-list-item p {
            font-size: calc(18px * var(--k));
          }
        }
      `}</style>
    </section>
  );
}
