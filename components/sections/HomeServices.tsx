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
  reducedMotion,
  parallaxEnabled
}: {
  index: number;
  rowRef: RefObject<HTMLLIElement>;
  nextRowRef: RefObject<HTMLLIElement>;
  reducedMotion: boolean;
  parallaxEnabled: boolean;
}) {
  const service = homeServices[index];
  const [activeAnimations, setActiveAnimations] = useState(0);
  const { scrollYProgress } = useScroll({
    target: nextRowRef,
    offset: ["start end", "start start"],
    layoutEffect: false
  });
  const parallaxTarget = useTransform(
    scrollYProgress,
    [0, 1],
    reducedMotion || !parallaxEnabled ? [0, 0] : [0, -20]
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
  const numberDelay = reducedMotion ? 0 : 0.1;
  const detailsDelay = reducedMotion ? 0 : 0.25;
  const listStartDelay = reducedMotion ? 0 : 0.31;
  const entranceDuration = reducedMotion ? 0.3 : 0.8;
  const entranceEase = [0.22, 1, 0.36, 1] as const;
  const willChange = !reducedMotion && activeAnimations > 0
    ? "transform"
    : "auto";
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
          duration: reducedMotion ? 0.3 : 0.9,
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
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 28 }}
            animate={visible ? { opacity: 1, y: 0 } : undefined}
            onAnimationStart={handleAnimationStart}
            onAnimationComplete={handleAnimationComplete}
            style={{ willChange }}
            transition={{
              duration: reducedMotion ? 0.3 : 1.1,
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
                duration: reducedMotion ? 0.3 : 1.1,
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
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
            animate={visible ? { opacity: 1, y: 0 } : undefined}
            onAnimationStart={handleAnimationStart}
            onAnimationComplete={handleAnimationComplete}
            style={{ willChange }}
            transition={{
              duration: entranceDuration,
              delay: numberDelay,
              ease: entranceEase
            }}
          >
            [{service.number}]
          </motion.span>
          <motion.h3
            className="home-service-title"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
            animate={visible ? { opacity: 1, y: 0 } : undefined}
            onAnimationStart={handleAnimationStart}
            onAnimationComplete={handleAnimationComplete}
            style={{ willChange }}
            transition={{
              duration: entranceDuration,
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
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
              animate={visible ? { opacity: 1, y: 0 } : undefined}
              onAnimationStart={handleAnimationStart}
              onAnimationComplete={handleAnimationComplete}
              style={{ willChange }}
              transition={{
                duration: entranceDuration,
                delay: detailsDelay,
                ease: entranceEase
              }}
            >
              Includes
            </motion.h4>
          </motion.div>

          <ul className="home-service-includes-list">
            {service.includes.map((item, itemIndex) => {
              const delay = reducedMotion
                ? 0
                : listStartDelay + itemIndex * 0.06;

              return (
                <li className="home-service-includes-item" key={item}>
                  <motion.span
                    className="home-service-includes-text"
                    initial={
                      reducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }
                    }
                    animate={visible ? { opacity: 1, y: 0 } : undefined}
                    onAnimationStart={handleAnimationStart}
                    onAnimationComplete={handleAnimationComplete}
                    style={{ willChange }}
                    transition={{
                      duration: entranceDuration,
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
                      duration: reducedMotion ? 0.3 : 0.7,
                      delay,
                      ease: entranceEase
                    }}
                  />
                </li>
              );
            })}
          </ul>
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
    const mediaQuery = window.matchMedia("(min-width: 1025px)");
    const updateParallax = () => setParallaxEnabled(mediaQuery.matches);
    updateParallax();
    mediaQuery.addEventListener("change", updateParallax);
    return () => mediaQuery.removeEventListener("change", updateParallax);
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
              reducedMotion={reducedMotion}
              parallaxEnabled={parallaxEnabled}
            />
          ))}
        </ol>
      </div>
    </section>
  );
}
