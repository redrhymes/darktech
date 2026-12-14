"use client";

import {
  motion,
  useMotionValueEvent,
  useReducedMotion
} from "framer-motion";
import { ArrowUpRight, Instagram, Linkedin } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { createPortal } from "react-dom";
import {
  useCallback,
  useEffect,
  useRef,
  useState
} from "react";

import { Button } from "@/components/ui/Button";
import { navigation, siteConfig } from "@/lib/data";
import { pageScroll } from "@/lib/scroll";
import { cn } from "@/lib/utils";

const mobileNavigation = [
  { label: "Home", href: "#hero" },
  { label: "About", href: "/#about" },
  { label: "Service", href: "/#services" },
  { label: "Project", href: "/#work" }
];

const mobileSocialLinks = [
  { label: "X", href: "https://x.com" },
  { label: "Instagram", href: "https://instagram.com" },
  { label: "LinkedIn", href: "https://linkedin.com" }
];

export function Navbar() {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const [hasScrolled, setHasScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isCompact, setIsCompact] = useState(false);
  const [mobileHeaderHidden, setMobileHeaderHidden] = useState(false);
  const [mobileHeaderScrolled, setMobileHeaderScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const mobileHeaderRef = useRef<HTMLDivElement>(null);
  const mobilePanelRef = useRef<HTMLDivElement | null>(null);
  const menuOpenRef = useRef(false);
  const mobileHeaderHiddenRef = useRef(false);
  const mobileHeaderScrolledRef = useRef(false);
  const previousScrollY = useRef(0);
  const hasScrolledRef = useRef(false);
  const hiddenRef = useRef(false);

  const updateNavbar = useCallback((currentY: number) => {
    const nextHasScrolled = currentY > 60;

    if (nextHasScrolled !== hasScrolledRef.current) {
      hasScrolledRef.current = nextHasScrolled;
      setHasScrolled(nextHasScrolled);
    }
    if (currentY <= 60) {
      if (hiddenRef.current) {
        hiddenRef.current = false;
        setHidden(false);
      }
    } else if (currentY - previousScrollY.current > 4) {
      if (!hiddenRef.current) {
        hiddenRef.current = true;
        setHidden(true);
      }
    } else if (previousScrollY.current - currentY > 4) {
      if (hiddenRef.current) {
        hiddenRef.current = false;
        setHidden(false);
      }
    }

    if (window.matchMedia("(max-width: 1023px)").matches) {
      const direction = currentY - previousScrollY.current;
      const focusInsideHeader =
        mobileHeaderRef.current?.contains(document.activeElement) ?? false;
      let nextHeaderHidden = mobileHeaderHiddenRef.current;

      if (
        menuOpenRef.current ||
        focusInsideHeader ||
        currentY <= 8 ||
        direction < 0
      ) {
        nextHeaderHidden = false;
      } else if (currentY > 80 && direction > 0) {
        nextHeaderHidden = true;
      }

      if (nextHeaderHidden !== mobileHeaderHiddenRef.current) {
        mobileHeaderHiddenRef.current = nextHeaderHidden;
        setMobileHeaderHidden(nextHeaderHidden);
      }

      const nextHeaderScrolled = currentY > 8;
      if (nextHeaderScrolled !== mobileHeaderScrolledRef.current) {
        mobileHeaderScrolledRef.current = nextHeaderScrolled;
        setMobileHeaderScrolled(nextHeaderScrolled);
      }
    }

    previousScrollY.current = currentY;
  }, []);

  useMotionValueEvent(pageScroll, "change", updateNavbar);
  useEffect(() => updateNavbar(pageScroll.get()), [updateNavbar]);

  useEffect(() => {
    setMounted(true);
  }, []);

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
    menuOpenRef.current = menuOpen;
    if (menuOpen && mobileHeaderHiddenRef.current) {
      mobileHeaderHiddenRef.current = false;
      setMobileHeaderHidden(false);
    }
  }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    const menuButton = menuButtonRef.current;
    const previousOverflow = document.body.style.overflow;
    const previousTouchAction = document.body.style.touchAction;
    document.body.style.overflow = "hidden";
    document.body.style.touchAction = "none";
    window.dispatchEvent(
      new CustomEvent("darktech:scroll-lock", { detail: { locked: true } })
    );

    const focusTarget = window.requestAnimationFrame(() => {
      mobilePanelRef.current
        ?.querySelector<HTMLElement>("#mobile-navigation-links a[href]")
        ?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMenuOpen(false);
        return;
      }

      if (event.key !== "Tab" || !mobilePanelRef.current) {
        return;
      }

      const panelItems = Array.from(
        mobilePanelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
      const firstPanelItem = panelItems[0];
      const lastPanelItem = panelItems[panelItems.length - 1];
      const activeElement = document.activeElement;

      if (!menuButton || !firstPanelItem || !lastPanelItem) return;

      if (event.shiftKey && activeElement === menuButton) {
        event.preventDefault();
        lastPanelItem.focus();
      } else if (event.shiftKey && activeElement === firstPanelItem) {
        event.preventDefault();
        menuButton.focus();
      } else if (!event.shiftKey && activeElement === menuButton) {
        event.preventDefault();
        firstPanelItem.focus();
      } else if (!event.shiftKey && activeElement === lastPanelItem) {
        event.preventDefault();
        menuButton.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(focusTarget);
      document.body.style.overflow = previousOverflow;
      document.body.style.touchAction = previousTouchAction;
      window.dispatchEvent(
        new CustomEvent("darktech:scroll-lock", { detail: { locked: false } })
      );
      window.removeEventListener("keydown", handleKeyDown);
      window.requestAnimationFrame(() => menuButton?.focus());
    };
  }, [menuOpen]);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const isActive = (href: string) => {
    if (href.includes("#")) {
      return false;
    }

    if (href === "/") {
      return pathname === "/";
    }

    return pathname.startsWith(href);
  };

  const handleMobileMenuToggle = () => {
    setMenuOpen((open) => !open);
  };

  const closeMobileMenu = () => {
    setMenuOpen(false);
  };

  const revealMobileHeader = () => {
    if (!mobileHeaderHiddenRef.current) return;
    mobileHeaderHiddenRef.current = false;
    setMobileHeaderHidden(false);
  };

  const mobileMenuVariants = reduceMotion
    ? {
        closed: {
          opacity: 0,
          transition: { duration: 0.2 },
          transitionEnd: { visibility: "hidden" as const }
        },
        open: {
          opacity: 1,
          visibility: "visible" as const,
          transition: { duration: 0.2 }
        }
      }
    : {
        closed: {
          opacity: 0,
          y: 12,
          transition: {
            duration: 0.35,
            ease: [0.22, 1, 0.36, 1] as const
          },
          transitionEnd: { visibility: "hidden" as const }
        },
        open: {
          opacity: 1,
          y: 0,
          visibility: "visible" as const,
          transition: {
            duration: 0.35,
            ease: [0.22, 1, 0.36, 1] as const
          }
        }
      };

  return (
    <>
      <motion.header
        initial={reduceMotion ? false : { opacity: 0, y: -18 }}
        animate={{
          opacity: hidden && !menuOpen ? 0 : 1,
          y: hidden && !menuOpen ? -110 : 0,
          pointerEvents: hidden && !menuOpen ? "none" : "auto"
        }}
        transition={{
          duration: reduceMotion ? 0 : 0.45,
          ease: [0.22, 1, 0.36, 1]
        }}
        className={cn(
          "fixed inset-x-0 top-0 z-50 border-b border-transparent transition-all duration-500 ease-premium motion-reduce:transition-none max-lg:hidden",
          hasScrolled || menuOpen
            ? "border-black/10 bg-white/80 px-0 pt-0 backdrop-blur-xl"
            : "bg-transparent px-0 pt-0"
        )}
      >
        <nav
          aria-label="Primary navigation"
          className={cn(
            "mx-auto flex w-full items-center justify-between transition-all duration-500 ease-premium motion-reduce:transition-none",
            "h-[76px] max-w-7xl border border-transparent px-5 sm:px-8 lg:px-10"
          )}
        >
          <Link
            href="/"
            aria-label={`${siteConfig.name} home`}
            className="relative z-[60] inline-flex shrink-0 items-center gap-3 font-heading text-xl font-semibold tracking-[-0.04em] text-black"
          >
            <span className="grid size-9 place-items-center rounded-full bg-[#0A0A0A] text-sm font-semibold text-white">
              D
            </span>
            {siteConfig.name}
          </Link>

          <div className="hidden items-center gap-5 lg:flex">
            {navigation.map((item) => {
              const active = isActive(item.href);

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group relative py-3 text-[13px] font-medium transition-colors duration-300 focus-visible:rounded-sm",
                    active
                      ? "text-black"
                      : "text-foreground-muted hover:text-black"
                  )}
                >
                  <span className="relative block h-5 overflow-hidden">
                    <span className="block transition-transform duration-300 ease-premium group-hover:-translate-y-full group-focus-visible:-translate-y-full motion-reduce:transition-none">
                      {item.label}
                    </span>
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 top-full block transition-transform duration-300 ease-premium group-hover:-translate-y-full group-focus-visible:-translate-y-full motion-reduce:transition-none"
                    >
                      {item.label}
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>

          <div className="hidden shrink-0 lg:block">
            <Button
              href="/contact"
              size="sm"
              className="!bg-black !text-white !shadow-[0_0_24px_rgba(0,0,0,0.12)] hover:!shadow-[0_0_32px_rgba(0,0,0,0.18)]"
            >
              Book a Call
              <ArrowUpRight
                aria-hidden="true"
                className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </Button>
          </div>
        </nav>
      </motion.header>

      {isCompact && mounted
        ? createPortal(
            <div
              ref={mobileHeaderRef}
              className="mobile-navbar-pill"
              data-hidden={mobileHeaderHidden}
              data-scrolled={mobileHeaderScrolled}
              data-menu-open={menuOpen}
              role="group"
              aria-label="Darktech navigation"
              onFocusCapture={revealMobileHeader}
            >
              <Link
                href="/"
                aria-label={`${siteConfig.name} home`}
                className="mobile-navbar-logo"
              >
                <span aria-hidden="true" className="mobile-navbar-logo-mark">
                  D
                </span>
                <span className="mobile-navbar-logo-text">
                  {siteConfig.name}
                </span>
              </Link>

              <button
                ref={menuButtonRef}
                type="button"
                aria-expanded={menuOpen}
                aria-controls="mobile-navigation"
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                data-open={menuOpen}
                onClick={handleMobileMenuToggle}
                className="mobile-navbar-menu-button"
              >
                <span className="mobile-navbar-menu-icon" aria-hidden="true">
                  <span className="mobile-navbar-menu-bar mobile-navbar-menu-bar--top" />
                  <span className="mobile-navbar-menu-bar mobile-navbar-menu-bar--bottom" />
                  <span className="mobile-navbar-menu-x" />
                </span>
              </button>
            </div>,
            document.body
          )
        : null}

      {isCompact && mounted
        ? createPortal(
            <motion.div
              ref={(element) => {
                mobilePanelRef.current = element;
                if (element) element.inert = !menuOpen;
              }}
              id="mobile-navigation"
              role="dialog"
              aria-modal={menuOpen || undefined}
              aria-hidden={!menuOpen}
              aria-label="Main navigation"
              data-lenis-prevent
              variants={mobileMenuVariants}
              initial="closed"
              animate={menuOpen ? "open" : "closed"}
              style={{ pointerEvents: menuOpen ? "auto" : "none" }}
              className="mobile-navigation-panel"
            >
              <nav
                id="mobile-navigation-links"
                aria-label="Primary navigation"
                className="mobile-navigation-links"
              >
                <ol>
                  {mobileNavigation.map((item, index) => (
                    <motion.li
                      key={item.label}
                      initial={false}
                      animate={
                        menuOpen
                          ? { opacity: 1, y: 0 }
                          : { opacity: 0, y: reduceMotion ? 0 : 18 }
                      }
                      transition={{
                        duration: reduceMotion ? 0.2 : 0.28,
                        delay: reduceMotion ? 0 : index * 0.04
                      }}
                      className="mobile-navigation-row"
                    >
                      <Link
                        href={item.href}
                        onClick={closeMobileMenu}
                        className="mobile-navigation-link"
                      >
                        <span className="mobile-navigation-index">
                          [{index + 1}]
                        </span>
                        <span className="mobile-navigation-label">
                          {item.label}
                        </span>
                      </Link>
                    </motion.li>
                  ))}
                </ol>
              </nav>

              <motion.div
                initial={false}
                animate={
                  menuOpen
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: reduceMotion ? 0 : 18 }
                }
                transition={{
                  duration: reduceMotion ? 0.2 : 0.28,
                  delay: reduceMotion ? 0 : mobileNavigation.length * 0.04
                }}
                className="mobile-navigation-bottom"
              >
                <Link
                  href="/contact"
                  onClick={closeMobileMenu}
                  className="mobile-navigation-cta"
                >
                  Start a Project
                </Link>

                <div className="mobile-navigation-socials">
                  {mobileSocialLinks.map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Visit Darktech on ${social.label}`}
                      onClick={closeMobileMenu}
                      className="mobile-navigation-social-link"
                    >
                      {social.label === "X" ? (
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 24 24"
                          className="mobile-navigation-social-icon"
                        >
                          <path d="M18.9 2H22l-6.78 7.75L23.2 22h-6.25l-4.9-7.4L5.58 22H2.45l7.25-8.28L1.8 2h6.4l4.43 6.78L18.9 2Zm-1.1 18h1.73L7.28 3.88H5.42L17.8 20Z" />
                        </svg>
                      ) : social.label === "Instagram" ? (
                        <Instagram
                          aria-hidden="true"
                          className="mobile-navigation-social-icon"
                          strokeWidth={1.6}
                        />
                      ) : (
                        <Linkedin
                          aria-hidden="true"
                          className="mobile-navigation-social-icon"
                          strokeWidth={1.6}
                        />
                      )}
                    </a>
                  ))}
                </div>
              </motion.div>
            </motion.div>,
            document.body
          )
        : null}
      <style jsx global>{`
        @media (max-width: 1023px) {
          #mobile-navigation,
          #mobile-navigation *,
          #mobile-navigation *::before,
          #mobile-navigation *::after,
          .mobile-navbar-pill,
          .mobile-navbar-pill *,
          .mobile-navbar-pill *::before,
          .mobile-navbar-pill *::after {
            box-sizing: border-box;
          }

          #mobile-navigation {
            position: fixed;
            inset: 0;
            width: auto;
            max-width: 100%;
            height: 100svh;
            min-height: 100svh;
            display: flex;
            flex-direction: column;
            padding: calc(env(safe-area-inset-top, 0px) + 98px)
              calc(20px + env(safe-area-inset-right, 0px))
              calc(24px + env(safe-area-inset-bottom, 0px))
              calc(20px + env(safe-area-inset-left, 0px));
            z-index: 60;
            background: #FFFFFF;
            overflow-x: clip;
            overflow-y: auto;
            overscroll-behavior: contain;
            touch-action: pan-y;
          }

          #mobile-navigation .mobile-navigation-links,
          #mobile-navigation .mobile-navigation-bottom {
            width: 100%;
            min-width: 0;
          }

          .mobile-navbar-pill {
            position: fixed;
            top: calc(10px + env(safe-area-inset-top, 0px));
            right: 12px;
            left: 12px;
            display: flex;
            width: auto;
            max-width: 640px;
            height: 60px;
            align-items: center;
            justify-content: space-between;
            margin-right: auto;
            margin-left: auto;
            padding: 0 8px 0 10px;
            border: 1px solid rgba(10, 10, 10, 0.08);
            border-radius: 999px;
            background: rgba(255, 255, 255, 0.86);
            box-shadow: 0 8px 30px rgba(0, 0, 0, 0.1);
            -webkit-backdrop-filter: blur(16px) saturate(1.4);
            backdrop-filter: blur(16px) saturate(1.4);
            transform: translateY(0);
            transition:
              transform 0.35s cubic-bezier(0.22, 1, 0.36, 1),
              background-color 0.25s ease,
              border-color 0.25s ease,
              box-shadow 0.25s ease,
              backdrop-filter 0.25s ease;
            z-index: 70;
          }

          .mobile-navbar-pill[data-hidden="true"] {
            transform: translateY(calc(-100% - 24px));
          }

          .mobile-navbar-pill[data-scrolled="true"]:not([data-menu-open="true"]) {
            box-shadow: 0 10px 34px rgba(0, 0, 0, 0.16);
          }

          .mobile-navbar-pill[data-menu-open="true"] {
            transform: translateY(0);
            border-color: transparent;
            background: #FFFFFF;
            box-shadow: none;
            -webkit-backdrop-filter: none;
            backdrop-filter: none;
          }

          .mobile-navbar-logo {
            display: inline-flex;
            min-width: 0;
            align-items: center;
            gap: 10px;
            color: #0A0A0A;
            text-decoration: none;
          }

          .mobile-navbar-logo-mark {
            display: grid;
            width: 36px;
            height: 36px;
            flex: none;
            place-items: center;
            border-radius: 50%;
            background: #0A0A0A;
            color: #FFFFFF;
            font-size: 15px;
            font-weight: 700;
          }

          .mobile-navbar-logo-text {
            overflow: hidden;
            color: #0A0A0A;
            font-size: 20px;
            font-weight: 600;
            letter-spacing: -0.03em;
            text-overflow: ellipsis;
            white-space: nowrap;
          }

          .mobile-navbar-menu-button {
            display: grid;
            width: 44px;
            height: 44px;
            flex: none;
            place-items: center;
            border: 0;
            border-radius: 50%;
            padding: 0;
            background: #0A0A0A;
            color: #FFFFFF;
            cursor: pointer;
            pointer-events: auto;
            transition: transform 0.15s ease;
          }

          .mobile-navbar-menu-button:active {
            transform: scale(0.94);
          }

          .mobile-navbar-menu-button:focus-visible {
            outline: 2px solid #0A0A0A;
            outline-offset: 2px;
            box-shadow: 0 0 0 2px #FFFFFF;
          }

          .mobile-navbar-menu-icon {
            position: relative;
            display: flex;
            width: 18px;
            height: 18px;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 6px;
          }

          .mobile-navbar-menu-bar {
            display: block;
            width: 18px;
            height: 2px;
            flex: none;
            border-radius: 2px;
            background: #FFFFFF;
            transition: transform 0.3s ease;
          }

          .mobile-navbar-menu-button[data-open="true"]
            .mobile-navbar-menu-bar--top {
            transform: translateY(4px) rotate(45deg);
          }

          .mobile-navbar-menu-button[data-open="true"]
            .mobile-navbar-menu-bar--bottom {
            transform: translateY(-4px) rotate(-45deg);
          }

          .mobile-navbar-menu-x {
            position: absolute;
            inset: 0;
            opacity: 0;
            transition: opacity 0.15s ease;
          }

          .mobile-navbar-menu-x::before,
          .mobile-navbar-menu-x::after {
            position: absolute;
            top: 8px;
            left: 0;
            width: 18px;
            height: 2px;
            border-radius: 2px;
            background: #FFFFFF;
            content: "";
          }

          .mobile-navbar-menu-x::before {
            transform: rotate(45deg);
          }

          .mobile-navbar-menu-x::after {
            transform: rotate(-45deg);
          }

          .mobile-navigation-links ol {
            width: 100%;
            min-width: 0;
            margin: 0;
            padding: 0;
            list-style: none;
          }

          .mobile-navigation-row {
            display: block;
            width: 100%;
            min-width: 0;
            margin: 0;
            padding: 0;
          }

          .mobile-navigation-link {
            display: grid;
            width: 100%;
            min-width: 0;
            min-height: 68px;
            grid-template-columns: 36px minmax(0, 1fr);
            align-items: center;
            border-bottom: 1px solid rgba(10, 10, 10, 0.12);
            color: #0A0A0A;
            text-decoration: none;
            transition: background-color 0.15s ease;
          }

          .mobile-navigation-row:first-child .mobile-navigation-link {
            border-top: 1px solid rgba(10, 10, 10, 0.12);
          }

          .mobile-navigation-link:active {
            background: rgba(10, 10, 10, 0.04);
          }

          .mobile-navigation-link:focus-visible,
          .mobile-navigation-cta:focus-visible,
          .mobile-navigation-social-link:focus-visible,
          .mobile-navbar-logo:focus-visible {
            outline: 2px solid #0A0A0A;
            outline-offset: 2px;
          }

          .mobile-navigation-index {
            color: rgba(10, 10, 10, 0.55);
            font-size: 13px;
            text-align: left;
          }

          .mobile-navigation-label {
            color: #0A0A0A;
            font-size: clamp(34px, 10vw, 46px);
            font-weight: 500;
            letter-spacing: -0.04em;
            line-height: 1.1;
          }

          .mobile-navigation-bottom {
            display: flex;
            flex-direction: column;
            margin-top: auto;
            padding-top: 32px;
          }

          .mobile-navigation-cta {
            display: flex;
            width: 100%;
            max-width: 100%;
            min-width: 0;
            height: 60px;
            align-items: center;
            justify-content: center;
            border-radius: 999px;
            background: #0A0A0A;
            color: #FFFFFF;
            font-size: 18px;
            font-weight: 600;
            text-decoration: none;
            transition: transform 0.15s ease;
          }

          .mobile-navigation-cta:active {
            transform: scale(0.98);
          }

          .mobile-navigation-socials {
            display: flex;
            width: 100%;
            min-width: 0;
            flex-wrap: wrap;
            align-items: center;
            gap: 12px;
            margin-top: 24px;
          }

          .mobile-navigation-social-link {
            display: grid;
            width: 48px;
            height: 48px;
            flex: none;
            place-items: center;
            border: 1px solid rgba(10, 10, 10, 0.2);
            border-radius: 50%;
            color: #0A0A0A;
          }

          .mobile-navigation-social-icon {
            width: 20px;
            height: 20px;
          }
        }

        @supports (height: 100dvh) {
          @media (max-width: 1023px) {
            #mobile-navigation {
              height: 100dvh;
              min-height: 100dvh;
            }
          }
        }

        @media (min-width: 768px) and (max-width: 1023px) {
          .mobile-navigation-label {
            font-size: 52px;
          }
        }

        @media (max-width: 359px) {
          .mobile-navigation-label {
            font-size: 32px;
          }

          .mobile-navigation-cta {
            height: 56px;
          }
        }

        @media (max-height: 520px) and (orientation: landscape) and (max-width: 1023px) {
          .mobile-navigation-panel {
            overflow-y: auto;
          }

          .mobile-navigation-label {
            font-size: 28px;
          }

          .mobile-navigation-link {
            min-height: 52px;
          }

          .mobile-navigation-bottom {
            margin-top: 32px;
          }
        }

        @media (prefers-reduced-motion: reduce) and (max-width: 1023px) {
          .mobile-navbar-pill,
          .mobile-navbar-pill[data-hidden="true"] {
            transform: translateY(0);
            transition:
              background-color 0.15s ease,
              border-color 0.15s ease,
              box-shadow 0.15s ease;
          }

          .mobile-navbar-menu-button:active {
            transform: none;
          }

          .mobile-navbar-menu-bar {
            transition: opacity 0.15s ease;
          }

          .mobile-navbar-menu-button[data-open="true"]
            .mobile-navbar-menu-bar {
            opacity: 0;
          }

          .mobile-navbar-menu-button[data-open="true"] .mobile-navbar-menu-x {
            opacity: 1;
          }

          .mobile-navbar-menu-button:not([data-open="true"])
            .mobile-navbar-menu-x {
            opacity: 0;
          }
        }
      `}</style>
    </>
  );
}
