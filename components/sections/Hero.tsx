"use client";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform
} from "framer-motion";
import { Instagram, Linkedin, Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent
} from "react";

import { siteConfig } from "@/lib/data";

const AuroraBg = dynamic(() => import("@/components/three/AuroraBg"), {
  ssr: false,
  loading: () => null
});

const navigationLinks = [
  { label: "Home", href: "#hero" },
  { label: "About", href: "/#about" },
  { label: "Service", href: "/#services" },
  { label: "Project", href: "/#work" }
];

const socialLinks = [
  { label: "X", href: "https://x.com" },
  { label: "Instagram", href: "https://instagram.com" },
  { label: "LinkedIn", href: "https://linkedin.com" }
];

const tagline =
  "We craft cutting-edge digital experiences that not only inspire growth but also propel our clients toward unprecedented success.";

function SocialLink({ label, href }: { label: string; href: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={`Visit Darktech on ${label}`}
      className="grid size-12 place-items-center rounded-full border border-[#0A0A0A]/40 bg-transparent text-[#0A0A0A]/80 transition-colors duration-300 hover:border-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black"
    >
      {label === "X" ? (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="size-5 fill-current"
        >
          <path d="M18.9 2H22l-6.78 7.75L23.2 22h-6.25l-4.9-7.4L5.58 22H2.45l7.25-8.28L1.8 2h6.4l4.43 6.78L18.9 2Zm-1.1 18h1.73L7.28 3.88H5.42L17.8 20Z" />
        </svg>
      ) : label === "Instagram" ? (
        <Instagram aria-hidden="true" className="size-5" strokeWidth={1.6} />
      ) : (
        <Linkedin aria-hidden="true" className="size-5" strokeWidth={1.6} />
      )}
    </a>
  );
}

export function Hero() {
  const reducedMotion = useReducedMotion() ?? false;
  const coverProgress = useMotionValue(0);
  const contentScale = useTransform(
    coverProgress,
    [0, 1],
    reducedMotion ? [1, 1] : [1, 0.92]
  );
  const contentY = useTransform(
    coverProgress,
    [0, 1],
    reducedMotion ? ["0%", "0%"] : ["0%", "-6%"]
  );
  const contentOpacity = useTransform(
    coverProgress,
    [0, 1],
    [1, 0]
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [isCompact, setIsCompact] = useState(false);
  const [desktopNavOpen, setDesktopNavOpen] = useState(false);
  const [coverComplete, setCoverComplete] = useState(false);
  const [sheetVisible, setSheetVisible] = useState(false);
  const [heroInView, setHeroInView] = useState(true);
  const [documentVisible, setDocumentVisible] = useState(true);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const coverCompleteRef = useRef(false);
  const heroCovered = coverComplete && sheetVisible;
  const pauseHeroMedia =
    reducedMotion || heroCovered || !heroInView || !documentVisible;

  const handleButtonPointerMove = (
    event: ReactPointerEvent<HTMLAnchorElement>
  ) => {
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

  useEffect(() => {
    const about = document.getElementById("about");
    const hero = document.getElementById("hero");
    if (!about || !hero) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.target === about) setSheetVisible(entry.isIntersecting);
          if (entry.target === hero) setHeroInView(entry.isIntersecting);
        });
      },
      { threshold: 0.01 }
    );
    observer.observe(about);
    observer.observe(hero);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const updateDocumentVisibility = () =>
      setDocumentVisible(document.visibilityState === "visible");
    updateDocumentVisibility();
    document.addEventListener("visibilitychange", updateDocumentVisibility);
    return () =>
      document.removeEventListener(
        "visibilitychange",
        updateDocumentVisibility
      );
  }, []);

  useEffect(() => {
    const handleCoverProgress = (event: Event) => {
      const progress = (event as CustomEvent<{ progress?: number }>).detail
        ?.progress;
      if (typeof progress !== "number" || !Number.isFinite(progress)) return;
      const next = Math.max(0, Math.min(1, progress));
      const complete = next > 0.95;
      if (coverCompleteRef.current !== complete) {
        coverCompleteRef.current = complete;
        setCoverComplete(complete);
      }
      coverProgress.set(next);
    };

    window.addEventListener("darktech:about-cover", handleCoverProgress);
    return () =>
      window.removeEventListener("darktech:about-cover", handleCoverProgress);
  }, [coverProgress]);

  useEffect(() => {
    const media = window.matchMedia("(max-width: 1023px)");
    const updateViewport = () => {
      setIsCompact(media.matches);
      if (!media.matches) setMenuOpen(false);
    };

    updateViewport();
    media.addEventListener("change", updateViewport);
    return () => media.removeEventListener("change", updateViewport);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (pauseHeroMedia) {
      video.pause();
    } else {
      void video.play().catch(() => {
        // The poster remains visible when autoplay is unavailable.
      });
    }
  }, [pauseHeroMedia]);

  useEffect(() => {
    if (!menuOpen || !isCompact) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.dispatchEvent(
      new CustomEvent("darktech:scroll-lock", { detail: { locked: true } })
    );

    const focusTarget = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMenuOpen(false);
        menuButtonRef.current?.focus();
        return;
      }

      if (event.key !== "Tab" || !menuRef.current) return;

      const focusable = Array.from(
        menuRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(focusTarget);
      document.body.style.overflow = previousOverflow;
      window.dispatchEvent(
        new CustomEvent("darktech:scroll-lock", { detail: { locked: false } })
      );
      window.removeEventListener("keydown", handleKeyDown);
      menuButtonRef.current?.focus();
    };
  }, [isCompact, menuOpen]);

  const toggleMenu = () => setMenuOpen((open) => !open);

  return (
    <section
      id="hero"
      aria-labelledby="hero-heading"
      className="sticky top-0 z-10 isolate h-[100svh] min-h-[100svh] overflow-hidden bg-white font-body text-[#0A0A0A]"
    >
      <motion.div
        className="absolute inset-0 origin-center"
        style={{
          scale: contentScale,
          y: contentY,
          opacity: contentOpacity
        }}
      >
      <video
        ref={videoRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover grayscale"
        autoPlay={!pauseHeroMedia}
        muted
        loop
        playsInline
        poster="/bg.png"
        preload="metadata"
      >
        <source src="/bg.mp4" type="video/mp4" />
      </video>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-white/[0.55]"
      />
      <div className="pointer-events-none absolute inset-0 z-[2] opacity-80 mix-blend-screen">
        <AuroraBg paused={heroCovered} />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[3]"
        style={{
          background:
            "linear-gradient(180deg, rgba(255,255,255,0) 28%, rgba(255,255,255,0.36) 62%, rgba(255,255,255,0.85) 100%)"
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[4] opacity-[0.06] mix-blend-soft-light"
        style={{ backgroundImage: "url('/noise.svg')" }}
      />
      <h1 id="hero-heading" className="sr-only">
        Darktech — Dark-Tech Digital Studio
      </h1>

      <header className="darktech-hero-header absolute inset-x-0 top-5 z-[60] flex h-[60px] items-center justify-between px-[clamp(20px,5.208vw,100px)] max-md:px-5">
        <div className="relative hidden h-[60px] items-start gap-4 lg:flex">
          <button
            type="button"
            aria-expanded={desktopNavOpen}
            aria-controls="desktop-navigation"
            aria-label={desktopNavOpen ? "Close navigation" : "Open navigation"}
            onClick={() => setDesktopNavOpen((open) => !open)}
            className="relative z-[62] flex h-[60px] w-[147px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap text-left text-xl font-medium text-[#0A0A0A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black"
          >
            <span className="text-black/60">
              {desktopNavOpen ? "[-]" : "[+]"}
            </span>
            Navigation
          </button>

          <AnimatePresence initial={false}>
            {desktopNavOpen ? (
              <motion.nav
                id="desktop-navigation"
                aria-label="Primary navigation"
                initial={reducedMotion ? false : { height: 0, opacity: 0 }}
                animate={{ height: 210, opacity: 1 }}
                exit={reducedMotion ? undefined : { height: 0, opacity: 0 }}
                transition={{ duration: reducedMotion ? 0 : 0.24 }}
                className="absolute left-[163px] top-0 z-[61] w-[160px] overflow-hidden"
              >
                <ol>
                  {navigationLinks.map((item, index) => (
                    <li
                      key={item.label}
                      className={index === 0 ? "h-[60px]" : "h-[50px]"}
                    >
                      <Link
                        href={item.href}
                        className="flex h-full items-center gap-2 whitespace-nowrap text-xl font-medium text-[#0A0A0A] transition-colors hover:text-[#0A0A0A]/65 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                      >
                        <span className="text-black/60">[{index + 1}]</span>
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ol>
              </motion.nav>
            ) : null}
          </AnimatePresence>
        </div>

        <Link
          href="/"
          aria-label="Darktech home"
          className="inline-flex h-[60px] items-center gap-3 text-[#0A0A0A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black lg:absolute lg:left-1/2 lg:top-0 lg:-translate-x-1/2"
        >
          <span
            aria-hidden="true"
            className="grid size-9 place-items-center rounded-full bg-[#0A0A0A] font-heading text-base font-semibold text-white"
          >
            D
          </span>
          <span className="font-body text-2xl font-medium tracking-tight sm:text-3xl">
            Darktech
          </span>
        </Link>

        <div className="ml-auto flex items-center gap-3 lg:ml-0">
          <Link
            href="/contact"
            onPointerMove={handleButtonPointerMove}
            className="group relative inline-flex h-11 items-center justify-center overflow-hidden whitespace-nowrap rounded-full border border-[#0A0A0A] bg-[#0A0A0A] px-4 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-[#0A0A0A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black lg:h-[60px] lg:w-[208px] lg:px-0 lg:text-[20px]"
          >
            <span
              aria-hidden="true"
              className="absolute inset-0 bg-white clip-path-circle-fill"
            />
            <span className="relative z-10">Start a Project</span>
          </Link>
          <button
            ref={menuButtonRef}
            type="button"
            aria-expanded={menuOpen}
            aria-controls="hero-navigation"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            onClick={toggleMenu}
            className="grid size-11 place-items-center rounded-full border border-[#0A0A0A]/40 text-[#0A0A0A] lg:hidden"
          >
            {menuOpen ? (
              <X aria-hidden="true" className="size-5" />
            ) : (
              <Menu aria-hidden="true" className="size-5" />
            )}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && isCompact && (
          <motion.div
            ref={menuRef}
            id="hero-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="Main navigation"
            data-lenis-prevent
            initial={reducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.24 }}
            className="fixed inset-0 z-[70] flex min-h-[100svh] flex-col bg-white px-5 pb-8 pt-5"
          >
            <div className="flex items-center justify-between">
              <Link
                href="/"
                aria-label="Darktech home"
                onClick={() => setMenuOpen(false)}
                className="inline-flex items-center gap-3 text-[#0A0A0A]"
              >
                <span className="grid size-9 place-items-center rounded-full bg-[#0A0A0A] font-heading text-base font-semibold text-white">
                  D
                </span>
                <span className="text-2xl font-medium">Darktech</span>
              </Link>
              <button
                ref={closeButtonRef}
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMenuOpen(false)}
                className="grid size-11 place-items-center rounded-full border border-black/40 text-black"
              >
                <X aria-hidden="true" className="size-5" />
              </button>
            </div>

            <nav
              aria-label="Primary navigation"
              className="flex flex-1 flex-col justify-center"
            >
              <ol>
                {navigationLinks.map((item, index) => (
                  <motion.li
                    key={item.label}
                    initial={
                      reducedMotion ? false : { opacity: 0, y: 18 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.28,
                      delay: reducedMotion ? 0 : index * 0.06
                    }}
                  >
                    <Link
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-5 border-b border-black/15 py-5 font-heading text-[clamp(2rem,10vw,3.8rem)] font-medium leading-none tracking-[-0.06em] text-[#0A0A0A]/85"
                    >
                      <span className="font-body text-sm tracking-[0.12em] text-black/60">
                        [{index + 1}]
                      </span>
                      {item.label}
                    </Link>
                  </motion.li>
                ))}
              </ol>
              <Link
                href="/contact"
                onClick={() => setMenuOpen(false)}
                onPointerMove={handleButtonPointerMove}
                className="group relative mt-8 inline-flex min-h-12 items-center justify-center overflow-hidden rounded-full bg-[#0A0A0A] px-6 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-[#0A0A0A]"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-white clip-path-circle-fill"
                />
                <span className="relative z-10">Start a Project</span>
              </Link>
            </nav>

            <div className="flex items-center gap-5">
              {socialLinks.map((social) => (
                <SocialLink key={social.label} {...social} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <aside
        aria-label="Social media"
        className="hero-social-rail absolute right-[clamp(20px,5.208vw,100px)] top-[clamp(48px,12vh,130px)] z-20 hidden flex-col gap-3 lg:flex"
      >
        {socialLinks.map((social) => (
          <SocialLink key={social.label} {...social} />
        ))}
      </aside>

      <motion.div
        className="hero-image group absolute right-[clamp(20px,5.208vw,100px)] bottom-[clamp(120px,7.3vw,160px)] z-10 h-[190px] w-[240px] overflow-hidden rounded-xl border border-black/10 bg-[#F5F5F5] shadow-[0_18px_60px_rgba(0,0,0,0.12)] max-md:right-5 max-md:bottom-[clamp(230px,28vh,310px)] max-md:h-[95px] max-md:w-[120px]"
        initial={reducedMotion ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: reducedMotion ? 0 : 0.7,
          delay: reducedMotion ? 0 : 0.5
        }}
      >
        <Image
          src={siteConfig.heroImage}
          alt={siteConfig.heroImageAlt}
          fill
          sizes="(max-width: 767px) 120px, 240px"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          priority
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-white/25 to-transparent"
        />
      </motion.div>

      <motion.p
        initial={reducedMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: reducedMotion ? 0 : 0.65,
          delay: reducedMotion ? 0 : 1.1
        }}
        className="hero-tagline absolute bottom-[calc(clamp(100px,12.5vw,240px)_+_128px)] left-5 right-5 z-10 max-w-none text-[18px] leading-[1.15] tracking-[-0.02em] text-[#0A0A0A] max-md:bottom-[calc(17vw_+_64px)] md:left-[clamp(20px,5.208vw,100px)] md:right-[clamp(20px,5.208vw,100px)] md:max-w-[52vw] md:text-[clamp(18px,1.354vw,26px)] lg:max-w-[600px]"
      >
        {tagline}
      </motion.p>

      <h2
        aria-label="Darktech"
        className="absolute bottom-[58px] left-[clamp(20px,5.208vw,100px)] z-10 max-w-[72vw] overflow-hidden whitespace-nowrap font-body text-[clamp(100px,12.5vw,240px)] font-extrabold leading-none tracking-[-0.03em] text-[#0A0A0A] max-md:bottom-6 max-md:left-5 max-md:right-5 max-md:w-auto max-md:max-w-none max-md:text-[16vw]"
      >
        {"DARKTECH".split("").map((letter, index) => (
          <span
            key={`${letter}-${index}`}
            aria-hidden="true"
            className="inline-block overflow-hidden align-bottom"
          >
            <motion.span
              className="inline-block"
              initial={reducedMotion ? false : { y: "100%" }}
              animate={{ y: "0%" }}
              transition={{
                duration: reducedMotion ? 0 : 0.78,
                delay: reducedMotion ? 0 : 0.12 + index * 0.04,
                ease: [0.22, 1, 0.36, 1]
              }}
            >
              {letter}
            </motion.span>
          </span>
        ))}
      </h2>
      <style jsx global>{`
        @media (min-width: 1024px) and (max-height: 600px) {
          #hero .hero-social-rail {
            top: 20px;
            gap: 8px;
          }

          #hero .hero-social-rail a {
            width: 40px;
            height: 40px;
          }
        }

        @media (min-width: 1024px) and (max-height: 500px) {
          #hero .hero-social-rail {
            display: none;
          }
        }

        @media (min-width: 768px) and (max-width: 1023px) {
          #hero .hero-image {
            bottom: clamp(280px, 35vh, 360px);
          }
        }

        body:has(#hero) header:not(.darktech-hero-header) {
          display: none !important;
        }
      `}</style>
      </motion.div>
    </section>
  );
}
