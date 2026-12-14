"use client";

import { motion, useInView, useReducedMotion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type CSSProperties } from "react";

import { ctaCards } from "@/lib/data";
import { useViewportScale } from "@/lib/useViewportScale";

type CTAStyle = CSSProperties & {
  "--k": number;
  "--marquee-duration": string;
};

function CtaCard({ item }: { item: (typeof ctaCards)[number] }) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`cta-card ${
        item.size === "tall" ? "cta-card--tall" : "cta-card--short"
      }`}
    >
      {item.image && !failed ? (
        <Image
          src={item.image}
          alt={item.alt}
          fill
          sizes="(max-width: 1023px) 220px, 325px"
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : null}
    </div>
  );
}

function CtaCardSet({ copy }: { copy: number }) {
  return (
    <div className="cta-marquee-set">
      {ctaCards.map((item) => (
        <CtaCard key={`${copy}-${item.id}`} item={item} />
      ))}
    </div>
  );
}

export function CTABanner() {
  const scale = useViewportScale();
  const reduceMotion = useReducedMotion() ?? false;
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { amount: 0.1 });
  const headingInView = useInView(sectionRef, { once: true, amount: 0.1 });
  const sectionStyle: CTAStyle = {
    "--k": scale,
    "--marquee-duration": `${42.6 * scale}s`
  };

  return (
    <section
      ref={sectionRef}
      aria-labelledby="cta-heading"
      className="cta-section"
      style={sectionStyle}
    >
      <div
        className="cta-streaks"
        aria-hidden="true"
        style={{
          animationPlayState: isInView && !reduceMotion ? "running" : "paused"
        }}
      />

      <div className="cta-content">
        <h2 id="cta-heading" className="cta-heading">
          <span className="cta-heading-line">
            <motion.span
              initial={reduceMotion ? { opacity: 0 } : { y: "105%" }}
              animate={
                headingInView
                  ? { y: 0, opacity: 1 }
                  : reduceMotion
                    ? { opacity: 0 }
                    : { y: "105%" }
              }
              transition={{
                duration: reduceMotion ? 0.3 : 0.9,
                ease: [0.22, 1, 0.36, 1]
              }}
            >
              Ready To Turn Attention
            </motion.span>
          </span>
          <span className="cta-heading-line">
            <motion.span
              initial={reduceMotion ? { opacity: 0 } : { y: "105%" }}
              animate={
                headingInView
                  ? { y: 0, opacity: 1 }
                  : reduceMotion
                    ? { opacity: 0 }
                    : { y: "105%" }
              }
              transition={{
                duration: reduceMotion ? 0.3 : 0.9,
                delay: reduceMotion ? 0 : 0.07,
                ease: [0.22, 1, 0.36, 1]
              }}
            >
              Into Revenue?
            </motion.span>
          </span>
        </h2>

        <Link className="cta-button" href="/contact">
          Start a Project
        </Link>
      </div>

      <div className="cta-marquee-viewport" aria-hidden="true">
        <div
          className={`cta-marquee-track ${
            reduceMotion ? "cta-marquee-track--static" : ""
          }`}
          style={{
            animationPlayState: isInView && !reduceMotion ? "running" : "paused"
          }}
        >
          <CtaCardSet copy={0} />
          <CtaCardSet copy={1} />
        </div>
      </div>

      <style jsx global>{`
        .cta-section {
          position: relative;
          display: flex;
          min-height: 100vh;
          flex-direction: column;
          align-items: center;
          overflow: hidden;
          padding: calc(110px * var(--k)) 0 calc(110px * var(--k));
          background: #050505;
          color: #ffffff;
          isolation: isolate;
        }

        .cta-streaks {
          position: absolute;
          z-index: 0;
          top: 0;
          left: -10%;
          width: 120%;
          height: 100%;
          pointer-events: none;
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
            #000000 calc(100% - 40px * var(--k)),
            transparent 100%
          );
          mask-image: linear-gradient(
            to bottom,
            transparent 0%,
            rgba(0, 0, 0, 0.04) 20%,
            #000000 45%,
            #000000 calc(100% - 40px * var(--k)),
            transparent 100%
          );
          animation: cta-streak-drift 80s linear infinite alternate;
        }

        .cta-content {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }

        .cta-heading {
          max-width: calc(900px * var(--k));
          margin: 0;
          color: #ffffff;
          font-size: calc(82px * var(--k));
          font-weight: 500;
          letter-spacing: -0.05em;
          line-height: 0.95;
        }

        .cta-heading-line {
          display: block;
          overflow: hidden;
        }

        .cta-heading-line > span {
          display: block;
        }

        .cta-button {
          display: inline-flex;
          height: calc(60px * var(--k));
          margin-top: calc(32px * var(--k));
          align-items: center;
          justify-content: center;
          border: 1px solid #ffffff;
          border-radius: 9999px;
          padding: 0 calc(40px * var(--k));
          background: #ffffff;
          color: #0a0a0a;
          font-size: calc(20px * var(--k));
          font-weight: 500;
          text-decoration: none;
          transition:
            background-color 0.4s ease,
            color 0.4s ease,
            border-color 0.4s ease;
        }

        .cta-button:hover {
          border-color: #ffffff;
          background: #000000;
          color: #ffffff;
        }

        .cta-button:focus-visible {
          outline: 2px solid #ffffff;
          outline-offset: 4px;
        }

        .cta-marquee-viewport {
          position: relative;
          z-index: 1;
          width: 100%;
          margin-top: calc(100px * var(--k));
          overflow: hidden;
        }

        .cta-marquee-track {
          position: relative;
          left: calc(-162.5px * var(--k));
          display: flex;
          width: max-content;
          animation: cta-marquee var(--marquee-duration) linear infinite;
        }

        .cta-marquee-track--static {
          animation: none;
        }

        .cta-marquee-set {
          display: flex;
          flex: none;
          gap: calc(30px * var(--k));
          padding-right: calc(30px * var(--k));
        }

        .cta-card {
          position: relative;
          flex: none;
          width: calc(325px * var(--k));
          overflow: hidden;
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: calc(8px * var(--k));
          background: #161616;
        }

        .cta-card--tall {
          height: calc(387px * var(--k));
        }

        .cta-card--short {
          height: calc(325px * var(--k));
        }

        @keyframes cta-marquee {
          from {
            transform: translate3d(0, 0, 0);
          }
          to {
            transform: translate3d(-50%, 0, 0);
          }
        }

        @keyframes cta-streak-drift {
          from {
            transform: translate3d(-1.5%, 0, 0);
          }
          to {
            transform: translate3d(1.5%, 0, 0);
          }
        }

        @media (max-width: 1023px) {
          .cta-section {
            width: 100%;
            overflow: clip;
          }

          .cta-heading {
            font-size: 44px;
          }

          .cta-marquee-viewport {
            width: 100%;
            overflow: clip;
          }

          .cta-marquee-track {
            left: -110px;
            animation-duration: 28.8s;
          }

          .cta-marquee-set {
            gap: 20px;
            padding-right: 20px;
          }

          .cta-card {
            width: 220px;
            border-radius: 8px;
          }

          .cta-card--tall {
            height: 262px;
          }

          .cta-card--short {
            height: 220px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .cta-streaks {
            animation: none;
          }

          .cta-marquee-track {
            animation: none;
          }

          .cta-heading-line > span {
            transform: none !important;
          }

          .cta-button {
            transition-duration: 0.3s;
          }
        }
      `}</style>
    </section>
  );
}
