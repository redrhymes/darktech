"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { motion, useInView, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  Check,
  ChevronDown,
  Loader2,
  Mail,
  MapPin,
  Phone
} from "lucide-react";
import Image from "next/image";
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { contactCards, contactImage } from "@/lib/data";
import { useViewportScale } from "@/lib/useViewportScale";

const services = [
  "SEO",
  "Social Media Marketing",
  "Paid Media",
  "Brand Strategy",
  "Web Design and Development",
  "Content Creation",
  "Not sure yet"
] as const;

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name."),
  email: z.string().email("Please enter a valid email address."),
  service: z.enum(services, {
    errorMap: () => ({ message: "Please select a service." })
  }),
  message: z
    .string()
    .trim()
    .min(10, "Please enter at least 10 characters.")
    .max(1000, "Please keep your message under 1000 characters."),
  website: z.string().max(0).optional()
});

type ContactFormValues = z.infer<typeof contactSchema>;
type ContactStyle = CSSProperties & { "--k": number };

type ContactFieldProps = {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
};

function ContactField({ id, label, error, children }: ContactFieldProps) {
  return (
    <div className="contact-field">
      <label htmlFor={id} className="contact-label">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="contact-error" role="alert">
          <AlertCircle aria-hidden="true" size={16} />
          {error}
        </p>
      ) : null}
    </div>
  );
}

function ContactImagePanel() {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(contactImage.image) && !failed;

  return (
    <div
      className={`contact-image-panel ${
        contactImage.image
          ? "contact-image-panel--has-image"
          : "contact-image-panel--placeholder"
      }`}
    >
      {showImage && contactImage.image ? (
        <Image
          src={contactImage.image}
          alt={contactImage.alt}
          fill
          sizes="(max-width: 1023px) 100vw, 835px"
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="contact-image-caption">
          Add image: /images/contact/contact-1.webp (1670 x 2008)
        </span>
      )}
    </div>
  );
}

const contactIcons = {
  mail: Mail,
  phone: Phone,
  "map-pin": MapPin
} as const;

export function ContactForm() {
  const scale = useViewportScale();
  const reduceMotion = useReducedMotion() ?? false;
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  const headingInView = useInView(sectionRef, { once: true, amount: 0.05 });
  const gridInView = useInView(gridRef, { once: true, amount: 0.1 });
  const cardsInView = useInView(cardsRef, { once: true, amount: 0.1 });
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const style: ContactStyle = { "--k": scale };

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: {
      name: "",
      email: "",
      message: "",
      website: ""
    }
  });

  const onSubmit = async (data: ContactFormValues) => {
    setStatus("idle");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          message: `Service: ${data.service}\n\n${data.message}`,
          website: data.website
        })
      });

      if (!response.ok) {
        setStatus("error");
        return;
      }

      setStatus("success");
      reset();
    } catch {
      setStatus("error");
    }
  };

  const entrance = (visible: boolean) => ({
    opacity: visible ? 1 : 0,
    y: visible || reduceMotion ? 0 : 36
  });

  return (
    <section
      ref={sectionRef}
      className="contact-page-section"
      aria-labelledby="contact-page-heading"
      style={style}
    >
      <div className="contact-page-content">
        <h1 id="contact-page-heading" className="contact-page-heading">
          <span className="contact-heading-line">
            <motion.span
              initial={reduceMotion ? { opacity: 0 } : { y: "105%" }}
              animate={
                headingInView
                  ? { y: 0, opacity: 1 }
                  : reduceMotion
                    ? { opacity: 0 }
                    : { y: "105%" }
              }
              transition={{
                duration: reduceMotion ? 0.3 : 0.9,
                ease: [0.22, 1, 0.36, 1]
              }}
            >
              Let&apos;s Create Something
            </motion.span>
          </span>
          <span className="contact-heading-line">
            <motion.span
              initial={reduceMotion ? { opacity: 0 } : { y: "105%" }}
              animate={
                headingInView
                  ? { y: 0, opacity: 1 }
                  : reduceMotion
                    ? { opacity: 0 }
                    : { y: "105%" }
              }
              transition={{
                duration: reduceMotion ? 0.3 : 0.9,
                delay: reduceMotion ? 0 : 0.07,
                ease: [0.22, 1, 0.36, 1]
              }}
            >
              Remarkable Together
            </motion.span>
          </span>
        </h1>

        <p className="contact-page-description">
          Launching a campaign, scaling your ads or rebuilding your growth
          engine? We are here to turn your goals into results.
        </p>

        <motion.div
          ref={gridRef}
          className="contact-grid"
          initial={entrance(false)}
          animate={entrance(gridInView)}
          transition={{
            duration: reduceMotion ? 0.3 : 1,
            ease: [0.22, 1, 0.36, 1]
          }}
        >
          <ContactImagePanel />

          <div className="contact-form-card">
            {status === "success" ? (
              <div className="contact-success" aria-live="polite">
                <span className="contact-success-icon">
                  <Check aria-hidden="true" size={34} strokeWidth={1.8} />
                </span>
                <p>Thank you. We will reply within one business day.</p>
                <button
                  type="button"
                  className="contact-secondary-button"
                  onClick={() => setStatus("idle")}
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form
                className="contact-form"
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                aria-label="Send a message"
              >
                <h2>Send a message</h2>

                <div className="contact-fields">
                  <ContactField
                    id="contact-name"
                    label="Full Name"
                    error={errors.name?.message}
                  >
                    <input
                      id="contact-name"
                      type="text"
                      autoComplete="name"
                      placeholder="Name *"
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={
                        errors.name ? "contact-name-error" : undefined
                      }
                      className="contact-control"
                      {...register("name")}
                    />
                  </ContactField>

                  <ContactField
                    id="contact-email"
                    label="Email Address"
                    error={errors.email?.message}
                  >
                    <input
                      id="contact-email"
                      type="email"
                      autoComplete="email"
                      placeholder="E-mail *"
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={
                        errors.email ? "contact-email-error" : undefined
                      }
                      className="contact-control"
                      {...register("email")}
                    />
                  </ContactField>

                  <ContactField
                    id="contact-service"
                    label="Service"
                    error={errors.service?.message}
                  >
                    <span className="contact-select-wrap">
                      <select
                        id="contact-service"
                        defaultValue=""
                        aria-invalid={Boolean(errors.service)}
                        aria-describedby={
                          errors.service ? "contact-service-error" : undefined
                        }
                        className="contact-control"
                        {...register("service")}
                      >
                        <option value="" disabled>
                          Service
                        </option>
                        {services.map((service) => (
                          <option key={service} value={service}>
                            {service}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        aria-hidden="true"
                        className="contact-select-icon"
                      />
                    </span>
                  </ContactField>

                  <ContactField
                    id="contact-message"
                    label="Message"
                    error={errors.message?.message}
                  >
                    <textarea
                      id="contact-message"
                      placeholder="Message (Tell us about your business)"
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={
                        errors.message ? "contact-message-error" : undefined
                      }
                      className="contact-control contact-message-control"
                      {...register("message")}
                    />
                  </ContactField>
                </div>

                <div className="contact-honeypot" aria-hidden="true">
                  <label htmlFor="contact-website">Website</label>
                  <input
                    id="contact-website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    {...register("website")}
                  />
                </div>

                <div className="contact-submit-area">
                  <button
                    type="submit"
                    className="contact-submit-button"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2
                          aria-hidden="true"
                          className="contact-spinner"
                          size={20}
                        />
                        Sending
                      </>
                    ) : (
                      "Send Message"
                    )}
                  </button>
                  <p className="contact-status" aria-live="polite" role="status">
                    {status === "error"
                      ? "Something went wrong. Please try again or email us."
                      : ""}
                  </p>
                </div>
              </form>
            )}
          </div>
        </motion.div>

        <div
          ref={cardsRef}
          className="contact-info-cards"
        >
          {contactCards.map((card, index) => {
            const Icon = contactIcons[card.icon];
            const content = (
              <>
                <span className="contact-info-icon-tile">
                  <Icon aria-hidden="true" size={32} strokeWidth={1.5} />
                </span>
                <span className="contact-info-text">
                  <span>{card.value}</span>
                  {"detail" in card ? (
                    <span className="contact-info-detail">{card.detail}</span>
                  ) : null}
                </span>
              </>
            );

            return (
              <motion.div
                key={card.icon}
                className="contact-info-card-wrap"
                initial={{ opacity: 0, y: reduceMotion ? 0 : 36 }}
                animate={{
                  opacity: cardsInView ? 1 : 0,
                  y: cardsInView || reduceMotion ? 0 : 36
                }}
                transition={{
                  duration: reduceMotion ? 0.3 : 1,
                  delay: reduceMotion ? 0 : index * 0.1,
                  ease: [0.22, 1, 0.36, 1]
                }}
              >
                {"href" in card ? (
                  <a
                    className="contact-info-card"
                    href={card.href}
                    aria-label={card.value}
                  >
                    {content}
                  </a>
                ) : (
                  <div className="contact-info-card">{content}</div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      <style jsx global>{`
        .contact-page-section {
          padding: calc(200px * var(--k)) 0 calc(140px * var(--k));
          background: #ffffff;
          color: #0a0a0a;
        }

        .contact-page-content {
          width: calc(1700px * var(--k));
          max-width: calc(100% - 40px);
          margin: 0 auto;
        }

        .contact-page-heading {
          max-width: calc(1000px * var(--k));
          margin: 0 auto;
          color: #0a0a0a;
          font-size: calc(88px * var(--k));
          font-weight: 400;
          letter-spacing: -0.03em;
          line-height: 1.1;
          text-align: center;
        }

        .contact-heading-line {
          display: block;
          overflow: hidden;
        }

        .contact-heading-line > span {
          display: block;
        }

        .contact-page-description {
          max-width: calc(680px * var(--k));
          margin: calc(24px * var(--k)) auto 0;
          color: rgba(10, 10, 10, 0.6);
          font-size: calc(22px * var(--k));
          line-height: calc(34px * var(--k));
          text-align: center;
        }

        .contact-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: calc(30px * var(--k));
          margin-top: calc(104px * var(--k));
          align-items: stretch;
        }

        .contact-image-panel,
        .contact-form-card {
          min-width: 0;
          min-height: calc(1004px * var(--k));
          overflow: hidden;
          border-radius: calc(20px * var(--k));
        }

        .contact-image-panel {
          position: relative;
          display: grid;
          place-items: center;
          aspect-ratio: 835 / 1004;
          background: linear-gradient(145deg, #ececec, #d6d6d6);
        }

        .contact-image-panel :global(img) {
          object-fit: cover;
        }

        .contact-image-caption {
          padding: calc(20px * var(--k));
          color: rgba(10, 10, 10, 0.45);
          font-size: calc(13px * var(--k));
          text-align: center;
        }

        .contact-form-card {
          display: flex;
          background: #f5f5f5;
          padding: calc(80px * var(--k));
        }

        .contact-form {
          display: flex;
          width: 100%;
          flex-direction: column;
        }

        .contact-form h2 {
          margin: 0;
          color: #0a0a0a;
          font-size: calc(38px * var(--k));
          font-weight: 500;
          letter-spacing: -0.04em;
          line-height: calc(42px * var(--k));
        }

        .contact-fields {
          display: grid;
          gap: calc(32px * var(--k));
          margin-top: calc(43px * var(--k));
        }

        .contact-field {
          display: flex;
          min-width: 0;
          flex-direction: column;
          gap: calc(14px * var(--k));
        }

        .contact-label {
          color: #0a0a0a;
          font-size: calc(20px * var(--k));
          font-weight: 500;
          line-height: calc(24px * var(--k));
        }

        .contact-control {
          display: block;
          width: 100%;
          height: calc(80px * var(--k));
          border: 0;
          border-radius: calc(8px * var(--k));
          padding: 0 calc(21px * var(--k));
          background: #ffffff;
          color: #0a0a0a;
          font: inherit;
          font-size: calc(20px * var(--k));
          outline: none;
        }

        .contact-control::placeholder {
          color: rgba(10, 10, 10, 0.5);
          opacity: 1;
        }

        .contact-control:focus-visible {
          outline: 2px solid #0a0a0a;
          outline-offset: 2px;
        }

        .contact-control[aria-invalid="true"] {
          outline: 2px solid #0a0a0a;
          outline-offset: 2px;
        }

        .contact-select-wrap {
          position: relative;
          display: block;
        }

        .contact-select-wrap select {
          appearance: none;
          padding-right: calc(60px * var(--k));
        }

        .contact-select-icon {
          position: absolute;
          top: 50%;
          right: calc(21px * var(--k));
          width: calc(24px * var(--k));
          height: calc(24px * var(--k));
          color: #0a0a0a;
          pointer-events: none;
          transform: translateY(-50%);
        }

        .contact-message-control {
          height: calc(170px * var(--k));
          min-height: calc(170px * var(--k));
          padding: calc(21px * var(--k));
          resize: vertical;
        }

        .contact-error {
          display: flex;
          align-items: center;
          gap: calc(7px * var(--k));
          margin: 0;
          color: #0a0a0a;
          font-size: calc(14px * var(--k));
          line-height: 1.4;
        }

        .contact-error :global(svg) {
          flex: none;
        }

        .contact-honeypot {
          position: absolute;
          left: -10000px;
          width: 1px;
          height: 1px;
          overflow: hidden;
        }

        .contact-submit-area {
          margin-top: calc(40px * var(--k));
        }

        .contact-submit-button {
          display: inline-flex;
          width: calc(198px * var(--k));
          height: calc(62px * var(--k));
          align-items: center;
          justify-content: center;
          gap: calc(10px * var(--k));
          border: 1px solid #0a0a0a;
          border-radius: 9999px;
          background: #0a0a0a;
          color: #ffffff;
          font-size: calc(20px * var(--k));
          font-weight: 500;
          transition:
            background-color 0.4s ease,
            color 0.4s ease;
        }

        .contact-submit-button:hover:not(:disabled) {
          background: #ffffff;
          color: #0a0a0a;
        }

        .contact-submit-button:focus-visible,
        .contact-secondary-button:focus-visible,
        .contact-info-card:focus-visible {
          outline: 2px solid #0a0a0a;
          outline-offset: 4px;
        }

        .contact-submit-button:disabled {
          cursor: wait;
        }

        .contact-spinner {
          animation: contact-spin 1s linear infinite;
        }

        .contact-status {
          min-height: calc(20px * var(--k));
          margin: calc(14px * var(--k)) 0 0;
          color: #0a0a0a;
          font-size: calc(14px * var(--k));
        }

        .contact-success {
          display: flex;
          width: 100%;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: calc(24px * var(--k));
          text-align: center;
        }

        .contact-success-icon {
          display: grid;
          width: calc(72px * var(--k));
          height: calc(72px * var(--k));
          place-items: center;
          border: 1px solid #0a0a0a;
          border-radius: 50%;
          color: #0a0a0a;
        }

        .contact-success p {
          max-width: calc(420px * var(--k));
          margin: 0;
          color: #0a0a0a;
          font-size: calc(24px * var(--k));
          line-height: 1.4;
        }

        .contact-secondary-button {
          min-height: calc(54px * var(--k));
          border: 1px solid #0a0a0a;
          border-radius: 9999px;
          padding: 0 calc(24px * var(--k));
          background: transparent;
          color: #0a0a0a;
          font-size: calc(16px * var(--k));
          transition:
            background-color 0.3s ease,
            color 0.3s ease;
        }

        .contact-secondary-button:hover {
          background: #0a0a0a;
          color: #ffffff;
        }

        .contact-info-cards {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: calc(30px * var(--k));
          margin-top: calc(175px * var(--k));
        }

        .contact-info-card-wrap {
          min-width: 0;
        }

        .contact-info-card {
          display: flex;
          min-height: calc(262px * var(--k));
          flex-direction: column;
          align-items: flex-start;
          border-radius: calc(20px * var(--k));
          padding: calc(30px * var(--k));
          background: #f5f5f5;
          color: #0a0a0a;
          text-decoration: none;
        }

        .contact-info-icon-tile {
          display: grid;
          width: calc(80px * var(--k));
          height: calc(80px * var(--k));
          flex: none;
          place-items: center;
          border-radius: calc(12px * var(--k));
          background: #0a0a0a;
          color: #ffffff;
          transition: transform 0.4s ease;
        }

        a.contact-info-card:hover .contact-info-icon-tile,
        a.contact-info-card:focus-visible .contact-info-icon-tile {
          transform: scale(1.06);
        }

        .contact-info-text {
          display: flex;
          flex-direction: column;
          margin-top: calc(44px * var(--k));
          color: #0a0a0a;
          font-size: calc(36px * var(--k));
          font-weight: 500;
          letter-spacing: -0.04em;
          line-height: calc(42px * var(--k));
          overflow-wrap: anywhere;
        }

        .contact-info-detail {
          margin-top: calc(7px * var(--k));
          color: rgba(10, 10, 10, 0.6);
          font-size: calc(20px * var(--k));
          font-weight: 400;
          letter-spacing: 0;
          line-height: 1.4;
        }

        @keyframes contact-spin {
          to {
            transform: rotate(360deg);
          }
        }

        @media (max-width: 1023px) {
          .contact-page-heading {
            font-size: 48px;
          }

          .contact-page-description {
            font-size: 18px;
            line-height: 1.6;
          }

          .contact-grid {
            grid-template-columns: minmax(0, 1fr);
          }

          .contact-image-panel,
          .contact-form-card {
            grid-column: 1;
            min-height: 0;
          }

          .contact-form-card {
            grid-row: 1;
            padding: 28px;
          }

          .contact-image-panel {
            grid-row: 2;
            aspect-ratio: 16 / 10;
          }

          .contact-image-panel--placeholder {
            display: none;
          }

          .contact-form h2 {
            font-size: 32px;
            line-height: 1.2;
          }

          .contact-label {
            font-size: 18px;
          }

          .contact-control {
            height: 64px;
          }

          .contact-message-control {
            height: 170px;
          }

          .contact-info-cards {
            grid-template-columns: minmax(0, 1fr);
          }

          .contact-info-card {
            min-height: 200px;
          }

          .contact-info-text {
            font-size: 26px;
            line-height: 1.2;
          }

          .contact-info-icon-tile {
            width: 80px;
            height: 80px;
          }
        }

        @media (max-width: 767px) {
          .contact-page-section {
            padding-top: 140px;
          }

          .contact-page-heading {
            font-size: 40px;
          }

          .contact-page-description {
            font-size: 18px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .contact-submit-button,
          .contact-secondary-button,
          .contact-info-icon-tile {
            transition-duration: 0.3s;
          }
        }
      `}</style>
    </section>
  );
}
