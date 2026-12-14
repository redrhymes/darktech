"use client";

import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform
} from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import {
  createRef,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
  type RefObject
} from "react";

import { WorkCardCanvas } from "@/components/three/WorkCardCanvas";
import { caseStudies, type CaseStudy } from "@/lib/data";

function WorkCard({
  project,
  index,
  compact,
  tablet,
  landscape,
  reducedMotion,
  stickyTop,
  wrapperRef,
  nextWrapperRef,
  afterNextWrapperRef
}: {
  project: CaseStudy;
  index: number;
  compact: boolean;
  tablet: boolean;
  landscape: boolean;
  reducedMotion: boolean;
  stickyTop: number;
  wrapperRef: RefObject<HTMLDivElement>;
  nextWrapperRef: RefObject<HTMLDivElement>;
  afterNextWrapperRef: RefObject<HTMLDivElement>;
}) {
  const pointer = useRef({ x: 0.5, y: 0.5 });
  const hover = useRef(0);
  const { scrollYProgress: cardProgress } = useScroll({
    target: wrapperRef,
    offset: ["start end", `start ${stickyTop}px`],
    layoutEffect: false
  });
  const { scrollYProgress: nextProgress } = useScroll({
    target: nextWrapperRef,
    offset: [
      "start end",
      `start ${stickyTop + (compact ? (tablet ? 26 : 22) : 80)}px`
    ],
    layoutEffect: false
  });
  const { scrollYProgress: afterNextProgress } = useScroll({
    target: afterNextWrapperRef,
    offset: [
      "start end",
      `start ${stickyTop + (compact ? (tablet ? 52 : 44) : 160)}px`
    ],
    layoutEffect: false
  });
  const targetScale = useTransform(
    [cardProgress, nextProgress, afterNextProgress],
    ([current, next, afterNext]: number[]) => {
      if (reducedMotion || (compact && landscape)) return 1;
      if (compact) {
        return (
          1 -
          (index < caseStudies.length - 1 ? 0.05 * next : 0) -
          (index < caseStudies.length - 2 ? 0.05 * afterNext : 0)
        );
      }

      return (
        1.04 -
        0.04 * current -
        (index < caseStudies.length - 1 ? 0.2 * next : 0) -
        (index < caseStudies.length - 2 ? 0.1 * afterNext : 0)
      );
    }
  );
  const springScale = useSpring(targetScale, {
    stiffness: 140,
    damping: 30,
    mass: 0.4
  });
  const scale = reducedMotion || (compact && landscape) ? 1 : springScale;
  const slideY = useTransform(
    cardProgress,
    [0, 1],
    compact && !reducedMotion && !landscape
      ? ["100svh", "0svh"]
      : ["0px", "0px"]
  );
  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === "touch") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    pointer.current.x = (event.clientX - bounds.left) / bounds.width;
    pointer.current.y = 1 - (event.clientY - bounds.top) / bounds.height;
  };

  return (
    <>
      <div
        ref={wrapperRef}
        aria-hidden="true"
        className="h-px"
      />
      <motion.article
        className={`work-card-mobile relative mx-auto w-[64vw] aspect-[16/9] max-h-[86vh] overflow-hidden rounded-[24px] bg-[#E6E6E6] shadow-[0_30px_80px_rgba(0,0,0,0.18)] focus-within:outline focus-within:outline-2 focus-within:outline-[#0A0A0A] focus-within:outline-offset-4 ${
          reducedMotion || (compact && landscape) ? "" : "sticky"
        }`}
        style={{
          top:
            reducedMotion || (compact && landscape)
              ? undefined
              : compact
                ? `calc(env(safe-area-inset-top, 0px) + ${stickyTop}px)`
                : stickyTop,
          zIndex: index + 1,
          scale,
          y:
            compact && !reducedMotion && !landscape
              ? slideY
              : undefined,
          transformOrigin: "top center",
          isolation: "isolate",
          willChange: reducedMotion ? "auto" : "transform",
          backfaceVisibility: "hidden"
        }}
        initial={compact && reducedMotion ? { opacity: 0 } : undefined}
        whileInView={compact && reducedMotion ? { opacity: 1 } : undefined}
        viewport={
          compact && reducedMotion ? { once: true, amount: 0.15 } : undefined
        }
        transition={compact && reducedMotion ? { duration: 0.3 } : undefined}
        onPointerEnter={() => {
          hover.current = 1;
        }}
        onPointerLeave={() => {
          hover.current = 0;
          pointer.current = { x: 0.5, y: 0.5 };
        }}
        onPointerMove={handlePointerMove}
      >
        <Link
          href={`/work/${project.slug}`}
          aria-label={`View ${project.title}: ${project.result}`}
          data-cursor={compact ? undefined : "view"}
          className="work-card-link group/work absolute inset-0 block overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0A0A0A] focus-visible:outline-offset-[-4px]"
        >
          <motion.div className="work-card-press">
            <WorkCardCanvas
              src={project.image}
              fallbackSrc={project.fallbackImage}
              imageAvailable={project.imageAvailable}
              alt={project.alt}
              pointer={pointer}
              hover={hover}
            />
            <div
              aria-hidden="true"
              className={`work-card-tone-overlay pointer-events-none absolute inset-0 z-[1] ${
                project.tone === "dark" ? "bg-black/[0.08]" : "bg-transparent"
              }`}
            />
            <div className="work-card-label absolute left-[clamp(28px,2.92vw,56px)] top-[clamp(28px,2.92vw,56px)] z-10">
              <h3
                className={`work-card-title font-heading text-[clamp(28px,2.083vw,40px)] font-medium leading-none tracking-[-0.04em] ${
                  project.tone === "dark" ? "text-white" : "text-[#0A0A0A]"
                }`}
              >
                {project.title}
              </h3>
              <p
                className={`work-card-category mt-[10px] text-[18px] font-normal opacity-80 ${
                  project.tone === "dark" ? "text-white" : "text-[#0A0A0A]"
                }`}
              >
                {project.category}
              </p>
            </div>
            <div
              aria-hidden="true"
              className="work-card-bottom-scrim pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-[120px] bg-gradient-to-t from-[#F0F0F0] via-[#F0F0F0]/55 to-transparent"
            />
            <span className="work-card-result absolute bottom-[clamp(28px,2.92vw,56px)] left-[clamp(28px,2.92vw,56px)] z-10 inline-flex max-w-[calc(100%_-_56px)] rounded-full bg-white px-[18px] py-[10px] text-[16px] font-medium leading-tight text-[#0A0A0A]">
              {project.result}
            </span>
            {compact ? (
              <span className="work-card-arrow" aria-hidden="true">
                <ArrowUpRight aria-hidden="true" size={18} />
              </span>
            ) : null}
            <span className="sr-only">{project.imageDescription}</span>
          </motion.div>
        </Link>
      </motion.article>
      <div
        aria-hidden="true"
        className={compact ? "" : reducedMotion ? "h-8" : "h-[45vh]"}
        style={
          compact
            ? {
                height:
                  reducedMotion || landscape
                    ? "16px"
                    : index === caseStudies.length - 1
                      ? "8svh"
                      : "40svh"
              }
            : index === caseStudies.length - 1 && !reducedMotion
              ? { height: "20vh" }
              : undefined
        }
      />
    </>
  );
}

export function CaseStudies() {
  const reducedMotion = useReducedMotion() ?? false;
  const [compact, setCompact] = useState(false);
  const [tablet, setTablet] = useState(false);
  const [landscape, setLandscape] = useState(false);
  const [viewportHeight, setViewportHeight] = useState(1080);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const headingInView = useInView(headingRef, { once: true, amount: 0.25 });
  const wrapperRefs = useMemo(
    () => caseStudies.map(() => createRef<HTMLDivElement>()),
    []
  );

  useEffect(() => {
    const media = window.matchMedia("(max-width: 1023px)");
    const tabletMedia = window.matchMedia(
      "(min-width: 768px) and (max-width: 1023px)"
    );
    const landscapeMedia = window.matchMedia(
      "(max-width: 1023px) and (max-height: 520px) and (orientation: landscape)"
    );
    const update = () => {
      setCompact(media.matches);
      setTablet(tabletMedia.matches);
      setLandscape(landscapeMedia.matches);
      setViewportHeight(window.innerHeight);
    };
    update();
    media.addEventListener("change", update);
    tabletMedia.addEventListener("change", update);
    landscapeMedia.addEventListener("change", update);
    return () => {
      media.removeEventListener("change", update);
      tabletMedia.removeEventListener("change", update);
      landscapeMedia.removeEventListener("change", update);
    };
  }, []);

  return (
    <>
      <section
        id="work"
        aria-labelledby="work-heading"
        className="relative z-[21] bg-[#F0F0F0] px-[clamp(20px,5.2vw,100px)] pb-[64px] pt-[50px] text-[#0A0A0A] max-md:pb-[40px] max-md:pt-[40px]"
      >
        <h2
          id="work-heading"
          ref={headingRef}
          className="relative top-8 mx-auto max-w-[700px] text-center font-heading text-[clamp(36px,4vw,76px)] font-medium leading-[0.95] tracking-[-0.05em] text-[#0A0A0A] max-md:text-[36px]"
        >
          {["Selected Work That", "Delivers Results"].map((line, index) => (
            <span key={line} className="block overflow-hidden py-[0.03em]">
              <motion.span
                className="block"
                initial={reducedMotion ? false : { y: "110%" }}
                animate={
                  reducedMotion || headingInView ? { y: "0%" } : { y: "110%" }
                }
                transition={{
                  duration: reducedMotion ? 0 : 0.8,
                  delay: reducedMotion ? 0 : index * 0.12,
                  ease: [0.22, 1, 0.36, 1]
                }}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </h2>

        <div ref={stackRef} className="relative mt-[160px]">
          {caseStudies.map((project, index) => (
            <WorkCard
              key={project.slug}
              project={project}
              index={index}
              compact={compact}
              tablet={tablet}
              landscape={landscape}
              reducedMotion={reducedMotion}
              stickyTop={
                compact
                  ? 86 + index * (tablet ? 26 : 22)
                  : Math.max(96, Math.min(184, viewportHeight * 0.17)) +
                    index * Math.min(80, viewportHeight * 0.074)
              }
              wrapperRef={wrapperRefs[index]}
              nextWrapperRef={wrapperRefs[index + 1] ?? wrapperRefs[index]}
              afterNextWrapperRef={
                wrapperRefs[index + 2] ?? wrapperRefs[index]
              }
            />
          ))}
        </div>
      </section>
      <style jsx global>{`
        @media (max-width: 1023px) {
          #work {
            padding-bottom: calc(
              80px + clamp(56px, 9vh, 90px) +
                env(safe-area-inset-bottom, 0px)
            );
          }

          #work .work-card-mobile {
            width: 100%;
            max-height: 70svh;
            aspect-ratio: 4 / 5;
            overflow: clip;
            border-radius: 20px;
            border: 0;
            background: #E6E6E6;
            box-shadow: 0 18px 40px rgba(0, 0, 0, 0.14);
            box-sizing: border-box;
            opacity: 1;
          }

          #work .work-card-mobile:focus-within {
            outline: 2px solid #0A0A0A;
            outline-offset: 2px;
          }

          #work .work-card-link {
            overflow: clip;
          }

          #work .work-card-link:focus-visible {
            outline: 2px solid #0A0A0A;
            outline-offset: 2px;
          }

          #work .work-card-press {
            position: absolute;
            inset: 0;
            transition: transform 0.2s ease;
          }

          #work .work-card-link:active .work-card-press {
            transform: scale(0.985);
          }

          #work .work-card-link img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            object-position: center;
          }

          #work .work-card-tone-overlay,
          #work .work-card-bottom-scrim {
            display: none;
          }

          #work .work-card-label {
            top: 14px;
            left: 14px;
            max-width: calc(100% - 28px);
            border-radius: 16px;
            padding: 12px 16px;
            background: rgba(255, 255, 255, 0.94);
          }

          #work .work-card-title {
            color: #0A0A0A !important;
            font-size: clamp(22px, 6.8vw, 28px);
            font-weight: 500;
            letter-spacing: -0.03em;
            line-height: 1.1;
          }

          #work .work-card-category {
            max-width: 100%;
            margin-top: 4px;
            overflow: hidden;
            color: rgba(10, 10, 10, 0.65) !important;
            font-size: 14px;
            font-weight: 400;
            opacity: 1;
            text-overflow: ellipsis;
            white-space: nowrap;
          }

          #work .work-card-result {
            bottom: 14px;
            left: 14px;
            display: -webkit-box;
            max-width: calc(100% - 14px - 14px - 44px - 10px);
            overflow: hidden;
            border-radius: 18px;
            padding: 10px 14px;
            background: #FFFFFF;
            box-shadow: 0 6px 18px rgba(0, 0, 0, 0.1);
            color: #0A0A0A;
            font-size: 14px;
            font-weight: 500;
            line-height: 1.25;
            -webkit-box-orient: vertical;
            -webkit-line-clamp: 2;
          }

          #work .work-card-arrow {
            position: absolute;
            right: 14px;
            bottom: 14px;
            z-index: 10;
            display: grid;
            width: 44px;
            height: 44px;
            place-items: center;
            border-radius: 50%;
            background: #0A0A0A;
            color: #FFFFFF;
            pointer-events: none;
          }

          #work .work-card-arrow svg {
            width: 18px;
            height: 18px;
          }

          @media (max-width: 767px) {
            #work {
              padding-right: 20px;
              padding-left: 20px;
            }
          }

          @media (max-width: 359px) {
            #work .work-card-label {
              padding: 10px 14px;
            }

            #work .work-card-title {
              font-size: 22px;
            }

            #work .work-card-category,
            #work .work-card-result {
              font-size: 13px;
            }
          }

          @media (max-height: 700px) {
            #work .work-card-mobile {
              max-height: 64svh;
            }
          }

          @media (max-height: 520px) and (orientation: landscape) {
            #work .work-card-mobile {
              position: relative !important;
              top: auto !important;
              max-height: none;
              aspect-ratio: 16 / 9;
            }
          }
        }

        @media (min-width: 768px) and (max-width: 1023px) {
          #work .work-card-mobile {
            width: min(100%, 640px);
            max-width: 640px;
            aspect-ratio: 5 / 4;
          }

          #work .work-card-title {
            font-size: 32px;
          }

          #work .work-card-category,
          #work .work-card-result {
            font-size: 16px;
          }
        }

        @media (max-width: 1023px) and (max-height: 520px) and (orientation: landscape) {
          #work .work-card-mobile {
            max-height: none;
            aspect-ratio: 16 / 9;
          }
        }

        @media (prefers-reduced-motion: reduce) and (max-width: 1023px) {
          #work .work-card-mobile {
            position: relative !important;
            top: auto !important;
          }
        }

        @supports (backdrop-filter: blur(14px)) {
          @media (max-width: 1023px) {
            #work .work-card-label {
              background: rgba(255, 255, 255, 0.82);
              -webkit-backdrop-filter: blur(14px);
              backdrop-filter: blur(14px);
            }
          }
        }

        @supports (-webkit-backdrop-filter: blur(14px)) {
          @media (max-width: 1023px) {
            #work .work-card-label {
              background: rgba(255, 255, 255, 0.82);
              -webkit-backdrop-filter: blur(14px);
              backdrop-filter: blur(14px);
            }
          }
        }
      `}</style>
    </>
  );
}
