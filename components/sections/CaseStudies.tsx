"use client";

import {
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform
} from "framer-motion";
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
  reducedMotion,
  stickyTop,
  wrapperRef,
  nextWrapperRef,
  afterNextWrapperRef
}: {
  project: CaseStudy;
  index: number;
  compact: boolean;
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
    offset: ["start end", `start ${stickyTop + (compact ? 48 : 80)}px`],
    layoutEffect: false
  });
  const { scrollYProgress: afterNextProgress } = useScroll({
    target: afterNextWrapperRef,
    offset: ["start end", `start ${stickyTop + (compact ? 96 : 160)}px`],
    layoutEffect: false
  });
  const targetScale = useTransform(
    [cardProgress, nextProgress, afterNextProgress],
    ([current, next, afterNext]: number[]) => {
      if (reducedMotion) return 1;
      if (compact) {
        return (
          1 -
          (index < caseStudies.length - 1 ? 0.06 * next : 0) -
          (index < caseStudies.length - 2 ? 0.06 * afterNext : 0)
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
  const scale = reducedMotion ? 1 : springScale;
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
        className={`relative mx-auto w-[64vw] aspect-[16/9] max-h-[86vh] overflow-hidden rounded-[24px] bg-[#E6E6E6] shadow-[0_30px_80px_rgba(0,0,0,0.18)] focus-within:outline focus-within:outline-2 focus-within:outline-[#0A0A0A] focus-within:outline-offset-4 max-lg:w-[74vw] max-lg:aspect-[4/3] ${
          reducedMotion ? "" : "sticky"
        }`}
        style={{
          top: reducedMotion ? undefined : stickyTop,
          zIndex: index + 1,
          scale,
          transformOrigin: "top center",
          isolation: "isolate",
          willChange: reducedMotion ? "auto" : "transform",
          backfaceVisibility: "hidden"
        }}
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
          data-cursor="view"
          className="group/work absolute inset-0 block overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0A0A0A] focus-visible:outline-offset-[-4px]"
        >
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
            className={`pointer-events-none absolute inset-0 z-[1] ${
              project.tone === "dark" ? "bg-black/[0.08]" : "bg-transparent"
            }`}
          />
          <div className="absolute left-[clamp(28px,2.92vw,56px)] top-[clamp(28px,2.92vw,56px)] z-10">
            <h3
              className={`font-heading text-[clamp(28px,2.083vw,40px)] font-medium leading-none tracking-[-0.04em] max-md:text-[28px] ${
                project.tone === "dark" ? "text-white" : "text-[#0A0A0A]"
              }`}
            >
              {project.title}
            </h3>
            <p
              className={`mt-[10px] text-[18px] font-normal opacity-80 max-lg:text-base ${
                project.tone === "dark" ? "text-white" : "text-[#0A0A0A]"
              }`}
            >
              {project.category}
            </p>
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-[120px] bg-gradient-to-t from-[#F0F0F0] via-[#F0F0F0]/55 to-transparent"
          />
          <span className="absolute bottom-[clamp(28px,2.92vw,56px)] left-[clamp(28px,2.92vw,56px)] z-10 inline-flex max-w-[calc(100%_-_56px)] rounded-full bg-white px-[18px] py-[10px] text-[16px] font-medium leading-tight text-[#0A0A0A] max-md:text-[14px]">
            {project.result}
          </span>
          <span className="sr-only">{project.imageDescription}</span>
        </Link>
      </motion.article>
      <div
        aria-hidden="true"
        className={reducedMotion ? "h-8" : "h-[45vh]"}
        style={
          index === caseStudies.length - 1 && !reducedMotion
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
    const update = () => {
      setCompact(media.matches);
      setViewportHeight(window.innerHeight);
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return (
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
            reducedMotion={reducedMotion}
            stickyTop={
              compact
                ? 96 + index * 48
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
  );
}
