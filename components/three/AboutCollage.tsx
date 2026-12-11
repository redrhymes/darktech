"use client";

import { animate, motion, useMotionValue, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useEffect } from "react";

import { aboutGallery, type AboutGallerySlot } from "@/lib/data";

function CollageCard({
  slot,
  index,
  reducedMotion
}: {
  slot: AboutGallerySlot;
  index: number;
  reducedMotion: boolean;
}) {
  const revealProgress = useMotionValue(reducedMotion ? 1 : 0);

  useEffect(() => {
    if (reducedMotion) revealProgress.set(1);
  }, [reducedMotion, revealProgress]);

  const top =
    slot.row === 0
      ? "0px"
      : slot.row === 1
        ? "calc(clamp(140px, 10.4167vw, 200px) + 15px)"
        : "calc(clamp(140px, 10.4167vw, 200px) + clamp(140px, 10.4167vw, 200px) + 30px)";

  return (
    <motion.div
      initial={reducedMotion ? false : { y: 8 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: reducedMotion ? 0 : 0.5,
        delay: reducedMotion ? 0 : index * 0.05,
        ease: "easeOut"
      }}
      onViewportEnter={() => {
        animate(revealProgress, 1, {
          duration: reducedMotion ? 0 : 0.5,
          delay: reducedMotion ? 0 : index * 0.05,
          ease: "easeOut"
        });
      }}
      style={{
        left: `calc(${slot.leftVw}vw - var(--about-gutter))`,
        top,
        background: slot.gradient
      }}
      className={`about-collage-card${index >= 5 ? " about-collage-card-desktop-only" : ""}`}
    >
      <motion.div className="absolute inset-0" style={{ opacity: revealProgress }}>
        <Image
          src={slot.imageAvailable ? slot.image : slot.fallbackImage}
          alt={slot.alt}
          loading="lazy"
          fill
          sizes="(max-width: 1023px) 50vw, 200px"
          className="about-collage-image"
        />
      </motion.div>
      <span className="sr-only">{slot.description}</span>
    </motion.div>
  );
}

export function AboutCollage() {
  const reducedMotion = useReducedMotion() ?? false;

  return (
    <div
      className="about-collage-stage"
      aria-label="Darktech creative and campaign imagery"
    >
      <div className="about-collage-grid">
        {aboutGallery.map((slot, index) => (
          <CollageCard
            key={slot.id}
            slot={slot}
            index={index}
            reducedMotion={reducedMotion}
          />
        ))}
      </div>
    </div>
  );
}
