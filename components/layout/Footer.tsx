"use client";

import { Facebook, Instagram, Linkedin, type LucideIcon } from "lucide-react";
import Link from "next/link";
import {
  type CSSProperties,
  type FormEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState
} from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";

import {
  footerColumns,
  footerContent,
  footerSocialLinks
} from "@/lib/data";

type FooterStyle = CSSProperties & {
  "--k": number;
  "--wordmark-size": string;
};

function MotionEntrance({
  children,
  inView,
  delay,
  reducedMotion,
  className = ""
}: {
  children: ReactNode;
  inView: boolean;
  delay: number;
  reducedMotion: boolean;
  className?: string;
}) {
  const [animating, setAnimating] = useState(false);

  return (
    <motion.div
      className={className}
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
      animate={
        inView
          ? { opacity: 1, y: 0 }
          : reducedMotion
            ? { opacity: 0 }
            : { opacity: 0, y: 24 }
      }
      transition={{
        duration: reducedMotion ? 0.3 : 0.9,
        delay: inView && !reducedMotion ? delay : 0,
        ease: [0.22, 1, 0.36, 1]
      }}
      onAnimationStart={() => setAnimating(true)}
      onAnimationComplete={() => setAnimating(false)}
      style={{ willChange: animating && !reducedMotion ? "transform" : "auto" }}
    >
      {children}
    </motion.div>
  );
}

function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const errorId = `${inputId}-error`;
  const shouldShowError = touched || submitAttempted;
  const hasValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  useEffect(() => {
    if (!submitted) return;

    const timer = window.setTimeout(() => {
      setSubmitted(false);
      setEmail("");
      setTouched(false);
      setSubmitAttempted(false);
    }, 6000);

    return () => window.clearTimeout(timer);
  }, [submitted]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitAttempted(true);

    if (honeypot) return;

    if (!inputRef.current?.checkValidity() || !hasValidEmail) {
      inputRef.current?.focus();
      return;
    }

    // TODO: connect to an email provider (Resend / Mailchimp) before launch.
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <p className="footer-newsletter-success" aria-live="polite">
        Thanks. We will be in touch.
      </p>
    );
  }

  return (
    <form
      className="footer-newsletter-form"
      onSubmit={handleSubmit}
      noValidate
      aria-label="Newsletter sign-up"
    >
      <label className="footer-visually-hidden" htmlFor={inputId}>
        Email address
      </label>
      <div className="footer-honeypot" aria-hidden="true">
        <label htmlFor={`${inputId}-website`}>Leave this field empty</label>
        <input
          id={`${inputId}-website`}
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(event) => setHoneypot(event.target.value)}
        />
      </div>
      <div className="footer-email-row">
        <input
          ref={inputRef}
          id={inputId}
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          onBlur={() => setTouched(true)}
          placeholder="Enter your email"
          aria-invalid={shouldShowError && !hasValidEmail}
          aria-describedby={
            shouldShowError && !hasValidEmail ? errorId : undefined
          }
        />
        <button type="submit">Subscribe</button>
      </div>
      {shouldShowError && !hasValidEmail ? (
        <p id={errorId} className="footer-newsletter-error" role="alert">
          <span aria-hidden="true">!</span>
          Please enter a valid email
        </p>
      ) : null}
    </form>
  );
}

function XIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="footer-social-icon"
    >
      <path d="M18.9 2H22l-6.78 7.75L23.2 22h-6.25l-4.9-7.4L5.58 22H2.45l7.25-8.29L1.8 2h6.4l4.43 6.78L18.9 2Zm-1.1 18h1.73L7.28 3.9H5.42L17.8 20Z" />
    </svg>
  );
}

const socialIcons: Record<string, LucideIcon | null> = {
  Facebook,
  Instagram,
  LinkedIn: Linkedin,
  X: null
};

export function Footer() {
  const footerRef = useRef<HTMLElement>(null);
  const wordmarkRef = useRef<HTMLSpanElement>(null);
  const inView = useInView(footerRef, { once: true, amount: 0.15 });
  const reducedMotion = useReducedMotion() ?? false;
  const [scale, setScale] = useState(1);
  const [wordmarkFontSize, setWordmarkFontSize] = useState<number | null>(null);
  const [year, setYear] = useState<number | null>(null);
  const [wordmarkAnimating, setWordmarkAnimating] = useState(false);

  useEffect(() => {
    setYear(new Date().getFullYear());

    let active = true;
    const measureWordmark = () => {
      const element = wordmarkRef.current;
      if (!element) return;

      const width = window.innerWidth;
      const nextScale = Math.min(1.25, Math.max(0.6, width / 1900));
      const mobile = width < 1024;
      const targetWidth = mobile ? Math.max(0, width - 40) : 1370 * nextScale;
      const computed = window.getComputedStyle(element);
      const currentSize = Number.parseFloat(computed.fontSize);
      const currentWidth = element.getBoundingClientRect().width;
      if (!currentSize || !currentWidth) return;

      const fittedSize = (currentSize * targetWidth) / currentWidth;
      const size = mobile
        ? fittedSize
        : Math.min(270 * nextScale, Math.max(150 * nextScale, fittedSize));
      if (active) setWordmarkFontSize(size);
    };

    const updateScale = () => {
      setScale(Math.min(1.25, Math.max(0.6, window.innerWidth / 1900)));
      measureWordmark();
    };

    updateScale();
    window.addEventListener("resize", updateScale, { passive: true });
    document.fonts.ready.then(measureWordmark);

    return () => {
      active = false;
      window.removeEventListener("resize", updateScale);
    };
  }, []);

  const footerStyle: FooterStyle = {
    "--k": scale,
    "--wordmark-size":
      wordmarkFontSize === null ? "calc(253px * var(--k))" : `${wordmarkFontSize}px`
  };

  return (
    <footer
      ref={footerRef}
      className="darktech-footer"
      style={footerStyle}
      role="contentinfo"
    >
      <div className="footer-container">
        <div className="footer-top-row">
          <div className="footer-left-zone">
            <MotionEntrance
              inView={inView}
              delay={0}
              reducedMotion={reducedMotion}
            >
              <Link href="/" className="footer-logo" aria-label="Darktech home">
                <span className="footer-logo-mark" aria-hidden="true">
                  D
                </span>
                <span>Darktech</span>
              </Link>
            </MotionEntrance>

            <MotionEntrance
              inView={inView}
              delay={0.09}
              reducedMotion={reducedMotion}
            >
              <h2 className="footer-newsletter-heading">
                {footerContent.newsletterHeading}
              </h2>
            </MotionEntrance>

            <MotionEntrance
              inView={inView}
              delay={0.18}
              reducedMotion={reducedMotion}
              className="footer-newsletter-wrap"
            >
              <NewsletterForm />
            </MotionEntrance>
          </div>

          <div className="footer-link-columns">
            {footerColumns.map((column, index) => (
              <MotionEntrance
                key={column.heading}
                inView={inView}
                delay={0.27 + index * 0.09}
                reducedMotion={reducedMotion}
              >
                <nav aria-label={`Footer: ${column.heading}`}>
                  <h2 className="footer-column-heading">{column.heading}</h2>
                  <ul className="footer-link-list">
                    {column.links.map((link) => (
                      <li key={link.label}>
                        <Link className="footer-nav-link" href={link.href}>
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              </MotionEntrance>
            ))}
          </div>
        </div>

        <div className="footer-brand-row">
          <div className="footer-wordmark-mask" aria-hidden="true">
            <motion.span
              ref={wordmarkRef}
              className="footer-wordmark"
              initial={reducedMotion ? { opacity: 0 } : { y: "100%" }}
              animate={
                inView
                  ? reducedMotion
                    ? { opacity: 1 }
                    : { y: 0 }
                  : reducedMotion
                    ? { opacity: 0 }
                    : { y: "100%" }
              }
              transition={{
                duration: reducedMotion ? 0.3 : 1.1,
                delay: inView && !reducedMotion ? 0.65 : 0,
                ease: [0.22, 1, 0.36, 1]
              }}
              onAnimationStart={() => setWordmarkAnimating(true)}
              onAnimationComplete={() => setWordmarkAnimating(false)}
              style={{
                willChange:
                  wordmarkAnimating && !reducedMotion ? "transform" : "auto"
              }}
            >
              DARKTECH
            </motion.span>
          </div>

          <div className="footer-socials" aria-label="Social media">
            {footerSocialLinks.map((social, index) => {
              const Icon = socialIcons[social.network];

              return (
                <motion.a
                  key={social.network}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Darktech on ${social.network}`}
                  className="footer-social-link"
                  initial={{ opacity: 0, y: reducedMotion ? 0 : 10 }}
                  animate={
                    inView
                      ? { opacity: 1, y: 0 }
                      : { opacity: 0, y: reducedMotion ? 0 : 10 }
                  }
                  transition={{
                    duration: reducedMotion ? 0.3 : 0.45,
                    delay:
                      inView && !reducedMotion ? 1.8 + index * 0.07 : 0,
                    ease: [0.22, 1, 0.36, 1]
                  }}
                  style={{ willChange: inView && !reducedMotion ? "transform" : "auto" }}
                >
                  {Icon ? (
                    <Icon aria-hidden="true" className="footer-social-icon" />
                  ) : (
                    <XIcon />
                  )}
                </motion.a>
              );
            })}
          </div>
        </div>

        <div className="footer-divider" />

        <div className="footer-copyright-row">
          <p>
            {year === null
              ? "Copyright © Darktech"
              : `Copyright © ${year} Darktech`}
          </p>
          <p>
            Built with <span>Next.js</span>
          </p>
        </div>
      </div>

      <style jsx global>{`
        .darktech-footer,
        .darktech-footer *,
        .darktech-footer *::before,
        .darktech-footer *::after {
          box-sizing: border-box;
        }

        .darktech-footer {
          --k: 1;
          --wordmark-size: calc(253px * var(--k));
          width: 100%;
          padding: calc(84px * var(--k)) 0 calc(96px * var(--k));
          background: #ffffff;
          color: #0a0a0a;
        }

        .footer-container {
          width: calc(100% - 200px * var(--k));
          max-width: calc(1700px * var(--k));
          margin: 0 auto;
        }

        .footer-top-row {
          display: grid;
          grid-template-columns: calc(480px * var(--k)) minmax(0, 1fr);
          column-gap: calc(368px * var(--k));
          align-items: start;
        }

        .footer-left-zone {
          width: 100%;
          max-width: calc(480px * var(--k));
        }

        .footer-logo {
          display: inline-flex;
          align-items: center;
          gap: calc(16px * var(--k));
          color: #0a0a0a;
          font-family: var(--font-space-grotesk), sans-serif;
          font-size: calc(32px * var(--k));
          font-weight: 600;
          letter-spacing: -0.03em;
          line-height: 1;
          text-decoration: none;
        }

        .footer-logo:focus-visible,
        .footer-nav-link:focus-visible,
        .footer-social-link:focus-visible,
        .footer-email-row button:focus-visible {
          outline: 2px solid #0a0a0a;
          outline-offset: 2px;
        }

        .footer-logo-mark {
          display: grid;
          width: calc(40px * var(--k));
          height: calc(40px * var(--k));
          flex: none;
          place-items: center;
          border-radius: 50%;
          background: #0a0a0a;
          color: #ffffff;
          font-family: var(--font-inter), sans-serif;
          font-size: calc(16px * var(--k));
          font-weight: 700;
          letter-spacing: 0;
        }

        .footer-newsletter-heading {
          max-width: calc(420px * var(--k));
          margin: calc(57px * var(--k)) 0 0;
          color: #0a0a0a;
          font-family: var(--font-space-grotesk), sans-serif;
          font-size: calc(32px * var(--k));
          font-weight: 500;
          letter-spacing: -0.03em;
          line-height: calc(39px * var(--k));
        }

        .footer-newsletter-wrap {
          width: 100%;
          margin-top: calc(80px * var(--k));
        }

        .footer-newsletter-form {
          position: relative;
          width: 100%;
        }

        .footer-email-row {
          display: flex;
          min-height: calc(61px * var(--k));
          align-items: center;
          justify-content: space-between;
          gap: calc(16px * var(--k));
          padding-bottom: calc(11px * var(--k));
          border-bottom: 1px solid rgba(10, 10, 10, 0.15);
          transition: border-color 0.2s ease, border-width 0.2s ease;
        }

        .footer-email-row:focus-within {
          padding-bottom: calc(10px * var(--k));
          border-bottom: 2px solid #0a0a0a;
        }

        .footer-email-row input {
          width: 0;
          min-width: 0;
          flex: 1;
          border: 0;
          outline: none;
          background: transparent;
          color: #0a0a0a;
          font-family: var(--font-inter), sans-serif;
          font-size: calc(18px * var(--k));
        }

        .footer-email-row input::placeholder {
          color: rgba(10, 10, 10, 0.5);
          opacity: 1;
        }

        .footer-email-row button {
          display: inline-flex;
          width: calc(154px * var(--k));
          height: calc(50px * var(--k));
          flex: none;
          align-items: center;
          justify-content: center;
          border: 1px solid #0a0a0a;
          border-radius: 999px;
          background: #0a0a0a;
          color: #ffffff;
          cursor: pointer;
          font-family: var(--font-inter), sans-serif;
          font-size: calc(20px * var(--k));
          font-weight: 600;
          transition: background-color 0.4s ease, color 0.4s ease;
        }

        .footer-email-row button:hover {
          background: #ffffff;
          color: #0a0a0a;
        }

        .footer-newsletter-error,
        .footer-newsletter-success {
          display: flex;
          align-items: center;
          gap: 8px;
          margin: 12px 0 0;
          color: #0a0a0a;
          font-size: 14px;
          line-height: 1.4;
        }

        .footer-newsletter-error > span {
          display: grid;
          width: 16px;
          height: 16px;
          flex: none;
          place-items: center;
          border: 1px solid #0a0a0a;
          border-radius: 50%;
          font-size: 11px;
          font-weight: 600;
        }

        .footer-newsletter-success {
          min-height: calc(61px * var(--k));
          align-items: center;
          margin: 0;
          border-bottom: 1px solid rgba(10, 10, 10, 0.15);
          font-size: calc(18px * var(--k));
        }

        .footer-visually-hidden,
        .footer-honeypot {
          position: absolute;
          width: 1px;
          height: 1px;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
          clip-path: inset(50%);
          white-space: nowrap;
        }

        .footer-link-columns {
          display: grid;
          grid-template-columns: repeat(3, calc(250px * var(--k)));
          column-gap: calc(33px * var(--k));
          padding-top: calc(2px * var(--k));
        }

        .footer-column-heading {
          margin: 0;
          color: #0a0a0a;
          font-family: var(--font-space-grotesk), sans-serif;
          font-size: calc(24px * var(--k));
          font-weight: 500;
          letter-spacing: -0.02em;
          line-height: calc(28px * var(--k));
        }

        .footer-link-list {
          display: flex;
          flex-direction: column;
          gap: calc(17px * var(--k));
          margin: calc(20px * var(--k)) 0 0;
          padding: 0;
          list-style: none;
        }

        .footer-link-list li {
          line-height: calc(28px * var(--k));
        }

        .footer-nav-link {
          position: relative;
          display: inline-block;
          color: rgba(10, 10, 10, 0.6);
          font-size: calc(20px * var(--k));
          font-weight: 400;
          line-height: calc(28px * var(--k));
          text-decoration: none;
          transition: color 0.25s ease;
        }

        .footer-nav-link::after {
          position: absolute;
          right: 0;
          bottom: 0;
          left: 0;
          height: 1px;
          background: #0a0a0a;
          content: "";
          transform: scaleX(0);
          transform-origin: left center;
          transition: transform 0.4s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .footer-nav-link:hover,
        .footer-nav-link:focus-visible {
          color: #0a0a0a;
        }

        .footer-nav-link:hover::after,
        .footer-nav-link:focus-visible::after {
          transform: scaleX(1);
        }

        .footer-brand-row {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: calc(24px * var(--k));
          margin-top: calc(115px * var(--k));
        }

        .footer-wordmark-mask {
          height: calc(186px * var(--k));
          flex: 1;
          overflow: clip;
        }

        .footer-wordmark {
          display: block;
          width: max-content;
          color: #0a0a0a;
          font-family: var(--font-inter), Arial, sans-serif;
          font-size: var(--wordmark-size);
          font-weight: 800;
          letter-spacing: -0.03em;
          line-height: calc(184px * var(--k));
          white-space: nowrap;
        }

        .footer-socials {
          display: flex;
          flex: none;
          align-items: center;
          gap: calc(10px * var(--k));
          margin-right: calc(10px * var(--k));
        }

        .footer-social-link {
          display: grid;
          width: calc(60px * var(--k));
          height: calc(60px * var(--k));
          flex: none;
          place-items: center;
          border: 1px solid rgba(10, 10, 10, 0.15);
          border-radius: 50%;
          background: transparent;
          color: #0a0a0a;
          transition: background-color 0.4s ease, color 0.4s ease;
        }

        .footer-social-link:hover,
        .footer-social-link:focus-visible {
          background: #0a0a0a;
          color: #ffffff;
        }

        .footer-social-link:focus-visible {
          outline: 2px solid #0a0a0a;
          outline-offset: 2px;
        }

        .footer-social-icon {
          width: calc(24px * var(--k));
          height: calc(24px * var(--k));
        }

        .footer-divider {
          height: 1px;
          margin-top: calc(50px * var(--k));
          background: rgba(10, 10, 10, 0.1);
        }

        .footer-copyright-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: calc(24px * var(--k));
          margin-top: calc(51px * var(--k));
          color: rgba(10, 10, 10, 0.6);
          font-size: calc(20px * var(--k));
          line-height: calc(28px * var(--k));
        }

        .footer-copyright-row p {
          margin: 0;
        }

        .footer-copyright-row p:last-child span {
          color: #0a0a0a;
        }

        @media (max-width: 1023px) {
          .darktech-footer {
            padding: 72px 0 96px;
          }

          .footer-container {
            width: calc(100% - 40px);
            max-width: none;
          }

          .footer-top-row {
            grid-template-columns: minmax(0, 1fr);
            row-gap: 48px;
          }

          .footer-left-zone {
            max-width: none;
          }

          .footer-logo {
            gap: 12px;
            font-size: 30px;
          }

          .footer-logo-mark {
            width: 40px;
            height: 40px;
            font-size: 16px;
          }

          .footer-newsletter-heading {
            max-width: 480px;
            margin-top: 40px;
            font-size: 28px;
            line-height: 1.22;
          }

          .footer-newsletter-wrap {
            margin-top: 40px;
          }

          .footer-email-row {
            min-height: 61px;
            gap: 16px;
            padding-bottom: 11px;
          }

          .footer-email-row:focus-within {
            padding-bottom: 10px;
          }

          .footer-email-row input {
            font-size: 18px;
          }

          .footer-email-row button {
            width: 154px;
            height: 50px;
            font-size: 20px;
          }

          .footer-newsletter-success {
            min-height: 61px;
            font-size: 18px;
          }

          .footer-link-columns {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            column-gap: 32px;
            row-gap: 40px;
            padding-top: 0;
          }

          .footer-column-heading {
            font-size: 22px;
            line-height: 28px;
          }

          .footer-link-list {
            gap: 12px;
            margin-top: 20px;
          }

          .footer-link-list li,
          .footer-nav-link {
            font-size: 18px;
            line-height: 28px;
          }

          .footer-brand-row {
            display: block;
            margin-top: 72px;
          }

          .footer-wordmark-mask {
            height: auto;
            min-height: 0;
          }

          .footer-wordmark {
            width: max-content;
            font-size: var(--wordmark-size);
            line-height: 0.73;
          }

          .footer-socials {
            gap: 10px;
            margin: 28px 0 0;
          }

          .footer-social-link {
            width: 56px;
            height: 56px;
          }

          .footer-social-icon {
            width: 24px;
            height: 24px;
          }

          .footer-divider {
            margin-top: 48px;
          }

          .footer-copyright-row {
            margin-top: 24px;
            font-size: 16px;
            line-height: 1.5;
          }
        }

        @media (max-width: 767px) {
          .darktech-footer {
            padding-top: 72px;
            padding-bottom: 80px;
          }

          .footer-newsletter-heading {
            font-size: 26px;
          }

          .footer-link-columns {
            grid-template-columns: minmax(0, 1fr);
            row-gap: 32px;
          }

          .footer-copyright-row {
            align-items: flex-start;
            flex-direction: column;
            gap: 12px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .footer-nav-link::after,
          .footer-social-link,
          .footer-email-row button {
            transition: none;
          }

          .footer-nav-link::after {
            display: none;
          }
        }
      `}</style>
    </footer>
  );
}
