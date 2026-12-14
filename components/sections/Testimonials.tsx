"use client";

import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue
} from "framer-motion";
import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type UIEvent
} from "react";

import {
  portraitsGrayscale,
  testimonials,
  type Testimonial
} from "@/lib/data";

const TESTIMONIAL_COUNT = testimonials.length;
const CARD_PITCH = 240;

type TestimonialStyle = CSSProperties & {
  "--k": number;
};

function mod(value: number, divisor: number) {
  return ((value % divisor) + divisor) % divisor;
}

function smootherstep(value: number) {
  const clamped = Math.max(0, Math.min(1, value));
  return clamped * clamped * clamped * (clamped * (clamped * 6 - 15) + 10);
}

export function TestimonialImage({
  item,
  className = ""
}: {
  item: Testimonial;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [item.image]);

  const empty = !item.image || failed;

  return (
    <div
      className={`testimonial-portrait ${className}`}
      aria-hidden={empty ? "true" : undefined}
    >
      {!empty && item.image ? (
        <Image
          src={item.image}
          alt={`Portrait of ${item.name}`}
          fill
          sizes="(max-width: 1023px) 86vw, 218px"
          loading="lazy"
          onError={() => setFailed(true)}
          style={{
            objectFit: "cover",
            filter: portraitsGrayscale ? "grayscale(1)" : "none"
          }}
        />
      ) : null}
    </div>
  );
}

function TestimonialCopy({
  item,
  className = ""
}: {
  item: Testimonial;
  className?: string;
}) {
  return (
    <article className={`testimonial-copy ${className}`}>
      <div className="testimonial-name-row">
        <h3>{item.name}</h3>
        <div className="testimonial-stars" aria-hidden="true">
          {Array.from({ length: 5 }, (_, index) => (
            <span key={index}>★</span>
          ))}
        </div>
      </div>
      <p className="testimonial-role">
        {item.role}, {item.company}
      </p>
      <blockquote>
        <p>{item.quote}</p>
      </blockquote>
    </article>
  );
}

function PortraitStrip({
  progress
}: {
  progress: MotionValue<number>;
}) {
  const firstIndex = Math.floor(progress.get()) - 3;

  return (
    <div className="testimonial-strip-window" aria-hidden="true">
      {Array.from({ length: 8 }, (_, index) => {
        const absoluteIndex = firstIndex + index;
        const item = testimonials[mod(absoluteIndex, TESTIMONIAL_COUNT)];

        return (
          <StripPortrait
            key={absoluteIndex}
            item={item}
            absoluteIndex={absoluteIndex}
            progress={progress}
          />
        );
      })}
    </div>
  );
}

function StripPortrait({
  item,
  absoluteIndex,
  progress
}: {
  item: Testimonial;
  absoluteIndex: number;
  progress: MotionValue<number>;
}) {
  const transform = useTransform(
    progress,
    (value) =>
      `translate3d(-109px, ${240 + (absoluteIndex - value) * CARD_PITCH}px, 0)`
  );

  return (
    <motion.div
      className="testimonial-strip-card"
      style={{ transform }}
    >
      <TestimonialImage item={item} />
    </motion.div>
  );
}

function TestimonialProgressCard({
  item,
  activeIndex
}: {
  item: Testimonial;
  activeIndex: number;
}) {
  return (
    <div className="testimonial-desktop-card" aria-hidden="true">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={activeIndex}
          className="testimonial-card-swap"
          initial={{ opacity: 0, y: 26, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{
            opacity: 0,
            y: -22,
            filter: "blur(6px)",
            transition: { duration: 0.35, ease: "easeInOut" }
          }}
          transition={{
            opacity: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
            y: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
            filter: { duration: 0.55, ease: [0.22, 1, 0.36, 1] }
          }}
        >
          <TestimonialCopy item={item} />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export function Testimonials() {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const mobileCarouselRef = useRef<HTMLDivElement>(null);
  const [stageVisible, setStageVisible] = useState(false);
  const [stageEntered, setStageEntered] = useState(false);
  const stageEnteredRef = useRef(false);
  const [viewport, setViewport] = useState({ width: 1900, height: 910 });
  const [activeIndex, setActiveIndex] = useState(0);
  const scale = Math.min(
    1.25,
    Math.max(
      0.6,
      Math.min(viewport.width / 1900, viewport.height / 910)
    )
  );
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"]
  });
  const steppedProgress = useTransform(scrollYProgress, (progress) => {
    const s = Math.min(
      TESTIMONIAL_COUNT - 1,
      Math.max(0, (progress * (TESTIMONIAL_COUNT - 1)) / 0.88)
    );
    const i0 = Math.floor(s);
    const fraction = s - i0;
    return i0 + smootherstep((fraction - 0.3) / 0.7);
  });
  const testimonialProgress = useSpring(steppedProgress, {
    stiffness: 120,
    damping: 28,
    mass: 0.5
  });
  const markerY = useTransform(
    testimonialProgress,
    (value) =>
      448 + (Math.round(value) - value) * CARD_PITCH - 10
  );
  const markerSpring = useSpring(markerY, {
    stiffness: 220,
    damping: 26
  });

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.intersectionRatio >= 0.1;
        setStageVisible(visible);
        if (visible && !stageEnteredRef.current) {
          stageEnteredRef.current = true;
          setStageEntered(true);
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  useMotionValueEvent(testimonialProgress, "change", (value) => {
    if (viewport.width >= 1024 && !prefersReducedMotion) {
      const next = mod(Math.round(value), TESTIMONIAL_COUNT);
      setActiveIndex((current) => (current === next ? current : next));
    }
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

  const handleCarouselScroll = (event: UIEvent<HTMLDivElement>) => {
    const carousel = event.currentTarget;
    const firstSlide = carousel.firstElementChild as HTMLElement | null;
    if (!firstSlide) return;

    const gap = Number.parseFloat(
      window.getComputedStyle(carousel).columnGap || "0"
    );
    const next = Math.round(carousel.scrollLeft / (firstSlide.offsetWidth + gap));
    const nextIndex = Math.max(0, Math.min(TESTIMONIAL_COUNT - 1, next));
    setActiveIndex((current) =>
      current === nextIndex ? current : nextIndex
    );
  };

  const scrollCarouselTo = (index: number) => {
    const carousel = mobileCarouselRef.current;
    const slide = carousel?.children[index] as HTMLElement | undefined;
    if (!carousel || !slide) return;

    carousel.scrollTo({
      left: slide.offsetLeft - carousel.offsetLeft,
      behavior: prefersReducedMotion ? "auto" : "smooth"
    });
    setActiveIndex(index);
  };

  const sectionStyle: TestimonialStyle = { "--k": scale };
  const currentItem = testimonials[activeIndex];

  return (
    <section
      id="testimonials"
      className="testimonials-section"
      style={sectionStyle}
      aria-labelledby="testimonials-heading"
    >
      <div
        className="testimonials-track"
        ref={trackRef}
        data-reduced-motion={prefersReducedMotion ? "true" : undefined}
      >
        <div
          className="testimonials-stage"
          ref={stageRef}
          role="region"
          aria-label="Client testimonials"
        >
          <div
            className="testimonials-streaks"
            aria-hidden="true"
            style={{
              animationPlayState: stageVisible ? "running" : "paused"
            }}
          />
          <div className="testimonials-bottom-glow" aria-hidden="true" />

          <div className="testimonials-canvas">
            <div className="testimonials-intro">
              <h2 id="testimonials-heading" className="testimonials-heading">
                <span className="testimonials-heading-line">
                  <motion.span
                    initial={prefersReducedMotion ? false : { y: "105%" }}
                    animate={
                      stageEntered || prefersReducedMotion
                        ? { y: 0 }
                        : { y: "105%" }
                    }
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.9,
                      delay: 0,
                      ease: [0.22, 1, 0.36, 1]
                    }}
                  >
                    What Our
                  </motion.span>
                </span>
                <span className="testimonials-heading-line">
                  <motion.span
                    initial={prefersReducedMotion ? false : { y: "105%" }}
                    animate={
                      stageEntered || prefersReducedMotion
                        ? { y: 0 }
                        : { y: "105%" }
                    }
                    transition={{
                      duration: prefersReducedMotion ? 0 : 0.9,
                      delay: prefersReducedMotion ? 0 : 0.07,
                      ease: [0.22, 1, 0.36, 1]
                    }}
                  >
                    Clients Say
                  </motion.span>
                </span>
              </h2>
              <motion.p
                className="testimonials-description"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                animate={
                  stageEntered || prefersReducedMotion
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 16 }
                }
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.8,
                  delay: prefersReducedMotion ? 0 : 0.15,
                  ease: [0.22, 1, 0.36, 1]
                }}
              >
                See how sharp strategy, bold creative and disciplined media
                have turned attention into measurable growth for our clients.
              </motion.p>
            </div>

            {!prefersReducedMotion ? (
              <>
                <motion.div
                  className="testimonial-strip-entrance"
                  initial={{ opacity: 0, y: 28 }}
                  animate={
                    stageEntered
                      ? { opacity: 1, y: 0 }
                      : { opacity: 0, y: 28 }
                  }
                  transition={{
                    duration: 0.9,
                    ease: [0.22, 1, 0.36, 1]
                  }}
                  aria-hidden="true"
                >
                  <PortraitStrip progress={testimonialProgress} />
                </motion.div>
                <motion.div
                  className="testimonial-marker-entrance"
                  initial={{ opacity: 0, y: 28 }}
                  animate={
                    stageEntered
                      ? { opacity: 1, y: 0 }
                      : { opacity: 0, y: 28 }
                  }
                  transition={{
                    duration: 0.9,
                    delay: 0.15,
                    ease: [0.22, 1, 0.36, 1]
                  }}
                  aria-hidden="true"
                >
                  <motion.div
                    className="testimonial-marker"
                    style={{ y: markerSpring }}
                  />
                </motion.div>
                <motion.div
                  className="testimonial-card-entrance"
                  initial={{ opacity: 0, y: 28 }}
                  animate={
                    stageEntered
                      ? { opacity: 1, y: 0 }
                      : { opacity: 0, y: 28 }
                  }
                  transition={{
                    duration: 0.9,
                    delay: 0.3,
                    ease: [0.22, 1, 0.36, 1]
                  }}
                  aria-hidden="true"
                >
                  <TestimonialProgressCard
                    item={currentItem}
                    activeIndex={activeIndex}
                  />
                </motion.div>
                <div className="testimonials-live" aria-live="polite" aria-atomic="true">
                  {currentItem.quote} — {currentItem.name}, {currentItem.role},{" "}
                  {currentItem.company}
                </div>
              </>
            ) : null}

            {!prefersReducedMotion ? (
              <div className="testimonials-mobile">
                <div
                  className="testimonials-carousel"
                  ref={mobileCarouselRef}
                  onScroll={handleCarouselScroll}
                  data-lenis-prevent
                  role="region"
                  aria-roledescription="carousel"
                  aria-label="Client testimonials"
                >
                  {testimonials.map((item, index) => (
                    <article
                      className="testimonial-slide"
                      key={item.name}
                      role="group"
                      aria-roledescription="slide"
                      aria-label={`${index + 1} of ${TESTIMONIAL_COUNT}`}
                    >
                      <TestimonialImage item={item} />
                      <TestimonialCopy item={item} />
                    </article>
                  ))}
                </div>
                <div className="testimonial-indicators" aria-label="Choose testimonial">
                  {testimonials.map((item, index) => (
                    <button
                      type="button"
                      key={item.name}
                      aria-label={`Show testimonial ${index + 1}: ${item.name}`}
                      aria-current={activeIndex === index ? "true" : undefined}
                      className={
                        activeIndex === index
                          ? "testimonial-indicator is-active"
                          : "testimonial-indicator"
                      }
                      onClick={() => scrollCarouselTo(index)}
                    />
                  ))}
                </div>
              </div>
            ) : null}

            {prefersReducedMotion ? (
              <ul className="testimonials-reduced-list">
                {testimonials.map((item) => (
                  <motion.li
                    className="testimonial-reduced-row"
                    key={item.name}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3 }}
                  >
                    <TestimonialImage
                      item={item}
                      className="testimonial-reduced-portrait"
                    />
                    <TestimonialCopy
                      item={item}
                      className="testimonial-reduced-copy"
                    />
                  </motion.li>
                ))}
              </ul>
            ) : null}
          </div>

          <div className="testimonials-sr-only">
            <ul>
              {testimonials.map((item) => (
                <li key={item.name}>
                  <blockquote>{item.quote}</blockquote>
                  <p>
                    {item.name}, {item.role}, {item.company}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <style jsx global>{`
        .testimonials-section {
          --k: 1;
          position: relative;
          width: 100%;
          background: #050505;
          color: #ffffff;
        }

        .testimonials-track {
          position: relative;
          height: calc(100vh + 360vh);
        }

        .testimonials-stage {
          position: sticky;
          top: 0;
          width: 100%;
          height: 100vh;
          overflow: clip;
          isolation: isolate;
          background: #050505;
        }

        .testimonials-streaks,
        .testimonials-bottom-glow {
          position: absolute;
          z-index: 0;
          inset: 0;
          pointer-events: none;
        }

        .testimonials-streaks {
          left: -10%;
          width: 120%;
          background-image:
            repeating-linear-gradient(
              90deg,
              #171717 0 3px,
              transparent 3px 22px
            ),
            repeating-linear-gradient(
              90deg,
              transparent 0 7px,
              #222222 7px 29px,
              transparent 29px 37px
            ),
            repeating-linear-gradient(
              90deg,
              transparent 0 17px,
              #2c2c2c 17px 22px,
              transparent 22px 33px,
              #101010 33px 40px,
              transparent 40px 61px
            );
          filter: blur(0.6px);
          opacity: 0.58;
          -webkit-mask-image: linear-gradient(
            to bottom,
            transparent 0%,
            rgba(0, 0, 0, 0.04) 20%,
            #000000 45%,
            #000000 calc(100% - 40px),
            transparent 100%
          );
          mask-image: linear-gradient(
            to bottom,
            transparent 0%,
            rgba(0, 0, 0, 0.04) 20%,
            #000000 45%,
            #000000 calc(100% - 40px),
            transparent 100%
          );
          animation: testimonial-streak-drift 80s linear infinite alternate;
        }

        .testimonials-bottom-glow {
          background: linear-gradient(
            to top,
            rgba(255, 255, 255, 0.1),
            transparent 130px
          );
        }

        @keyframes testimonial-streak-drift {
          from {
            transform: translate3d(-1.5%, 0, 0);
          }
          to {
            transform: translate3d(1.5%, 0, 0);
          }
        }

        .testimonials-canvas {
          position: absolute;
          z-index: 1;
          top: 50%;
          left: 50%;
          width: 1900px;
          height: 910px;
          transform: translate(-50%, -50%) scale(var(--k));
          transform-origin: center center;
        }

        .testimonials-intro {
          position: absolute;
          top: 100px;
          left: 100px;
          width: 440px;
        }

        .testimonials-heading {
          margin: 0;
          color: #ffffff;
          font-family: var(--font-inter), sans-serif;
          font-size: 84px;
          font-weight: 500;
          letter-spacing: -0.05em;
          line-height: 0.95;
        }

        .testimonials-heading-line {
          display: block;
          overflow: hidden;
        }

        .testimonials-heading-line > span {
          display: inline-block;
        }

        .testimonials-description {
          max-width: 400px;
          margin: 25px 0 0;
          color: rgba(255, 255, 255, 0.88);
          font-size: 20px;
          font-weight: 400;
          line-height: 30px;
        }

        .testimonial-strip-entrance {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
        }

        .testimonial-strip-window {
          position: absolute;
          top: 99px;
          left: 892px;
          width: 218px;
          height: 720px;
          overflow: clip;
        }

        .testimonial-strip-card {
          position: absolute;
          top: 0;
          left: 50%;
          width: 218px;
          height: 218px;
        }

        .testimonial-portrait {
          position: relative;
          width: 100%;
          height: 100%;
          overflow: hidden;
          flex: none;
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          background: #1b1b1b;
        }

        .testimonial-portrait img {
          border-radius: 12px;
          object-fit: cover;
        }

        .testimonial-marker-entrance {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
        }

        .testimonial-marker {
          position: absolute;
          top: 0;
          left: 1135px;
          width: 20px;
          height: 20px;
          border: 4px solid #000000;
          border-radius: 50%;
          background: #ffffff;
          box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.25);
        }

        .testimonial-card-entrance {
          position: absolute;
          top: 318px;
          left: 1201px;
          width: 600px;
          min-height: 284px;
        }

        .testimonial-desktop-card {
          position: relative;
          width: 100%;
          min-height: 284px;
          overflow: hidden;
          border: 1px solid rgba(255, 255, 255, 0.22);
          border-radius: 16px;
          background: rgba(10, 10, 10, 0.78);
          -webkit-backdrop-filter: blur(8px);
          backdrop-filter: blur(8px);
        }

        .testimonial-card-swap {
          position: absolute;
          inset: 0;
        }

        .testimonial-copy {
          min-height: 284px;
          padding: 32px 30px 31px;
          border: 1px solid rgba(255, 255, 255, 0.22);
          border-radius: 16px;
          background: rgba(10, 10, 10, 0.78);
          color: #ffffff;
        }

        .testimonial-desktop-card .testimonial-copy {
          height: 100%;
          border: 0;
          border-radius: 0;
          background: transparent;
        }

        .testimonial-name-row {
          display: flex;
          min-height: 26px;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
        }

        .testimonial-name-row h3 {
          overflow: hidden;
          margin: 0;
          color: #ffffff;
          font-size: 22px;
          font-weight: 500;
          line-height: 1.2;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .testimonial-stars {
          display: flex;
          flex: none;
          align-items: center;
          gap: 5px;
          color: #ffffff;
          font-size: 20px;
          line-height: 1;
        }

        .testimonial-role {
          margin: 7px 0 0;
          color: rgba(255, 255, 255, 0.6);
          font-size: 17px;
          line-height: 1.25;
        }

        .testimonial-copy blockquote {
          margin: 56px 0 0;
          color: #ffffff;
        }

        .testimonial-copy blockquote p {
          display: -webkit-box;
          overflow: hidden;
          margin: 0;
          color: #ffffff;
          font-size: 24px;
          font-weight: 500;
          letter-spacing: -0.03em;
          line-height: 29px;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 4;
        }

        .testimonials-live,
        .testimonials-sr-only {
          position: absolute;
          width: 1px;
          height: 1px;
          margin: -1px;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
          clip-path: inset(50%);
          white-space: nowrap;
        }

        .testimonials-mobile,
        .testimonials-reduced-list {
          display: none;
        }

        @media (max-width: 1023px) {
          .testimonials-track {
            height: auto;
          }

          .testimonials-stage {
            position: relative;
            height: auto;
            min-height: 100vh;
            overflow: clip;
          }

          .testimonials-canvas {
            position: relative;
            top: auto;
            left: auto;
            width: 100%;
            height: auto;
            padding: 72px 20px 64px;
            transform: none;
          }

          .testimonials-intro {
            position: relative;
            top: auto;
            left: auto;
            width: 100%;
          }

          .testimonials-heading {
            font-size: 44px;
            line-height: 0.98;
          }

          .testimonials-description {
            max-width: 520px;
            margin-top: 20px;
            font-size: 18px;
            line-height: 1.5;
          }

          .testimonial-strip-entrance,
          .testimonial-marker-entrance,
          .testimonial-card-entrance,
          .testimonials-live {
            display: none;
          }

          .testimonials-mobile {
            display: block;
            margin-top: 36px;
          }

          .testimonials-carousel {
            display: flex;
            gap: 16px;
            overflow-x: auto;
            padding: 0 0 8px;
            scroll-snap-type: x mandatory;
            scrollbar-width: none;
            -webkit-overflow-scrolling: touch;
          }

          .testimonials-carousel::-webkit-scrollbar {
            display: none;
          }

          .testimonial-slide {
            width: 86vw;
            flex: 0 0 86vw;
            scroll-snap-align: start;
          }

          .testimonial-slide > .testimonial-portrait {
            width: 100%;
            height: auto;
            aspect-ratio: 1;
            border-radius: 12px;
          }

          .testimonial-slide > .testimonial-copy {
            min-height: 0;
            margin-top: 16px;
            padding: 24px;
          }

          .testimonial-slide .testimonial-name-row h3 {
            font-size: 20px;
          }

          .testimonial-slide .testimonial-role {
            margin-top: 8px;
            font-size: 16px;
          }

          .testimonial-slide .testimonial-copy blockquote {
            margin-top: 28px;
          }

          .testimonial-slide .testimonial-copy blockquote p {
            font-size: 20px;
            line-height: 1.3;
          }

          .testimonial-indicators {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            margin-top: 20px;
          }

          .testimonial-indicator {
            width: 7px;
            height: 7px;
            padding: 0;
            border: 0;
            border-radius: 999px;
            background: rgba(255, 255, 255, 0.48);
            cursor: pointer;
            transition: width 180ms ease, background-color 180ms ease;
          }

          .testimonial-indicator.is-active {
            width: 22px;
            background: #ffffff;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .testimonials-track {
            height: auto;
          }

          .testimonials-stage {
            position: relative;
            height: auto;
            min-height: 0;
            overflow: visible;
          }

          .testimonials-streaks {
            animation: none;
          }

          .testimonials-canvas {
            position: relative;
            top: auto;
            left: auto;
            width: 100%;
            height: auto;
            padding: 100px;
            transform: none;
          }

          .testimonials-intro {
            position: relative;
            top: auto;
            left: auto;
            width: min(100%, 700px);
          }

          .testimonials-heading-line {
            overflow: visible;
          }

          .testimonials-mobile,
          .testimonial-strip-entrance,
          .testimonial-marker-entrance,
          .testimonial-card-entrance,
          .testimonials-live {
            display: none;
          }

          .testimonials-reduced-list {
            display: flex;
            flex-direction: column;
            gap: 48px;
            margin: 64px 0 0;
            padding: 0;
            list-style: none;
          }

          .testimonial-reduced-row {
            display: flex;
            align-items: center;
            gap: 28px;
          }

          .testimonial-reduced-portrait {
            width: 160px;
            height: 160px;
          }

          .testimonial-reduced-copy {
            width: min(600px, calc(100% - 188px));
          }
        }

        @media (prefers-reduced-motion: reduce) and (max-width: 1023px) {
          .testimonials-stage {
            overflow: clip;
          }

          .testimonials-canvas {
            padding: 72px 20px 64px;
          }

          .testimonials-reduced-list {
            margin-top: 40px;
          }

          .testimonial-reduced-row {
            align-items: flex-start;
            flex-direction: column;
            gap: 16px;
          }

          .testimonial-reduced-portrait {
            width: min(160px, 100%);
            height: auto;
            aspect-ratio: 1;
          }

          .testimonial-reduced-copy {
            width: 100%;
          }
        }
      `}</style>
    </section>
  );
}
