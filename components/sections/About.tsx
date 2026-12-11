"use client";

import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue
} from "framer-motion";
import { useEffect, useRef, useState, type PointerEvent } from "react";

import { AboutCollage } from "@/components/three/AboutCollage";
import { aboutContent, type AboutStatistic } from "@/lib/data";

const statementWords = aboutContent.statement.split(" ");

function ScrollWord({
  word,
  index,
  count,
  progress,
  reducedMotion,
  entered
}: {
  word: string;
  index: number;
  count: number;
  progress: MotionValue<number>;
  reducedMotion: boolean;
  entered: boolean;
}) {
  const start = 0.1 + (index / count) * 0.7;
  const end = 0.1 + ((index + 1) / count) * 0.7;
  const color = useTransform(
    progress,
    [start, end],
    ["rgba(10,10,10,0.6)", "#0A0A0A"]
  );
  const [animating, setAnimating] = useState(false);

  return (
    <>
      <span className="inline-block overflow-hidden align-bottom">
        <motion.span
          aria-hidden="true"
          initial={
            reducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: "105%" }
          }
          animate={
            entered
              ? reducedMotion
                ? { opacity: 1 }
                : { opacity: 1, y: "0%" }
              : reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: "105%" }
          }
          transition={{
            duration: reducedMotion ? 0.3 : 0.9,
            delay: reducedMotion ? 0 : index * 0.018,
            ease: [0.22, 1, 0.36, 1]
          }}
          onAnimationStart={() => setAnimating(true)}
          onAnimationComplete={() => setAnimating(false)}
          style={{
            color: reducedMotion ? "#0A0A0A" : color,
            display: "inline-block",
            willChange: animating ? "transform, opacity" : "auto"
          }}
        >
          {word}
        </motion.span>
      </span>{" "}
    </>
  );
}

function AnimatedStatistic({
  statistic,
  index,
  reducedMotion
}: {
  statistic: AboutStatistic;
  index: number;
  reducedMotion: boolean;
}) {
  const statisticRef = useRef<HTMLDivElement>(null);
  const statisticInView = useInView(statisticRef, {
    once: true,
    amount: 0.15
  });
  const active = reducedMotion || statisticInView;
  const counter = useMotionValue(0);
  const display = useTransform(
    counter,
    (value) => `${value.toFixed(statistic.decimals ?? 0)}${statistic.suffix}`
  );
  const displayRef = useRef<HTMLSpanElement>(null);
  const [animating, setAnimating] = useState(false);

  useMotionValueEvent(display, "change", (value) => {
    if (displayRef.current) displayRef.current.textContent = value;
  });

  useEffect(() => {
    if (!active) return;
    if (reducedMotion) {
      counter.set(statistic.value);
      return;
    }

    const controls = animate(counter, statistic.value, {
      duration: 1.6,
      delay: index * 0.12,
      ease: [0.16, 1, 0.3, 1]
    });
    return () => controls.stop();
  }, [active, counter, index, reducedMotion, statistic.value]);

  return (
    <motion.div
      ref={statisticRef}
      className="about-stat"
      role="group"
      aria-label={`${statistic.value}${statistic.suffix} ${statistic.label}. Sample data.`}
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
      animate={
        active
          ? { opacity: 1, y: 0 }
          : reducedMotion
            ? { opacity: 0 }
            : { opacity: 0, y: 24 }
      }
      transition={{
        duration: reducedMotion ? 0.3 : 0.8,
        delay: reducedMotion ? 0 : index * 0.12,
        ease: [0.22, 1, 0.36, 1]
      }}
      onAnimationStart={() => setAnimating(true)}
      onAnimationComplete={() => setAnimating(false)}
      style={{
        position: "relative",
        borderLeft: "none",
        willChange: animating ? "transform, opacity" : "auto"
      }}
    >
      <motion.span
        aria-hidden="true"
        className="about-stat-line"
        initial={reducedMotion ? { scaleY: 1 } : { scaleY: 0 }}
        animate={active ? { scaleY: 1 } : { scaleY: reducedMotion ? 1 : 0 }}
        transition={{
          duration: reducedMotion ? 0.3 : 0.8,
          delay: reducedMotion ? 0 : index * 0.12,
          ease: [0.22, 1, 0.36, 1]
        }}
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: 0,
          width: 1,
          backgroundColor: "rgba(0,0,0,0.12)",
          transformOrigin: "top"
        }}
      />
      <span
        ref={displayRef}
        aria-hidden="true"
        className="about-stat-value"
      >
        {(0).toFixed(statistic.decimals ?? 0)}
        {statistic.suffix}
      </span>
      <span aria-hidden="true" className="about-stat-label">
        {statistic.label}
      </span>
    </motion.div>
  );
}

export function About() {
  const reducedMotion = useReducedMotion() ?? false;
  const sectionRef = useRef<HTMLElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const paragraphRef = useRef<HTMLParagraphElement>(null);
  const labelObserved = useInView(labelRef, { once: true, amount: 0.15 });
  const paragraphObserved = useInView(paragraphRef, {
    once: true,
    amount: 0.15
  });
  const labelInView = reducedMotion || labelObserved;
  const paragraphInView = reducedMotion || paragraphObserved;
  const [labelAnimating, setLabelAnimating] = useState(false);
  const [buttonAnimating, setButtonAnimating] = useState(false);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "start start"]
  });
  const { scrollYProgress: paragraphProgress } = useScroll({
    target: paragraphRef,
    offset: ["start 0.82", "end 0.28"]
  });
  const easedCover = useTransform(
    scrollYProgress,
    (value) => value * value * (3 - 2 * value)
  );

  useMotionValueEvent(easedCover, "change", (progress) => {
    window.dispatchEvent(
      new CustomEvent("darktech:about-cover", { detail: { progress } })
    );
  });

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("darktech:about-cover", { detail: { progress: 0 } })
    );
    return () => {
      window.dispatchEvent(
        new CustomEvent("darktech:about-cover", { detail: { progress: 0 } })
      );
    };
  }, []);

  const handleButtonPointerMove = (event: PointerEvent<HTMLAnchorElement>) => {
    if (event.pointerType === "touch") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty(
      "--fill-x",
      `${event.clientX - bounds.left}px`
    );
    event.currentTarget.style.setProperty(
      "--fill-y",
      `${event.clientY - bounds.top}px`
    );
  };

  return (
    <section
      ref={sectionRef}
      id="about"
      aria-labelledby="about-heading"
      className="about-sheet"
    >
      <div className="about-inner">
        <div className="about-intro">
          <motion.div
            ref={labelRef}
            className="about-label"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
            animate={
              labelInView
                ? { opacity: 1, y: 0 }
                : reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 16 }
            }
            transition={{
              duration: reducedMotion ? 0.3 : 0.8,
              ease: [0.22, 1, 0.36, 1]
            }}
            onAnimationStart={() => setLabelAnimating(true)}
            onAnimationComplete={() => setLabelAnimating(false)}
            style={{
              willChange: labelAnimating ? "transform, opacity" : "auto"
            }}
          >
            [ WHO WE ARE ]
          </motion.div>
          <div className="about-copy">
            <h2 id="about-heading" className="sr-only">
              Who we are
            </h2>
            <p
              ref={paragraphRef}
              aria-label={aboutContent.statement}
              className="about-statement"
            >
              {statementWords.map((word, index) => (
                <ScrollWord
                  key={`${word}-${index}`}
                  word={word}
                  index={index}
                  count={statementWords.length}
                  progress={paragraphProgress}
                  reducedMotion={reducedMotion}
                  entered={paragraphInView}
                />
              ))}
            </p>

            <motion.a
              href="/about"
              onPointerMove={handleButtonPointerMove}
              className="about-studio-button"
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
              animate={
                paragraphInView
                  ? { opacity: 1, y: 0 }
                  : reducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 20 }
              }
              transition={{
                duration: reducedMotion ? 0.3 : 0.8,
                delay: reducedMotion
                  ? 0
                  : (statementWords.length - 1) * 0.018 + 0.9 + 0.15,
                ease: [0.22, 1, 0.36, 1]
              }}
              onAnimationStart={() => setButtonAnimating(true)}
              onAnimationComplete={() => setButtonAnimating(false)}
              style={{
                willChange: buttonAnimating ? "transform, opacity" : "auto"
              }}
            >
              <span aria-hidden="true" className="about-studio-button-fill" />
              <span className="relative z-10">About Our Studio</span>
            </motion.a>
          </div>
        </div>

        <div className="about-lower-layout">
          <div
            className="about-stats"
            role="group"
            aria-label="Sample studio performance statistics"
          >
            {aboutContent.statistics.map((statistic, index) => (
              <AnimatedStatistic
                key={statistic.label}
                statistic={statistic}
                index={index}
                reducedMotion={reducedMotion}
              />
            ))}
          </div>
          <AboutCollage />
        </div>
      </div>
    </section>
  );
}
