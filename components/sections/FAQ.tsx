"use client";

import { motion, useInView, useReducedMotion } from "framer-motion";
import { Plus } from "lucide-react";
import { useId, useRef, useState, type CSSProperties } from "react";

import { faqContent, faqs } from "@/lib/data";
import { useViewportScale } from "@/lib/useViewportScale";

type FAQStyle = CSSProperties & { "--k": number };

type FAQAccordionItemProps = {
  question: string;
  answer: string;
  open: boolean;
  onToggle: () => void;
  questionId: string;
  answerId: string;
  reducedMotion: boolean;
  visible: boolean;
  index: number;
};

function FAQAccordionItem({
  question,
  answer,
  open,
  onToggle,
  questionId,
  answerId,
  reducedMotion,
  visible,
  index
}: FAQAccordionItemProps) {
  return (
    <motion.article
      className="contact-faq-item"
      initial={{ opacity: 0, y: reducedMotion ? 0 : 36 }}
      animate={{
        opacity: visible ? 1 : 0,
        y: visible || reducedMotion ? 0 : 36
      }}
      transition={{
        duration: reducedMotion ? 0.3 : 1,
        delay: reducedMotion ? 0 : index * 0.1,
        ease: [0.22, 1, 0.36, 1]
      }}
    >
      <button
        id={questionId}
        type="button"
        aria-expanded={open}
        aria-controls={answerId}
        onClick={onToggle}
        className="contact-faq-question"
      >
        <span>{question}</span>
        <span
          aria-hidden="true"
          className={`contact-faq-plus ${
            open ? "contact-faq-plus--open" : ""
          }`}
        >
          <Plus size={24} strokeWidth={1.7} />
        </span>
      </button>

      <motion.div
        id={answerId}
        role="region"
        aria-labelledby={questionId}
        aria-hidden={!open}
        initial={false}
        animate={{
          height: open ? "auto" : 0,
          opacity: open ? 1 : 0
        }}
        transition={{
          duration: reducedMotion ? 0.3 : 0.45,
          ease: [0.22, 1, 0.36, 1]
        }}
        className="contact-faq-answer-wrap"
      >
        <motion.p
          initial={false}
          animate={{
            opacity: open ? 1 : 0,
            y: open || reducedMotion ? 0 : 12
          }}
          transition={{
            duration: reducedMotion ? 0.3 : 0.45,
            ease: [0.22, 1, 0.36, 1]
          }}
          className="contact-faq-answer"
        >
          {answer}
        </motion.p>
      </motion.div>
    </motion.article>
  );
}

export function FAQ() {
  const scale = useViewportScale();
  const reduceMotion = useReducedMotion() ?? false;
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const uid = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const listInView = useInView(listRef, { once: true, amount: 0.1 });
  const style: FAQStyle = { "--k": scale };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer
      }
    }))
  };

  return (
    <section
      id="faq"
      className="contact-faq-section"
      aria-labelledby="contact-faq-heading"
      style={style}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      <div className="contact-faq-content">
        <h2 id="contact-faq-heading">{faqContent.title}</h2>
        <p className="contact-faq-description">{faqContent.description}</p>

        <div ref={listRef} className="contact-faq-list">
          {faqs.map((faq, index) => (
            <FAQAccordionItem
              key={faq.question}
              question={faq.question}
              answer={faq.answer}
              open={openIndex === index}
              onToggle={() =>
                setOpenIndex((current) => (current === index ? null : index))
              }
              questionId={`${uid}-q-${index}`}
              answerId={`${uid}-a-${index}`}
              reducedMotion={reduceMotion}
              visible={listInView}
              index={index}
            />
          ))}
        </div>
      </div>

      <style jsx global>{`
        .contact-faq-section {
          padding: calc(130px * var(--k)) 0 calc(160px * var(--k));
          background: #f5f5f5;
          color: #0a0a0a;
        }

        .contact-faq-content {
          width: calc(1120px * var(--k));
          max-width: calc(100% - 40px);
          margin: 0 auto;
        }

        .contact-faq-content h2 {
          margin: 0;
          color: #0a0a0a;
          font-size: calc(52px * var(--k));
          font-weight: 500;
          letter-spacing: -0.05em;
          line-height: 1.1;
          text-align: center;
        }

        .contact-faq-description {
          max-width: calc(520px * var(--k));
          margin: calc(20px * var(--k)) auto 0;
          color: rgba(10, 10, 10, 0.6);
          font-size: calc(20px * var(--k));
          line-height: calc(30px * var(--k));
          text-align: center;
        }

        .contact-faq-list {
          display: grid;
          gap: calc(20px * var(--k));
          margin-top: calc(100px * var(--k));
        }

        .contact-faq-item {
          overflow: hidden;
          border-radius: calc(12px * var(--k));
          background: #ffffff;
        }

        .contact-faq-question {
          position: relative;
          display: flex;
          width: 100%;
          min-height: calc(100px * var(--k));
          align-items: center;
          justify-content: space-between;
          gap: calc(24px * var(--k));
          border: 0;
          padding: calc(30px * var(--k)) calc(38px * var(--k))
            calc(30px * var(--k)) calc(30px * var(--k));
          background: transparent;
          color: #0a0a0a;
          text-align: left;
          font-size: calc(24px * var(--k));
          font-weight: 500;
          letter-spacing: -0.03em;
          line-height: calc(40px * var(--k));
        }

        .contact-faq-question:focus-visible {
          outline: 2px solid #0a0a0a;
          outline-offset: -4px;
        }

        .contact-faq-plus {
          display: grid;
          width: calc(24px * var(--k));
          height: calc(24px * var(--k));
          flex: none;
          place-items: center;
          color: #0a0a0a;
          transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .contact-faq-plus--open {
          transform: rotate(45deg);
        }

        .contact-faq-answer-wrap {
          overflow: hidden;
        }

        .contact-faq-answer {
          margin: 0;
          padding: calc(12px * var(--k)) calc(30px * var(--k))
            calc(30px * var(--k));
          color: rgba(10, 10, 10, 0.6);
          font-size: calc(20px * var(--k));
          line-height: calc(30px * var(--k));
        }

        @media (max-width: 1023px) {
          .contact-faq-section {
            padding: 80px 0;
          }

          .contact-faq-content {
            width: 100%;
            max-width: calc(100% - 40px);
          }

          .contact-faq-content h2 {
            font-size: 40px;
          }

          .contact-faq-description {
            font-size: 18px;
            line-height: 1.5;
          }

          .contact-faq-list {
            margin-top: 60px;
          }

          .contact-faq-question {
            font-size: 20px;
            line-height: 1.5;
          }

          .contact-faq-question > span:first-child {
            min-width: 0;
            overflow-wrap: anywhere;
          }
        }

        @media (max-width: 767px) {
          .contact-faq-content h2 {
            font-size: 36px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .contact-faq-plus {
            transition-duration: 0.3s;
          }
        }
      `}</style>
    </section>
  );
}
