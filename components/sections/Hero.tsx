"use client";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform
} from "framer-motion";
import { Instagram, Linkedin } from "lucide-react";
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
  const [desktopNavOpen, setDesktopNavOpen] = useState(false);
  const [coverComplete, setCoverComplete] = useState(false);
  const [sheetVisible, setSheetVisible] = useState(false);
  const [heroInView, setHeroInView] = useState(true);
  const [documentVisible, setDocumentVisible] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const wordmarkRef = useRef<HTMLHeadingElement>(null);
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
    const wordmark = wordmarkRef.current;
    if (!wordmark) return;

    const mobileLayout = window.matchMedia("(max-width: 1023px)");
    let active = true;
    const fitWordmark = () => {
      if (!active) return;
      if (!mobileLayout.matches) {
        wordmark.style.removeProperty("font-size");
        return;
      }

      const context = document.createElement("canvas").getContext("2d");
      if (!context) return;
      const style = window.getComputedStyle(wordmark);
      context.font = `800 100px ${style.fontFamily}`;
      const currentFontSize = Number.parseFloat(style.fontSize) || 100;
      const letterSpacing =
        ((Number.parseFloat(style.letterSpacing) || 0) * 100) / currentFontSize;
      const measuredWidth =
        context.measureText("DARKTECH").width + letterSpacing * 7;
      if (measuredWidth <= 0) return;

      wordmark.style.fontSize = `${(wordmark.clientWidth * 100) / measuredWidth}px`;
    };

    const onFontsReady = () => {
      if (active) fitWordmark();
    };

    fitWordmark();
    void document.fonts.ready.then(onFontsReady);
    window.addEventListener("resize", fitWordmark);
    mobileLayout.addEventListener("change", fitWordmark);

    return () => {
      active = false;
      window.removeEventListener("resize", fitWordmark);
      mobileLayout.removeEventListener("change", fitWordmark);
      wordmark.style.removeProperty("font-size");
    };
  }, []);

  return (
    <section
      id="hero"
      aria-labelledby="hero-heading"
      className="sticky top-0 z-10 isolate h-[100svh] min-h-[100svh] overflow-hidden bg-white font-body text-[#0A0A0A] max-lg:h-auto max-lg:min-h-[max(100svh,640px)] max-lg:overflow-clip"
    >
      <motion.div
        className="hero-content absolute inset-0 origin-center max-lg:relative max-lg:inset-auto max-lg:flex max-lg:min-h-[max(100svh,640px)] max-lg:flex-col max-lg:px-8 max-lg:pt-[calc(20px_+_env(safe-area-inset-top,_0px))] max-lg:pb-[calc(20px_+_clamp(56px,_9vh,_90px)_+_env(safe-area-inset-bottom,_0px))] max-md:px-5"
        style={{
          scale: contentScale,
          y: contentY,
          opacity: contentOpacity
        }}
      >
      <video
        ref={videoRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover grayscale max-lg:object-[45%_50%]"
        autoPlay={!pauseHeroMedia}
        muted
        loop
        playsInline
        preload="auto"
      >
        <source src="/bg.mp4" type="video/mp4" />
      </video>

      <div
        aria-hidden="true"
        className="hero-static-overlay pointer-events-none absolute inset-0 z-[1] bg-white/[0.55]"
      />
      <div className="hero-aurora-layer pointer-events-none absolute inset-0 z-[2] opacity-80 mix-blend-screen max-lg:hidden">
        <AuroraBg paused={heroCovered} />
      </div>
      <div
        aria-hidden="true"
        className="hero-gradient-overlay pointer-events-none absolute inset-0 z-[3] max-lg:hidden"
        style={{
          background:
            "linear-gradient(180deg, rgba(255,255,255,0) 28%, rgba(255,255,255,0.36) 62%, rgba(255,255,255,0.85) 100%)"
        }}
      />
      <div
        aria-hidden="true"
        className="hero-noise-layer pointer-events-none absolute inset-0 z-[4] opacity-[0.06] mix-blend-soft-light max-lg:hidden"
        style={{ backgroundImage: "url('/noise.svg')" }}
      />
      <h1 id="hero-heading" className="sr-only">
        Darktech — Dark-Tech Digital Studio
      </h1>

      <header className="darktech-hero-header absolute inset-x-0 top-5 z-[60] flex h-[60px] items-center justify-between px-[clamp(20px,5.208vw,100px)] max-lg:hidden">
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
          className="inline-flex h-[60px] items-center gap-3 text-[#0A0A0A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black max-lg:h-full max-lg:gap-[10px] lg:absolute lg:left-1/2 lg:top-0 lg:-translate-x-1/2"
        >
          <span
            aria-hidden="true"
            className="grid size-9 place-items-center rounded-full bg-[#0A0A0A] font-heading text-base font-semibold text-white max-lg:size-10 max-lg:font-bold max-lg:text-white"
          >
            D
          </span>
          <span className="font-body text-2xl font-medium tracking-tight sm:text-3xl max-lg:text-[22px] max-lg:font-semibold max-lg:text-[#0A0A0A]">
            Darktech
          </span>
        </Link>

        <div className="ml-auto flex items-center gap-3 max-lg:gap-[10px] lg:ml-0">
          <Link
            href="/contact"
            onPointerMove={handleButtonPointerMove}
            className="group relative inline-flex h-11 items-center justify-center overflow-hidden whitespace-nowrap rounded-full border border-[#0A0A0A] bg-[#0A0A0A] px-4 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-[#0A0A0A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black max-lg:hidden max-lg:px-[18px] max-lg:text-[#FFFFFF] lg:h-[60px] lg:w-[208px] lg:px-0 lg:text-[20px]"
          >
            <span
              aria-hidden="true"
              className="absolute inset-0 bg-white clip-path-circle-fill"
            />
            <span className="relative z-10">Start a Project</span>
          </Link>
        </div>
      </header>

      <aside
        aria-label="Social media"
        className="hero-social-rail absolute right-[clamp(20px,5.208vw,100px)] top-[clamp(48px,12vh,130px)] z-20 hidden flex-col gap-3 lg:flex"
      >
        {socialLinks.map((social) => (
          <SocialLink key={social.label} {...social} />
        ))}
      </aside>

      <motion.div
        className="hero-image group absolute right-[clamp(20px,5.208vw,100px)] bottom-[clamp(120px,7.3vw,160px)] z-10 h-[190px] w-[240px] overflow-hidden rounded-xl border border-black/10 bg-[#F5F5F5] shadow-[0_18px_60px_rgba(0,0,0,0.12)] max-lg:relative max-lg:inset-auto max-lg:z-[2] max-lg:ml-auto max-lg:mt-auto max-lg:mb-[22px] max-lg:h-auto max-lg:aspect-[4/5] max-lg:w-[clamp(150px,46vw,230px)] max-lg:shrink-0 max-lg:rounded-2xl max-lg:border-white/70 max-lg:shadow-[0_18px_40px_rgba(0,0,0,0.18)]"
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
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105 max-lg:object-[50%_25%]"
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
        className="hero-tagline absolute bottom-[calc(clamp(100px,12.5vw,240px)_+_128px)] left-5 right-5 z-10 max-w-none text-[18px] leading-[1.15] tracking-[-0.02em] text-[#0A0A0A] max-lg:static max-lg:z-[2] max-lg:mt-0 max-lg:w-full max-lg:max-w-full max-lg:self-stretch max-lg:text-[clamp(17px,4.9vw,22px)] max-lg:leading-[1.2] max-lg:font-medium max-lg:tracking-[-0.02em] max-lg:text-[#0A0A0A] md:left-[clamp(20px,5.208vw,100px)] md:right-[clamp(20px,5.208vw,100px)] md:max-w-[52vw] md:text-[clamp(18px,1.354vw,26px)] lg:max-w-[600px]"
      >
        {tagline}
      </motion.p>

      <h2
        ref={wordmarkRef}
        aria-label="Darktech"
        className="hero-wordmark absolute bottom-[58px] left-[clamp(20px,5.208vw,100px)] z-10 max-w-[72vw] overflow-hidden whitespace-nowrap font-body text-[clamp(100px,12.5vw,240px)] font-extrabold leading-none tracking-[-0.03em] text-[#0A0A0A] max-lg:static max-lg:z-[2] max-lg:mt-0 max-lg:w-full max-lg:max-w-none max-lg:overflow-visible max-lg:text-[calc((100vw_-_64px)_/_5.52)] max-lg:leading-[0.76] max-lg:tracking-[-0.03em] max-lg:text-[#0A0A0A] max-md:text-[calc((100vw_-_40px)_/_5.52)]"
      >
        {"DARKTECH".split("").map((letter, index) => (
          <span
            key={`${letter}-${index}`}
            aria-hidden="true"
            className="inline-block overflow-hidden align-bottom max-lg:overflow-visible"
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

        @media (max-width: 1023px) {
          #hero .hero-static-overlay {
            z-index: 1;
            background: linear-gradient(
              to bottom,
              rgba(255, 255, 255, 0.45) 0%,
              rgba(255, 255, 255, 0.08) 24%,
              rgba(255, 255, 255, 0.35) 52%,
              rgba(255, 255, 255, 0.92) 78%,
              #FFFFFF 100%
            );
          }

          #hero .hero-tagline {
            margin-bottom: 36px;
          }

          #hero .hero-image {
            position: relative;
            width: clamp(150px, 46vw, 230px);
            height: auto;
            aspect-ratio: 4 / 5;
            align-self: flex-end;
            border: 1px solid rgba(255, 255, 255, 0.7);
            border-radius: 16px;
            box-shadow: 0 18px 40px rgba(0, 0, 0, 0.18);
          }

          #hero .hero-image img {
            object-fit: cover;
            object-position: 50% 25%;
          }

          #hero .hero-tagline,
          #hero .hero-wordmark {
            color: #0A0A0A;
          }
        }

        @media (min-width: 768px) and (max-width: 1023px) {
          #hero .hero-image {
            width: 260px;
          }

          #hero .hero-tagline {
            width: 100%;
            max-width: 100%;
            align-self: stretch;
            font-size: 26px;
            line-height: 30px;
          }
        }

        @media (max-width: 359px),
          (max-width: 1023px) and (max-height: 699px) {
          #hero .hero-image {
            width: clamp(120px, 38vw, 170px);
          }

          #hero .hero-tagline {
            font-size: 16px;
            line-height: 20px;
          }
        }

        @media (max-width: 1023px) and (max-height: 520px) and (orientation: landscape) {
          #hero {
            min-height: auto;
          }

          #hero .hero-content {
            min-height: auto;
            padding-bottom: calc(
              16px + clamp(56px, 9vh, 90px) +
                env(safe-area-inset-bottom, 0px)
            );
          }

          #hero .hero-image {
            display: none;
          }

          #hero .hero-tagline {
            font-size: 15px;
            line-height: 18px;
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
