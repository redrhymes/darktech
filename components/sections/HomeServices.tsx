"use client";

import {
  createRef,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type RefObject
} from "react";
import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform
} from "framer-motion";
import Link from "next/link";

import { ServiceImage } from "@/components/ui/ServiceImage";
import { homeServices, serviceImageHeight } from "@/lib/data";

function ServiceRow({
  index,
  rowRef,
  nextRowRef,
  compact,
  tablet,
  shortScreen,
  landscape,
  reducedMotion,
  parallaxEnabled
}: {
  index: number;
  rowRef: RefObject<HTMLLIElement>;
  nextRowRef: RefObject<HTMLLIElement>;
  compact: boolean;
  tablet: boolean;
  shortScreen: boolean;
  landscape: boolean;
  reducedMotion: boolean;
  parallaxEnabled: boolean;
}) {
  const service = homeServices[index];
  const [activeAnimations, setActiveAnimations] = useState(0);
  const { scrollYProgress } = useScroll({
    target: nextRowRef,
    offset:
      compact && !landscape
        ? [
            "start end",
            `start ${82 + (index + 1) * (tablet ? 76 : shortScreen ? 60 : 68)}px`
          ]
        : ["start end", "start start"],
    layoutEffect: false
  });
  const parallaxTarget = useTransform(
    scrollYProgress,
    [0, 1],
    reducedMotion || !parallaxEnabled
      ? [0, 0]
      : compact
        ? [0, -10]
        : [0, -20]
  );
  const parallaxY = useSpring(parallaxTarget, {
    stiffness: 140,
    damping: 30,
    mass: 0.4
  });
  const rowInView = useInView(rowRef, {
    once: true,
    amount: 0.2,
    margin: "0px 0px -10% 0px"
  });
  const visible = reducedMotion || rowInView;
  const numberDelay = reducedMotion || compact ? 0 : 0.1;
  const detailsDelay = reducedMotion ? 0 : compact ? 0.2 : 0.25;
  const listStartDelay = reducedMotion ? 0 : compact ? 0.2 : 0.31;
  const headerDuration = reducedMotion ? 0.3 : compact ? 0.7 : 0.8;
  const detailsDuration = reducedMotion ? 0.3 : compact ? 0.6 : 0.8;
  const entranceEase = [0.22, 1, 0.36, 1] as const;
  const willChange =
    !reducedMotion && activeAnimations > 0 ? "transform" : "auto";
  const handleAnimationStart = () =>
    setActiveAnimations((active) => active + 1);
  const handleAnimationComplete = () =>
    setActiveAnimations((active) => Math.max(0, active - 1));

  return (
    <li
      ref={rowRef}
      className="home-service-row"
      style={
        {
          "--service-index": index,
          "--service-mobile-top": `${
            82 + index * (tablet ? 76 : shortScreen ? 60 : 68)
          }px`,
          zIndex: index + 1
        } as CSSProperties
      }
    >
      <motion.span
        aria-hidden="true"
        className="home-service-border"
        initial={reducedMotion ? { opacity: 0 } : { scaleX: 0 }}
        animate={visible ? { scaleX: 1, opacity: 1 } : { scaleX: 0, opacity: 1 }}
        transition={{
          duration: reducedMotion ? 0.3 : compact ? 0.8 : 0.9,
          ease: entranceEase
        }}
        onAnimationStart={handleAnimationStart}
        onAnimationComplete={handleAnimationComplete}
        style={{ willChange }}
      />

      <div className="home-service-grid">
        <motion.div
          className="home-service-image-column"
          style={{ y: parallaxY, willChange }}
        >
          <motion.div
            className="home-service-image-frame"
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: compact ? 24 : 28 }
            }
            animate={visible ? { opacity: 1, y: 0 } : undefined}
            onAnimationStart={handleAnimationStart}
            onAnimationComplete={handleAnimationComplete}
            style={{ willChange }}
            transition={{
              duration: reducedMotion ? 0.3 : compact ? 1 : 1.1,
              ease: entranceEase
            }}
          >
            <motion.div
              className="home-service-image-scale"
              initial={reducedMotion ? { opacity: 0 } : { scale: 1.06 }}
              animate={visible ? { opacity: 1, scale: 1 } : undefined}
              onAnimationStart={handleAnimationStart}
              onAnimationComplete={handleAnimationComplete}
              style={{ willChange }}
              transition={{
                duration: reducedMotion ? 0.3 : compact ? 1 : 1.1,
                ease: entranceEase
              }}
            >
              <Link
                href={`/services#${service.slug}`}
                className="home-service-image-link"
                aria-label={`View ${service.title} services`}
              >
                <ServiceImage
                  src={service.image}
                  alt={service.imageAlt}
                  className="home-service-image"
                />
              </Link>
            </motion.div>
          </motion.div>
        </motion.div>

        <motion.div
          className="home-service-heading-column"
          style={{ y: parallaxY, willChange }}
        >
          <motion.span
            className="home-service-number"
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: compact ? 14 : 16 }
            }
            animate={visible ? { opacity: 1, y: 0 } : undefined}
            onAnimationStart={handleAnimationStart}
            onAnimationComplete={handleAnimationComplete}
            style={{ willChange }}
            transition={{
              duration: headerDuration,
              delay: numberDelay,
              ease: entranceEase
            }}
          >
            [{service.number}]
          </motion.span>
          <motion.h3
            className="home-service-title"
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: compact ? 14 : 16 }
            }
            animate={visible ? { opacity: 1, y: 0 } : undefined}
            onAnimationStart={handleAnimationStart}
            onAnimationComplete={handleAnimationComplete}
            style={{ willChange }}
            transition={{
              duration: headerDuration,
              delay: numberDelay,
              ease: entranceEase
            }}
          >
            <Link
              href={`/services#${service.slug}`}
              className="home-service-title-link"
            >
              {service.title}
            </Link>
          </motion.h3>
        </motion.div>

        <div className="home-service-includes-column">
          <motion.div
            className="home-service-includes-heading-wrap"
            style={{ y: parallaxY, willChange }}
          >
            <motion.h4
              className="home-service-includes-heading"
              initial={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: compact ? 12 : 14 }
              }
              animate={visible ? { opacity: 1, y: 0 } : undefined}
              onAnimationStart={handleAnimationStart}
              onAnimationComplete={handleAnimationComplete}
              style={{ willChange }}
              transition={{
                duration: detailsDuration,
                delay: detailsDelay,
                ease: entranceEase
              }}
            >
              Includes
            </motion.h4>
          </motion.div>

          <motion.ul
            className="home-service-includes-list"
            style={compact ? { y: parallaxY, willChange } : undefined}
          >
            {service.includes.map((item, itemIndex) => {
              const delay = reducedMotion
                ? 0
                : listStartDelay + itemIndex * (compact ? 0.05 : 0.06);

              return (
                <li className="home-service-includes-item" key={item}>
                  <motion.span
                    className="home-service-includes-text"
                    initial={
                      reducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: compact ? 12 : 14 }
                    }
                    animate={visible ? { opacity: 1, y: 0 } : undefined}
                    onAnimationStart={handleAnimationStart}
                    onAnimationComplete={handleAnimationComplete}
                    style={{ willChange }}
                    transition={{
                      duration: detailsDuration,
                      delay,
                      ease: entranceEase
                    }}
                  >
                    <span aria-hidden="true" className="home-service-bullet" />
                    <span>{item}</span>
                  </motion.span>
                  <motion.span
                    aria-hidden="true"
                    className="home-service-item-divider"
                    initial={reducedMotion ? { opacity: 0 } : { scaleX: 0 }}
                    animate={
                      visible
                        ? { scaleX: 1, opacity: 1 }
                        : { scaleX: 0, opacity: 1 }
                    }
                    onAnimationStart={handleAnimationStart}
                    onAnimationComplete={handleAnimationComplete}
                    style={{ willChange }}
                    transition={{
                      duration: reducedMotion ? 0.3 : compact ? 0.6 : 0.7,
                      delay,
                      ease: entranceEase
                    }}
                  />
                </li>
              );
            })}
          </motion.ul>
        </div>
      </div>
    </li>
  );
}

function ServiceHeadingLine({
  text,
  visible,
  reducedMotion,
  delay
}: {
  text: string;
  visible: boolean;
  reducedMotion: boolean;
  delay: number;
}) {
  const [animating, setAnimating] = useState(false);

  return (
    <span className="home-services-heading-line">
      <motion.span
        initial={reducedMotion ? { opacity: 0 } : { y: "105%" }}
        animate={
          visible
            ? reducedMotion
              ? { opacity: 1 }
              : { y: "0%" }
            : undefined
        }
        transition={{
          duration: reducedMotion ? 0.3 : 0.9,
          delay: reducedMotion ? 0 : delay,
          ease: [0.22, 1, 0.36, 1]
        }}
        onAnimationStart={() => setAnimating(true)}
        onAnimationComplete={() => setAnimating(false)}
        style={{
          willChange: !reducedMotion && animating ? "transform" : "auto"
        }}
      >
        {text}
      </motion.span>
    </span>
  );
}

export function HomeServices() {
  const reducedMotion = useReducedMotion() ?? false;
  const [parallaxEnabled, setParallaxEnabled] = useState(false);
  const [scale, setScale] = useState(1);
  const [compact, setCompact] = useState(false);
  const [tablet, setTablet] = useState(false);
  const [shortScreen, setShortScreen] = useState(false);
  const [landscape, setLandscape] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const headingInView = useInView(headingRef, {
    once: true,
    amount: 0.2
  });
  const rowRefs = useMemo(
    () => homeServices.map(() => createRef<HTMLLIElement>()),
    []
  );
  const lastRowRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    const desktopMedia = window.matchMedia("(min-width: 1025px)");
    const compactMedia = window.matchMedia("(max-width: 1023px)");
    const tabletMedia = window.matchMedia(
      "(min-width: 768px) and (max-width: 1023px)"
    );
    const shortScreenMedia = window.matchMedia(
      "(max-width: 767px) and (max-height: 700px)"
    );
    const landscapeMedia = window.matchMedia(
      "(max-width: 767px) and (max-height: 520px) and (orientation: landscape)"
    );
    const update = () => {
      setCompact(compactMedia.matches);
      setTablet(tabletMedia.matches);
      setShortScreen(shortScreenMedia.matches);
      setLandscape(landscapeMedia.matches);
      setParallaxEnabled(
        compactMedia.matches
          ? !landscapeMedia.matches
          : desktopMedia.matches
      );
    };
    update();
    desktopMedia.addEventListener("change", update);
    compactMedia.addEventListener("change", update);
    tabletMedia.addEventListener("change", update);
    shortScreenMedia.addEventListener("change", update);
    landscapeMedia.addEventListener("change", update);
    return () => {
      desktopMedia.removeEventListener("change", update);
      compactMedia.removeEventListener("change", update);
      tabletMedia.removeEventListener("change", update);
      shortScreenMedia.removeEventListener("change", update);
      landscapeMedia.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    const updateScale = () => {
      setScale(Math.min(1.25, Math.max(0.6, window.innerWidth / 1900)));
    };
    updateScale();
    window.addEventListener("resize", updateScale);
    return () => window.removeEventListener("resize", updateScale);
  }, []);

  return (
    <>
      <section
        id="services"
        aria-labelledby="home-services-heading"
        className="home-services"
        style={
          {
            "--k": scale,
            "--service-image-h": `${serviceImageHeight}px`
          } as CSSProperties
        }
      >
        <div className="home-services-inner">
          <h2
            id="home-services-heading"
            ref={headingRef}
            className="home-services-heading"
          >
            <ServiceHeadingLine
              text="Build a Strong"
              visible={headingInView}
              reducedMotion={reducedMotion}
              delay={0}
            />
            <ServiceHeadingLine
              text="Growth Engine"
              visible={headingInView}
              reducedMotion={reducedMotion}
              delay={0.07}
            />
          </h2>

          <ol className="home-services-list" aria-label="Darktech services">
            {homeServices.map((service, index) => (
              <ServiceRow
                key={service.slug}
                index={index}
                rowRef={rowRefs[index]}
                nextRowRef={rowRefs[index + 1] ?? lastRowRef}
                compact={compact}
                tablet={tablet}
                shortScreen={shortScreen}
                landscape={landscape}
                reducedMotion={reducedMotion}
                parallaxEnabled={parallaxEnabled}
              />
            ))}
          </ol>
        </div>
      </section>
      <style jsx global>{`
        @media (max-width: 1023px) {
          #services.home-services {
            padding: 72px 0
              calc(
                100px + clamp(56px, 9vh, 90px) +
                  env(safe-area-inset-bottom, 0px)
              );
            box-sizing: border-box;
          }

          #services .home-services-inner {
            width: 100%;
            margin: 0;
            padding-right: calc(20px + env(safe-area-inset-right, 0px));
            padding-left: calc(20px + env(safe-area-inset-left, 0px));
            box-sizing: border-box;
          }

          #services .home-services-heading-line {
            line-height: 1.1;
            margin-bottom: -0.14em;
            padding-bottom: 0.14em;
          }

          #services .home-services-list {
            margin: 40px 0 0;
            padding: 0;
          }

          #services .home-service-row {
            position: sticky;
            top: calc(
              env(safe-area-inset-top, 0px) +
                var(--service-mobile-top, 82px)
            );
            width: 100%;
            margin: 0;
            padding: 20px 16px 28px;
            box-sizing: border-box;
            border: 1px solid rgba(10, 10, 10, 0.1);
            border-bottom: 0;
            border-radius: 20px 20px 0 0;
            background: #FFFFFF;
            box-shadow: 0 -14px 30px rgba(10, 10, 10, 0.06);
          }

          #services .home-service-row:last-child {
            border-bottom: 1px solid rgba(10, 10, 10, 0.1);
            border-radius: 20px;
          }

          #services .home-service-border {
            top: 0;
            right: 0;
            left: 0;
            transform-origin: left center;
          }

          #services .home-service-grid {
            display: grid;
            width: 100%;
            min-width: 0;
            grid-template-columns: minmax(0, 1fr);
            grid-template-rows: auto auto auto;
            align-items: stretch;
            row-gap: 0;
          }

          #services .home-service-heading-column {
            grid-column: 1;
            grid-row: 1;
            display: flex;
            min-width: 0;
            min-height: 30px;
            align-items: baseline;
            gap: 12px;
          }

          #services .home-service-number {
            width: 34px;
            flex: none;
            padding-top: 0;
            color: rgba(10, 10, 10, 0.55) !important;
            font-size: 14px;
            font-weight: 500;
            line-height: 30px;
          }

          #services .home-service-title {
            min-width: 0;
            max-width: none;
            margin: 0;
            overflow: hidden;
            color: #0A0A0A;
            font-size: clamp(19px, 5.6vw, 26px);
            font-weight: 500;
            letter-spacing: -0.04em;
            line-height: 1.15;
            text-overflow: ellipsis;
            white-space: nowrap;
          }

          #services .home-service-title-link {
            display: block;
            min-width: 0;
            overflow: hidden;
            color: #0A0A0A;
            text-overflow: ellipsis;
            white-space: nowrap;
          }

          #services .home-service-title-link:active {
            color: rgba(10, 10, 10, 0.6);
          }

          #services .home-service-title-link:hover::after {
            transform: scaleX(0);
          }

          #services .home-service-image-column {
            position: relative;
            grid-column: 1;
            grid-row: 2;
            width: 100%;
            height: auto;
            min-width: 0;
            margin-top: 16px;
            aspect-ratio: 16 / 10;
            overflow: clip;
            border-radius: 14px;
            -webkit-mask-image: none;
            mask-image: none;
          }

          #services .home-service-image-frame,
          #services .home-service-image-scale,
          #services .home-service-image-link {
            position: relative;
            display: block;
            width: 100%;
            height: 100%;
            overflow: clip;
            border-radius: 14px;
          }

          #services .home-service-includes-column {
            grid-column: 1;
            grid-row: 3;
            display: block;
            width: 100%;
            max-width: 100%;
            min-width: 0;
            margin-top: 22px;
          }

          #services .home-service-includes-heading-wrap {
            min-height: 0;
            margin-bottom: 4px;
          }

          #services .home-service-includes-heading {
            margin: 0;
            color: rgba(10, 10, 10, 0.5);
            font-size: 12px;
            font-weight: 600;
            letter-spacing: 0.08em;
            line-height: 1.2;
            text-transform: uppercase;
          }

          #services .home-service-includes-list {
            display: block;
            width: 100%;
            max-width: 100%;
            min-width: 0;
            margin: 0;
            padding: 0;
            box-sizing: border-box;
            list-style: none;
          }

          #services .home-service-includes-item {
            display: grid;
            width: 100%;
            max-width: 100%;
            min-width: 0;
            height: auto;
            min-height: 48px;
            grid-template-columns: 14px minmax(0, 1fr);
            column-gap: 10px;
            align-items: center;
            padding: 0;
            box-sizing: border-box;
            border-bottom: 1px solid rgba(10, 10, 10, 0.1);
            color: rgba(10, 10, 10, 0.75) !important;
            font-size: 16px;
            font-weight: 400;
            line-height: 1.35;
            list-style: none;
            overflow-wrap: anywhere;
          }

          #services .home-service-includes-item:first-child {
            border-top: 1px solid rgba(10, 10, 10, 0.1);
          }

          #services .home-service-includes-text {
            display: grid;
            width: 100%;
            max-width: 100%;
            min-width: 0;
            height: auto;
            min-height: 48px;
            grid-column: 1 / -1;
            grid-template-columns: 14px minmax(0, 1fr);
            align-items: center;
            column-gap: 10px;
            overflow-wrap: anywhere;
          }

          #services .home-service-includes-text > span:last-child {
            min-width: 0;
            overflow-wrap: anywhere;
          }

          #services .home-service-bullet {
            display: block;
            width: 5px;
            height: 5px;
            justify-self: center;
            align-self: center;
            margin-top: 0;
            margin-left: 0;
            border-radius: 50%;
            background: #0A0A0A;
          }

          #services .home-service-item-divider {
            right: 0;
            left: 0;
            height: 1px;
            background: rgba(10, 10, 10, 0.1);
          }

          #services .home-service-row:hover .service-image-asset,
          #services .home-service-row:hover .service-image-placeholder {
            transform: none;
          }
        }

        @media (min-width: 768px) and (max-width: 1023px) {
          #services .home-services-inner {
            width: min(100%, 720px);
            margin-right: auto;
            margin-left: auto;
            padding-right: 0;
            padding-left: 0;
          }

          #services .home-service-heading-column {
            min-height: 30px;
          }

          #services .home-service-row {
            padding-right: 24px;
            padding-left: 24px;
          }

          #services .home-service-title {
            font-size: 30px;
          }

          #services .home-service-image-column {
            aspect-ratio: 16 / 9;
          }

          #services .home-service-includes-item,
          #services .home-service-includes-text {
            font-size: 18px;
            min-height: 54px;
          }
        }

        @media (max-width: 359px) {
          #services .home-service-row {
            padding-right: 14px;
            padding-left: 14px;
          }

          #services .home-service-includes-item,
          #services .home-service-includes-text {
            min-height: 46px;
            font-size: 15px;
          }
        }

        @media (max-width: 767px) and (max-height: 700px) {
          #services .home-service-row {
            padding-top: 16px;
          }

          #services .home-service-heading-column {
            min-height: 26px;
          }

          #services .home-service-number {
            line-height: 26px;
          }
        }

        @media (max-width: 767px) and (max-height: 520px) and (orientation: landscape) {
          #services .home-service-row {
            position: relative;
            top: auto;
            margin-bottom: 20px;
            border-bottom: 1px solid rgba(10, 10, 10, 0.1);
            border-radius: 20px;
          }

          #services .home-service-row:last-child {
            margin-bottom: 0;
          }

          #services .home-service-image-column {
            aspect-ratio: 16 / 9;
          }
        }

        @media (prefers-reduced-motion: reduce) and (max-width: 1023px) {
          #services .home-service-row {
            position: relative;
            top: auto;
            margin-bottom: 20px;
            border-bottom: 1px solid rgba(10, 10, 10, 0.1);
            border-radius: 20px;
          }

          #services .home-service-row:last-child {
            margin-bottom: 0;
          }
        }
      `}</style>
    </>
  );
}
