"use client";

import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion
} from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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

const itemVariants = {
  closed: {
    opacity: 0,
    y: 22
  },
  open: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: [0.22, 1, 0.36, 1] as const
    }
  }
};

type MenuOrigin = {
  x: number;
  y: number;
  radius: number;
};

export function Navbar() {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const [hasScrolled, setHasScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuOrigin, setMenuOrigin] = useState<MenuOrigin>({
    x: 0,
    y: 0,
    radius: 0
  });
  const menuButtonRef = useRef<HTMLButtonElement>(null);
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

    previousScrollY.current = currentY;
  }, []);

  useMotionValueEvent(pageScroll, "change", updateNavbar);
  useEffect(() => updateNavbar(pageScroll.get()), [updateNavbar]);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.dispatchEvent(
      new CustomEvent("darktech:scroll-lock", { detail: { locked: true } })
    );

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.dispatchEvent(
        new CustomEvent("darktech:scroll-lock", { detail: { locked: false } })
      );
      window.removeEventListener("keydown", handleKeyDown);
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

  const handleMenuToggle = () => {
    if (!menuOpen && menuButtonRef.current) {
      const rect = menuButtonRef.current.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      const radius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      ) + 32;

      setMenuOrigin({ x, y, radius });
    }

    setMenuOpen((current) => !current);
  };

  const handleMobileLinkClick = () => {
    setMenuOpen(false);
  };

  const menuClipOrigin = `${menuOrigin.x}px ${menuOrigin.y}px`;
  const mobileMenuVariants = reduceMotion
    ? {
        closed: { opacity: 0, transition: { duration: 0 } },
        open: {
          opacity: 1,
          transition: { duration: 0, when: "beforeChildren" as const }
        }
      }
    : {
        closed: {
          opacity: 1,
          clipPath: `circle(0px at ${menuClipOrigin})`,
          transition: {
            duration: 0.45,
            ease: [0.76, 0, 0.24, 1] as const,
            when: "afterChildren" as const,
            staggerChildren: 0.035,
            staggerDirection: -1 as const
          }
        },
        open: {
          opacity: 1,
          clipPath: `circle(${menuOrigin.radius}px at ${menuClipOrigin})`,
          transition: {
            duration: 0.65,
            ease: [0.22, 1, 0.36, 1] as const,
            when: "beforeChildren" as const,
            staggerChildren: 0.07,
            delayChildren: 0.08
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
          "fixed inset-x-0 top-0 z-50 border-b border-transparent transition-all duration-500 ease-premium motion-reduce:transition-none",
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

          <button
            ref={menuButtonRef}
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            onClick={handleMenuToggle}
            className="relative z-[60] grid size-11 shrink-0 place-items-center rounded-full border border-border bg-white text-black transition-colors hover:bg-black/[0.04] lg:hidden"
          >
            <AnimatePresence initial={false} mode="wait">
              {menuOpen ? (
                <motion.span
                  key="close"
                  initial={reduceMotion ? false : { opacity: 0, rotate: -45 }}
                  animate={{ opacity: 1, rotate: 0 }}
                  exit={{ opacity: 0, rotate: 45 }}
                  transition={{ duration: reduceMotion ? 0 : 0.2 }}
                >
                  <X aria-hidden="true" className="size-5" />
                </motion.span>
              ) : (
                <motion.span
                  key="menu"
                  initial={reduceMotion ? false : { opacity: 0, rotate: 45 }}
                  animate={{ opacity: 1, rotate: 0 }}
                  exit={{ opacity: 0, rotate: -45 }}
                  transition={{ duration: reduceMotion ? 0 : 0.2 }}
                >
                  <Menu aria-hidden="true" className="size-5" />
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </nav>
      </motion.header>

      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            id="mobile-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            data-lenis-prevent
            variants={mobileMenuVariants}
            initial="closed"
            animate="open"
            exit="closed"
            className="fixed inset-0 z-40 overflow-y-auto bg-white lg:hidden"
          >
            <div
              aria-hidden="true"
              className="absolute inset-0 subtle-grid opacity-35"
            />

            <div
              aria-hidden="true"
              className="absolute left-1/2 top-20 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-accent/[0.16] blur-[130px]"
            />

            <div className="site-container relative flex min-h-dvh flex-col pb-8 pt-28">
              <div className="flex flex-1 flex-col justify-center py-10">
                <div className="flex flex-col">
                  {navigation.map((item, index) => (
                    <motion.div
                      key={item.label}
                      variants={reduceMotion ? undefined : itemVariants}
                    >
                      <Link
                        href={item.href}
                        onClick={handleMobileLinkClick}
                        className="group flex items-center justify-between border-b border-border py-5 font-heading text-[clamp(2rem,10vw,3.25rem)] font-medium leading-none tracking-[-0.05em] text-black/80 transition-colors hover:text-black"
                      >
                        <span>
                          <span className="mr-4 align-middle font-body text-[10px] tracking-normal text-black/40">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          {item.label}
                        </span>

                        <ArrowUpRight
                          aria-hidden="true"
                          className="size-6 text-black/35 transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-black/75"
                        />
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </div>

              <motion.div
                variants={reduceMotion ? undefined : itemVariants}
                className="mt-8 grid gap-4"
              >
                <Button
                  href="/contact"
                  size="lg"
                  className="w-full !bg-black !text-white !shadow-[0_0_24px_rgba(0,0,0,0.12)] hover:!shadow-[0_0_32px_rgba(0,0,0,0.18)]"
                >
                  Book a Call
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                </Button>

                <div className="flex items-center justify-between pt-2 text-xs text-foreground-subtle">
                  <a
                    href={`mailto:${siteConfig.email}`}
                    className="transition-colors hover:text-black"
                  >
                    {siteConfig.email}
                  </a>
                  <span>{siteConfig.location}</span>
                </div>
              </motion.div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
