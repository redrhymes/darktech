"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue
} from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";

import { SectionHeading } from "@/components/ui/SectionHeading";
import { services, servicesContent } from "@/lib/data";

const serviceImages = [
  "/images/services/service-1.png",
  "/images/services/service-2.png",
  "/images/services/service-3.png",
  "/images/services/service-4.png",
  "/images/services/service-5.png",
  "/images/services/service-6.png"
];

function ServiceCard({
  index,
  progress,
  reducedMotion
}: {
  index: number;
  progress: MotionValue<number>;
  reducedMotion: boolean;
}) {
  const service = services[index];
  const fadeStart = (index + 1) / services.length;
  const fadeEnd = Math.min((index + 2) / services.length, 1);
  const scale = useTransform(
    progress,
    index === services.length - 1 ? [0, 1] : [fadeStart, fadeEnd],
    reducedMotion || index === services.length - 1 ? [1, 1] : [1, 0.94]
  );
  const opacity = useTransform(
    progress,
    index === services.length - 1 ? [0, 1] : [fadeStart, fadeEnd],
    reducedMotion || index === services.length - 1 ? [1, 1] : [1, 0.56]
  );

  return (
    <li
      className="sticky min-h-[76vh]"
      style={{
        top: `calc(5.5rem + ${index * 7.375}rem)`,
        zIndex: index + 1
      }}
    >
      <motion.article style={{ scale, opacity }}>
        <Link
          id={service.id}
          href={service.href}
          aria-labelledby={`service-title-${service.id}`}
          className="group relative grid min-h-[27rem] grid-cols-[minmax(0,1fr)_minmax(6rem,0.72fr)] gap-5 overflow-hidden rounded-3xl border border-[rgba(0,0,0,0.12)] bg-white p-6 shadow-[0_18px_55px_rgba(0,0,0,0.07)] transition-[border-color,box-shadow,transform] duration-500 hover:-translate-y-1 hover:border-black/25 hover:shadow-[0_26px_70px_rgba(0,0,0,0.11)] focus-visible:border-black sm:min-h-[25rem] sm:grid-cols-[minmax(0,1fr)_minmax(12rem,0.72fr)] sm:gap-8 sm:p-9 lg:min-h-[28rem] lg:grid-cols-[minmax(0,1fr)_minmax(17rem,0.8fr)] lg:gap-10 lg:p-12"
        >
          <div className="relative z-10 flex min-w-0 flex-col">
            <div className="flex items-start justify-between gap-5">
              <span className="!text-[#666666] inline-flex items-center gap-2.5 pt-1 text-[0.68rem] font-semibold uppercase tracking-[0.2em]">
                <span aria-hidden="true" className="h-px w-5 bg-black/40" />
                Includes
              </span>
              <span className="!text-[#000000]/45 font-heading text-3xl font-medium tabular-nums tracking-[-0.06em] sm:text-4xl lg:text-5xl">
                {String(index + 1).padStart(2, "0")}
              </span>
            </div>

            <h3
              id={`service-title-${service.id}`}
              className="!text-[#000000] mt-6 font-heading text-3xl font-medium leading-[1.02] tracking-[-0.05em] sm:mt-8 sm:text-4xl lg:text-5xl"
            >
              {service.title}
            </h3>

            <ul className="!text-[#000000]/75 mt-5 grid text-sm leading-5 sm:mt-7 sm:text-base">
              {service.includes.map((item) => (
                <li
                  key={item}
                  className="!text-[#000000]/75 flex items-start gap-3 border-b border-black/[0.08] py-2.5 last:border-b-0"
                >
                  <span
                    aria-hidden="true"
                    className="mt-[0.55rem] size-1.5 shrink-0 rounded-full bg-black/70"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div
            className="pointer-events-none relative z-10 grid place-items-center"
            aria-hidden="true"
          >
            <div className="w-full max-w-[19rem] rounded-2xl border border-black/[0.06] bg-[#f5f5f5] p-2.5 sm:p-3">
              <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-black/[0.06] bg-[#e8e8e8] shadow-[0_10px_28px_rgba(0,0,0,0.08)]">
                <Image
                  src={serviceImages[index]}
                  alt=""
                  fill
                  loading="lazy"
                  sizes="(min-width: 1024px) 24vw, 38vw"
                  className="object-cover grayscale transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                />
              </div>
            </div>
          </div>
        </Link>
      </motion.article>
    </li>
  );
}

export function Services() {
  const reducedMotion = useReducedMotion();
  const stackRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({
    target: stackRef,
    offset: ["start start", "end end"]
  });

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="section-dark section-spacing relative scroll-mt-20 overflow-clip"
    >
      <div
        aria-hidden="true"
        className="absolute left-[-14rem] top-1/3 size-[32rem] rounded-full bg-accent/[0.16] blur-[150px]"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-[-10rem] right-[-10rem] size-[30rem] rounded-full bg-secondary/[0.16] blur-[150px]"
      />

      <div className="site-container relative">
        <SectionHeading
          id="services-heading"
          eyebrow={servicesContent.eyebrow}
          title={servicesContent.title}
          description={servicesContent.description}
        />

        <ol
          ref={stackRef}
          aria-label="Darktech services"
          className="mt-12 pb-[120px] lg:mt-16"
        >
          {services.map((service, index) => (
            <ServiceCard
              key={service.id}
              index={index}
              progress={scrollYProgress}
              reducedMotion={Boolean(reducedMotion)}
            />
          ))}
        </ol>
      </div>
    </section>
  );
}
