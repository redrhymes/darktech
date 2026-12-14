"use client";

import { motion, useInView, useReducedMotion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";

import { insightPosts, type InsightPost } from "@/lib/data";

type InsightsStyle = CSSProperties & {
  "--k": number;
};

function InsightImage({
  post,
  index,
  reducedMotion
}: {
  post: InsightPost;
  index: number;
  reducedMotion: boolean;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const hasImage = Boolean(post.image) && !imageFailed;

  useEffect(() => {
    setImageFailed(false);
  }, [post.image]);

  return (
    <div className="insight-image">
      <motion.div
        className="insight-image-entrance"
        initial={reducedMotion ? false : { scale: 1.06 }}
        whileInView={{ scale: 1 }}
        viewport={{
          once: true,
          amount: 0.15,
          margin: "0px 0px -8% 0px"
        }}
        transition={{
          duration: reducedMotion ? 0.3 : 1.2,
          ease: [0.22, 1, 0.36, 1]
        }}
      >
        <div className="insight-image-hover">
          {hasImage && post.image ? (
            <Image
              src={post.image}
              alt={post.title}
              fill
              sizes="(max-width: 1023px) 100vw, 29vw"
              loading="lazy"
              onError={() => setImageFailed(true)}
            />
          ) : (
            <div className="insight-image-placeholder">
              <span>
                Add image: /images/insights/insight-{index + 1}.webp (1092 x
                880)
              </span>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

function InsightCard({
  post,
  index,
  reducedMotion,
  cardRef
}: {
  post: InsightPost;
  index: number;
  reducedMotion: boolean;
  cardRef: (element: HTMLElement | null) => void;
}) {
  const [animating, setAnimating] = useState(false);

  return (
    <motion.article
      ref={cardRef}
      className="insight-card"
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{
        once: true,
        amount: 0.15,
        margin: "0px 0px -8% 0px"
      }}
      transition={{
        duration: reducedMotion ? 0.3 : 1,
        delay: reducedMotion ? 0 : index * 0.1,
        ease: [0.22, 1, 0.36, 1]
      }}
      onAnimationStart={() => setAnimating(true)}
      onAnimationComplete={() => setAnimating(false)}
      style={{ willChange: animating ? "transform" : "auto" }}
    >
      <Link
        href={`/blog/${post.slug}`}
        aria-label={`Read: ${post.title}`}
        className="insight-link"
      >
        <InsightImage
          post={post}
          index={index}
          reducedMotion={reducedMotion}
        />
        <div className="insight-meta">
          <span>[{post.category}]</span>
          <span className="insight-read-time">{post.readTime}</span>
        </div>
        <h3 className="insight-title">{post.title}</h3>
        <p className="insight-excerpt">{post.excerpt}</p>
      </Link>
    </motion.article>
  );
}

export function Insights() {
  const reducedMotion = useReducedMotion() ?? false;
  const headingRef = useRef<HTMLHeadingElement>(null);
  const insightsScrollerRef = useRef<HTMLDivElement>(null);
  const insightCardRefs = useRef<Array<HTMLElement | null>>([]);
  const headingInView = useInView(headingRef, { once: true, amount: 0.15 });
  const [scale, setScale] = useState(1);
  const [activeInsightIndex, setActiveInsightIndex] = useState(0);

  useEffect(() => {
    const updateScale = () => {
      setScale(
        Math.min(
          1.25,
          Math.max(0.6, window.innerWidth / 1900)
        )
      );
    };

    updateScale();
    window.addEventListener("resize", updateScale, { passive: true });
    return () => window.removeEventListener("resize", updateScale);
  }, []);

  const updateActiveInsight = () => {
    const scroller = insightsScrollerRef.current;
    if (!scroller) return;

    const scrollerLeft = scroller.getBoundingClientRect().left;
    let closestIndex = 0;
    let closestDistance = Number.POSITIVE_INFINITY;

    insightCardRefs.current.forEach((card, index) => {
      if (!card) return;
      const distance = Math.abs(card.getBoundingClientRect().left - scrollerLeft);
      if (distance < closestDistance) {
        closestIndex = index;
        closestDistance = distance;
      }
    });

    setActiveInsightIndex((current) =>
      current === closestIndex ? current : closestIndex
    );
  };

  const scrollToInsight = (index: number) => {
    const scroller = insightsScrollerRef.current;
    const card = insightCardRefs.current[index];
    if (!scroller || !card) return;

    const left =
      scroller.scrollLeft +
      card.getBoundingClientRect().left -
      scroller.getBoundingClientRect().left;
    scroller.scrollTo({
      left,
      behavior: reducedMotion ? "auto" : "smooth"
    });
  };

  const sectionStyle: InsightsStyle = { "--k": scale };

  return (
    <section
      id="insights"
      className="insights-section"
      style={sectionStyle}
      aria-labelledby="insights-heading"
      data-reduced-motion={reducedMotion ? "true" : undefined}
    >
      <div className="insights-content">
        <h2 id="insights-heading" ref={headingRef} className="insights-heading">
          <span className="insights-heading-line">
            <motion.span
              initial={reducedMotion ? false : { y: "105%" }}
              animate={
                headingInView || reducedMotion ? { y: 0 } : { y: "105%" }
              }
              transition={{
                duration: reducedMotion ? 0 : 0.9,
                ease: [0.22, 1, 0.36, 1]
              }}
            >
              Latest
            </motion.span>
          </span>
          <span className="insights-heading-line">
            <motion.span
              initial={reducedMotion ? false : { y: "105%" }}
              animate={
                headingInView || reducedMotion ? { y: 0 } : { y: "105%" }
              }
              transition={{
                duration: reducedMotion ? 0 : 0.9,
                delay: reducedMotion ? 0 : 0.07,
                ease: [0.22, 1, 0.36, 1]
              }}
            >
              Insights
            </motion.span>
          </span>
        </h2>

        <div
          className="insights-grid"
          ref={insightsScrollerRef}
          onScroll={updateActiveInsight}
        >
          {insightPosts.map((post, index) => (
            <InsightCard
              key={post.slug}
              post={post}
              index={index}
              reducedMotion={reducedMotion}
              cardRef={(element) => {
                insightCardRefs.current[index] = element;
              }}
            />
          ))}
        </div>
        <div
          className="insights-pagination"
          role="group"
          aria-label="Choose an insight"
        >
          {insightPosts.map((post, index) => (
            <button
              key={post.slug}
              type="button"
              className="insights-pagination-dot"
              aria-label={`Show insight ${index + 1}: ${post.title}`}
              aria-current={activeInsightIndex === index ? "true" : undefined}
              onClick={() => scrollToInsight(index)}
            />
          ))}
        </div>
      </div>

      <style jsx global>{`
        .insights-section {
          --k: 1;
          width: 100%;
          padding: calc(120px * var(--k)) calc(100px * var(--k))
            calc(160px * var(--k));
          background: #ffffff;
          color: #0a0a0a;
        }

        .insights-pagination {
          display: none;
        }

        .insights-heading {
          margin: 0;
          color: #0a0a0a;
          font-family: var(--font-space-grotesk), sans-serif;
          font-size: calc(86px * var(--k));
          font-weight: 500;
          letter-spacing: -0.05em;
          line-height: 0.95;
        }

        .insights-heading-line {
          display: block;
          overflow: hidden;
        }

        .insights-heading-line > span {
          display: inline-block;
        }

        .insights-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          align-items: start;
          column-gap: calc(30px * var(--k));
          margin-top: calc(110px * var(--k));
        }

        .insight-card {
          min-width: 0;
        }

        .insight-link {
          display: block;
          color: inherit;
          text-decoration: none;
          outline: none;
        }

        .insight-link:focus-visible {
          border-radius: calc(12px * var(--k));
          outline: 2px solid #0a0a0a;
          outline-offset: 6px;
        }

        .insight-image {
          width: 100%;
          aspect-ratio: 546 / 440;
          overflow: hidden;
          border-radius: calc(12px * var(--k));
          background: #e9e9e9;
        }

        .insight-image-entrance,
        .insight-image-hover {
          width: 100%;
          height: 100%;
        }

        .insight-image-entrance {
          transform-origin: center;
        }

        .insight-image-hover {
          position: relative;
          overflow: hidden;
          background: linear-gradient(135deg, #e9e9e9, #d2d2d2);
          transition: transform 0.8s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .insight-image-hover img {
          object-fit: cover;
        }

        .insight-image-placeholder {
          display: flex;
          width: 100%;
          height: 100%;
          align-items: center;
          justify-content: center;
          padding: calc(16px * var(--k));
          background: linear-gradient(135deg, #e9e9e9, #d2d2d2);
          color: rgba(10, 10, 10, 0.45);
          text-align: center;
        }

        .insight-image-placeholder span {
          font-size: calc(13px * var(--k));
          line-height: 1.4;
        }

        .insight-meta {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: calc(12px * var(--k));
          margin-top: calc(33px * var(--k));
          color: #0a0a0a;
          font-size: calc(18px * var(--k));
          font-weight: 400;
          line-height: 1.2;
        }

        .insight-read-time {
          flex-shrink: 0;
          color: rgba(10, 10, 10, 0.6);
        }

        .insight-title {
          position: relative;
          display: block;
          width: fit-content;
          max-width: 100%;
          margin: calc(28px * var(--k)) 0 0;
          color: #0a0a0a;
          font-family: var(--font-space-grotesk), sans-serif;
          font-size: calc(36px * var(--k));
          font-weight: 500;
          letter-spacing: -0.04em;
          line-height: calc(42px * var(--k));
          text-decoration: none;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 2;
          display: -webkit-box;
          overflow: hidden;
        }

        .insight-title::after {
          position: absolute;
          right: 0;
          bottom: 0;
          left: 0;
          height: 1px;
          background: #0a0a0a;
          content: "";
          transform: scaleX(0);
          transform-origin: left center;
          transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .insight-excerpt {
          display: -webkit-box;
          overflow: hidden;
          margin: calc(14px * var(--k)) 0 0;
          color: rgba(10, 10, 10, 0.6);
          font-size: calc(20px * var(--k));
          line-height: calc(30px * var(--k));
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 3;
        }

        .insight-link:hover .insight-image-hover,
        .insight-link:focus-visible .insight-image-hover {
          transform: scale(1.04);
        }

        .insight-link:hover .insight-title::after,
        .insight-link:focus-visible .insight-title::after {
          transform: scaleX(1);
        }

        .insights-section[data-reduced-motion="true"] .insight-image-hover {
          transition: none;
        }

        .insights-section[data-reduced-motion="true"] .insight-link:hover .insight-image-hover,
        .insights-section[data-reduced-motion="true"] .insight-link:focus-visible .insight-image-hover {
          transform: none;
        }

        .insights-section[data-reduced-motion="true"] .insight-title::after {
          display: none;
        }

        @media (max-width: 1023px) {
          .insights-section {
            padding: calc(120px * var(--k)) 20px calc(160px * var(--k));
          }

          .insights-heading {
            font-size: 52px;
          }

          .insights-grid {
            grid-template-columns: minmax(0, 1fr);
            row-gap: 56px;
            margin-top: 72px;
          }

          .insight-image {
            aspect-ratio: 16 / 10;
            border-radius: 12px;
          }

          .insight-image-placeholder {
            padding: 16px;
          }

          .insight-image-placeholder span {
            font-size: 13px;
          }

          .insight-meta {
            margin-top: 24px;
            font-size: 16px;
          }

          .insight-title {
            margin-top: 18px;
            font-size: 28px;
            line-height: 1.2;
          }

          .insight-excerpt {
            margin-top: 12px;
            font-size: 18px;
            line-height: 1.5;
          }

          .insight-link:focus-visible {
            border-radius: 12px;
          }
        }

        @media (max-width: 767px) {
          .insights-section {
            padding: 80px 20px 100px;
          }

          .insights-heading {
            font-size: 40px;
          }

          .insights-grid {
            display: flex;
            gap: 16px;
            margin-right: -20px;
            padding-right: 20px;
            overflow-x: auto;
            overflow-y: hidden;
            scroll-snap-type: x mandatory;
            scrollbar-width: none;
            -webkit-overflow-scrolling: touch;
          }

          .insights-grid::-webkit-scrollbar {
            display: none;
          }

          .insight-card {
            width: 86vw;
            min-width: 0;
            flex: 0 0 86vw;
            scroll-snap-align: start;
          }

          .insights-pagination {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 4px;
            margin-top: 20px;
          }

          .insights-pagination-dot {
            display: grid;
            width: 24px;
            height: 24px;
            flex: 0 0 24px;
            place-items: center;
            padding: 0;
            border: 0;
            background: transparent;
            cursor: pointer;
          }

          .insights-pagination-dot::before {
            width: 6px;
            height: 6px;
            border-radius: 999px;
            background: rgba(10, 10, 10, 0.35);
            content: "";
            transition:
              width 0.2s ease,
              background-color 0.2s ease;
          }

          .insights-pagination-dot[aria-current="true"]::before {
            width: 18px;
            background: #0a0a0a;
          }

          .insights-pagination-dot:focus-visible {
            border-radius: 999px;
            outline: 2px solid #0a0a0a;
            outline-offset: 1px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .insight-image-hover,
          .insight-title::after {
            transition: none;
          }
        }
      `}</style>
    </section>
  );
}
