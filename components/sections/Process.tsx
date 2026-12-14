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

type MobileProcessMetrics = {
  width: number;
  height: number;
  safeTop: number;
  textHeight: number;
  ready: boolean;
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

function ProcessMarquee({
  scrollY,
  mobile
}: {
  scrollY: MotionValue<number>;
  mobile: boolean;
}) {
  const pairRef = useRef<HTMLDivElement>(null);
  const [pairWidth, setPairWidth] = useState(0);
  const x = useTransform(scrollY, (value) =>
    pairWidth > 0 ? -((value * (mobile ? 0.7 : 0.9)) % pairWidth) : 0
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
  mobile,
  imageWidth,
  imageHeight,
  imageTop
}: {
  step: ProcessStep;
  index: number;
  progress: MotionValue<number>;
  radius: number;
  apexY: number;
  spacing: number;
  scale: number;
  mobile: boolean;
  imageWidth: number;
  imageHeight: number;
  imageTop: number;
}) {
  const angle = useTransform(progress, (value) => (value - index) * spacing);
  const delta = useTransform(progress, (value) => value - index);
  const x = useTransform(progress, (value) => {
    const radians = ((value - index) * spacing * Math.PI) / 180;
    return radius * Math.sin(radians);
  });
  const y = useTransform(progress, (value) => {
    const radians = ((value - index) * spacing * Math.PI) / 180;
    return radius * (1 - Math.cos(radians));
  });
  const rotate = useTransform(progress, (value) => (value - index) * spacing * 0.4);
  const opacity = useTransform(mobile ? delta : angle, (value) =>
    mobile
      ? Math.max(0, 1 - (Math.abs(value) / 1.04) ** 1.4)
      : Math.max(0, 1 - (Math.abs(value) / 52) ** 1.4)
  );
  const blur = useTransform(
    mobile ? delta : angle,
    (value) => {
      if (mobile) {
        const distance = Math.abs(value);
        return distance < 0.02
          ? "none"
          : `blur(${Math.min(5, 4.5 * distance ** 1.2)}px)`;
      }
      return `blur(${Math.min(8, 7 * (Math.abs(value) / 50) ** 1.2)}px)`;
    }
  );
  const visibility = useTransform(mobile ? delta : angle, (value) =>
    mobile
      ? Math.abs(value) >= 1.04
        ? "hidden"
        : "visible"
      : Math.abs(value) > 52
        ? "hidden"
        : "visible"
  );
  const pointerEvents = useTransform(mobile ? delta : angle, (value) =>
    mobile
      ? Math.abs(value) >= 1.04
        ? "none"
        : "auto"
      : Math.abs(value) > 52
        ? "none"
        : "auto"
  );
  const zIndex = useTransform(
    progress,
    (value) => 100 - Math.round(Math.abs(value - index) * 10)
  );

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
          borderRadius: mobile ? 18 : 20 * scale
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
  scale,
  mobile,
  viewportHeight
}: {
  step: ProcessStep;
  index: number;
  progress: MotionValue<number>;
  top: number;
  width: number;
  scale: number;
  mobile: boolean;
  viewportHeight: number;
}) {
  const y = useTransform(progress, (value) => {
    const d = value - index;
    if (mobile) {
      return d < 0
        ? 0.19 * viewportHeight * Math.abs(d)
        : d > 0
          ? 0.36 * viewportHeight * d
          : 0;
    }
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
    const amount = mobile
      ? d < 0
        ? 6 * Math.abs(d)
        : 8 * d
      : d < 0
        ? 8 * Math.abs(d)
        : 10 * d;
    return `blur(${Math.max(0, amount)}px)`;
  });
  const visibility = useTransform(progress, (value) =>
    mobile && Math.abs(value - index) >= 1 ? "hidden" : "visible"
  );
  const zIndex = useTransform(
    progress,
    (value) => 100 - Math.round(Math.abs(value - index) * 10)
  );

  return (
    <motion.article
      className="process-text-card"
      aria-hidden="true"
      style={{
        top: mobile ? 0 : top,
        width: mobile ? "100%" : width,
        marginLeft: mobile ? 0 : -width / 2,
        y,
        opacity,
        filter,
        visibility,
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
  const textStackRef = useRef<HTMLDivElement>(null);
  const stageInView = useInView(stageRef, { amount: 0.1 });
  const [viewport, setViewport] = useState({ width: 1920, height: 910 });
  const [viewportReady, setViewportReady] = useState(false);
  const [mobileMetrics, setMobileMetrics] = useState<MobileProcessMetrics>({
    width: 0,
    height: 0,
    safeTop: 0,
    textHeight: 0,
    ready: false
  });
  const scale = Math.min(
    1.25,
    Math.max(0.6, Math.min(viewport.width / 1920, viewport.height / 910))
  );
  const isSmall = viewport.width < 1024;
  const desktopRadius = 760 * scale;
  const desktopApexY = 210 * scale;
  const desktopSpacing = 50;
  const desktopTextWidth = 680 * scale;
  const desktopTextTop = desktopApexY + 417 * scale;
  const clamp = (min: number, value: number, max: number) =>
    Math.min(max, Math.max(min, value));
  const mobileFontSize = clamp(44, mobileMetrics.width * 0.145, 76);
  const mobileMarqueeTop = mobileMetrics.safeTop + 10 + 60 + 14;
  const mobileApexY = mobileMarqueeTop + 0.95 * mobileFontSize + 36;
  const mobileRadius = clamp(320, mobileMetrics.width, 640);
  const mobileBlurClear = clamp(56, 0.09 * mobileMetrics.height, 90);
  const mobileTextWidth = Math.max(
    0,
    Math.min(mobileMetrics.width - 40, 560)
  );
  const mobileMaxImageWidth =
    (mobileMetrics.height -
      mobileBlurClear -
      16 -
      mobileMetrics.textHeight -
      18 -
      12 -
      13 -
      mobileApexY) /
    1.25;
  const mobileImageWidth = Math.max(
    120,
    Math.min(
      clamp(170, 0.62 * mobileMetrics.width, 260),
      mobileMaxImageWidth
    )
  );
  const mobileImageHeight = 1.25 * mobileImageWidth;
  const mobileTextTop = mobileApexY + 13 + 12 + mobileImageHeight + 18;
  const mobileListFallback =
    isSmall &&
    !prefersReducedMotion &&
    mobileMetrics.ready &&
    mobileMaxImageWidth < 120;
  const mobilePending =
    !prefersReducedMotion &&
    (!viewportReady || (isSmall && !mobileMetrics.ready));

  const { scrollY, scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"]
  });
  const smoothedStep = useTransform(scrollYProgress, (progress) => {
    const s = Math.min(4, Math.max(0, progress * 4.5));
    const start = Math.floor(s);
    const fraction = s - start;
    const hold = isSmall ? 0.3 : 0.35;
    const x = Math.min(1, Math.max(0, (fraction - hold) / (1 - hold)));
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
      const width = window.innerWidth;
      setViewport((current) => ({
        width,
        height: width >= 1024 ? window.innerHeight : current.height
      }));
      setViewportReady(true);
    };

    updateViewport();
    window.addEventListener("resize", updateViewport, { passive: true });
    return () => window.removeEventListener("resize", updateViewport);
  }, []);

  useEffect(() => {
    if (!isSmall || prefersReducedMotion) return;

    setMobileMetrics((current) => ({ ...current, ready: false }));

    const stage = stageRef.current;
    const textStack = textStackRef.current;
    if (!stage || !textStack) return;

    let cancelled = false;
    let observer: ResizeObserver | undefined;
    const measure = () => {
      if (cancelled) return;
      const stageRect = stage.getBoundingClientRect();
      const textHeight = textStack.getBoundingClientRect().height;
      const safeTop =
        Number.parseFloat(
          window
            .getComputedStyle(stage)
            .getPropertyValue("--process-mobile-safe-top")
        ) || 0;

      setMobileMetrics((current) => {
        const next = {
          width: stageRect.width,
          height: stageRect.height,
          safeTop,
          textHeight,
          ready: stageRect.width > 0 && stageRect.height > 0 && textHeight > 0
        };
        if (
          current.ready === next.ready &&
          Math.abs(current.width - next.width) < 0.5 &&
          Math.abs(current.height - next.height) < 0.5 &&
          Math.abs(current.safeTop - next.safeTop) < 0.5 &&
          Math.abs(current.textHeight - next.textHeight) < 0.5
        ) {
          return current;
        }
        return next;
      });
    };
    const startObserving = () => {
      if (cancelled) return;
      measure();
      observer = new ResizeObserver(measure);
      observer.observe(stage);
      observer.observe(textStack);
    };

    if (document.fonts?.ready) {
      void document.fonts.ready.then(startObserving);
    } else {
      startObserving();
    }

    return () => {
      cancelled = true;
      observer?.disconnect();
    };
  }, [isSmall, prefersReducedMotion]);

  const sectionStyle: ProcessStyle = { "--k": isSmall ? 1 : scale };

  return (
    <section
      id="process"
      className={`process-section${
        mobilePending ? " process-section-mobile-pending" : ""
      }${mobileListFallback ? " process-section-mobile-list" : ""}`}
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
              "--process-mobile-font-size": `${mobileFontSize}px`,
              "--process-mobile-gap": `${mobileFontSize * 0.22}px`,
              willChange: stageInView ? "transform, opacity" : "auto"
            } as CSSProperties}
          >
            <div className="process-stage-visuals" aria-hidden="true">
              <ProcessMarquee scrollY={scrollY} mobile={isSmall} />
              <div
                className="process-arc-mask"
                style={{
                  width: isSmall ? "100%" : desktopRadius * 2,
                  height: isSmall ? "100%" : desktopRadius * 2,
                  top: isSmall ? 0 : desktopApexY,
                  marginLeft: isSmall ? 0 : -desktopRadius
                }}
              >
                <svg
                  className="process-arc"
                  viewBox={
                    isSmall
                      ? `0 0 ${Math.max(1, mobileMetrics.width)} ${Math.max(
                          1,
                          mobileMetrics.height
                        )}`
                      : "0 0 1520 1520"
                  }
                  preserveAspectRatio={isSmall ? "none" : undefined}
                  aria-hidden="true"
                >
                  <circle
                    cx={isSmall ? mobileMetrics.width / 2 : 760}
                    cy={
                      isSmall
                        ? mobileApexY + mobileRadius
                        : 760
                    }
                    r={isSmall ? mobileRadius : 759.5}
                    fill="none"
                    stroke="rgba(10, 10, 10, 0.45)"
                    strokeWidth={isSmall ? 1 : scale}
                    strokeDasharray={isSmall ? "2 5" : `${2 * scale} ${5 * scale}`}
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
                  radius={isSmall ? mobileRadius : desktopRadius}
                  apexY={isSmall ? mobileApexY : desktopApexY}
                  spacing={isSmall ? 40 : desktopSpacing}
                  scale={scale}
                  mobile={isSmall}
                  imageWidth={isSmall ? mobileImageWidth : 280 * scale}
                  imageHeight={isSmall ? mobileImageHeight : 350 * scale}
                  imageTop={
                    isSmall
                      ? 25
                      : (15 * scale * 1.2) / 2 + 6 * scale + 31 * scale
                  }
                />
              ))}
              {isSmall ? (
                <div
                  ref={textStackRef}
                  className="process-text-stack"
                  style={{
                    top: mobileTextTop,
                    width:
                      mobileTextWidth > 0
                        ? mobileTextWidth
                        : "calc(100% - 40px)"
                  }}
                >
                  {processSteps.map((step, index) => (
                    <ProcessTextCard
                      key={step.number}
                      step={step}
                      index={index}
                      progress={stepProgress}
                      top={0}
                      width={mobileTextWidth}
                      scale={scale}
                      mobile
                      viewportHeight={mobileMetrics.height}
                    />
                  ))}
                </div>
              ) : (
                processSteps.map((step, index) => (
                  <ProcessTextCard
                    key={step.number}
                    step={step}
                    index={index}
                    progress={stepProgress}
                    top={desktopTextTop}
                    width={desktopTextWidth}
                    scale={scale}
                    mobile={false}
                    viewportHeight={0}
                  />
                ))
              )}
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
          .process-section {
            padding-top: 0;
            padding-bottom: 0;
          }

          .process-track {
            height: calc(100svh + 405svh);
          }

          .process-stage {
            width: 100%;
            height: 100svh;
            overflow: clip;
            box-sizing: border-box;
            --process-mobile-safe-top: env(safe-area-inset-top, 0px);
          }

          .process-stage-visuals {
            overflow: clip;
          }

          .process-section-mobile-pending .process-stage-visuals {
            visibility: hidden;
          }

          .process-marquee {
            top: var(
              --process-mobile-marquee-top,
              calc(env(safe-area-inset-top, 0px) + 84px)
            );
            width: 100%;
            overflow: clip;
          }

          .process-marquee-item {
            font-size: var(
              --process-mobile-font-size,
              clamp(44px, 14.5vw, 76px)
            );
          }

          .process-marquee-pair {
            gap: var(
              --process-mobile-gap,
              clamp(9.68px, 3.19vw, 16.72px)
            );
            padding-right: var(
              --process-mobile-gap,
              clamp(9.68px, 3.19vw, 16.72px)
            );
          }

          .process-arc-mask {
            top: 0;
            left: 0;
            -webkit-mask-image: linear-gradient(
              to bottom,
              #000 0,
              #000 70%,
              transparent 100%
            );
            mask-image: linear-gradient(
              to bottom,
              #000 0,
              #000 70%,
              transparent 100%
            );
          }

          .process-orbit-label {
            display: flex;
            height: 26px;
            align-items: center;
            justify-content: center;
            padding: 6px 10px;
            border-radius: 4px;
            font-size: 12px;
            font-weight: 600;
            line-height: 14px;
            box-sizing: border-box;
          }

          .process-orbit-image-wrap {
            border-radius: 18px;
          }

          .process-text-stack {
            position: absolute;
            left: 50%;
            display: grid;
            grid-template-columns: minmax(0, 1fr);
            align-items: stretch;
            transform: translateX(-50%);
          }

          .process-text-card {
            position: relative;
            left: auto;
            display: flex;
            grid-area: 1 / 1;
            min-height: 0;
            width: 100% !important;
            margin-left: 0 !important;
            padding: 20px 22px 24px;
            border-radius: 20px;
            box-sizing: border-box;
            background: #FFFFFF;
            text-align: center;
          }

          .process-text-card h3 {
            color: #0A0A0A;
            font-size: 28px;
            font-weight: 500;
            letter-spacing: -0.04em;
            line-height: 1.1;
          }

          .process-text-card p {
            display: block;
            max-width: 100%;
            margin: 8px 0 0;
            overflow: visible;
            color: rgba(10, 10, 10, 0.6);
            font-size: 16px;
            line-height: 24px;
            -webkit-line-clamp: unset;
          }

          .process-section-mobile-list .process-track {
            height: 0;
            overflow: visible;
          }

          .process-section-mobile-list .process-stage {
            position: absolute;
            top: 0;
            height: 100svh;
            visibility: hidden;
          }

          .process-section-mobile-list .process-stage-visuals {
            visibility: hidden;
          }

          .process-section-mobile-list .process-list {
            position: relative;
            width: auto;
            height: auto;
            margin: 0;
            padding: 30px 20px 60px;
            overflow: visible;
            clip: auto;
            clip-path: none;
            list-style: none;
            white-space: normal;
          }

          .process-section-mobile-list .process-list-item {
            padding: 28px 0;
            border-bottom: 1px solid rgba(10, 10, 10, 0.12);
          }

          .process-section-mobile-list .process-list-item:first-child {
            padding-top: 0;
          }

          .process-section-mobile-list .process-list-image {
            width: min(200px, 100%);
            height: auto;
            aspect-ratio: 4 / 5;
          }

          .process-section-mobile-list .process-list-label {
            margin-top: 20px;
          }

          .process-section-mobile-list .process-list-item h2 {
            font-size: 32px;
          }

          .process-section-mobile-list .process-list-item p {
            font-size: 18px;
          }
        }

        @media (max-width: 1023px) and (max-height: 520px) and (orientation: landscape) {
          .process-track {
            display: none;
          }

          .process-list {
            position: relative;
            width: auto;
            height: auto;
            margin: 0;
            padding: 30px 20px 60px;
            overflow: visible;
            clip: auto;
            clip-path: none;
            list-style: none;
            white-space: normal;
          }

          .process-list-item {
            padding: 28px 0;
            border-bottom: 1px solid rgba(10, 10, 10, 0.12);
          }

          .process-list-item:first-child {
            padding-top: 0;
          }

          .process-list-image {
            width: min(200px, 100%);
            height: auto;
            aspect-ratio: 4 / 5;
          }

          .process-list-label {
            margin-top: 20px;
          }

          .process-list-item h2 {
            font-size: 32px;
          }

          .process-list-item p {
            font-size: 18px;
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
