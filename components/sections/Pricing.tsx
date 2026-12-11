"use client";

import {
  AnimatePresence,
  motion,
  useReducedMotion
} from "framer-motion";
import { Check, X } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  pricingContent,
  pricingTiers,
  type PricingTier
} from "@/lib/data";
import { cn } from "@/lib/utils";

function formatPrice(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(value);
}

type PriceBadgeProps = {
  quarterly: boolean;
  price: number;
  reducedMotion: boolean;
};

function AnimatedPrice({ quarterly, price, reducedMotion }: PriceBadgeProps) {
  return (
    <div className="relative h-14 overflow-hidden">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={`${quarterly}-${price}`}
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reducedMotion ? undefined : { opacity: 0, y: -14 }}
          transition={{ duration: reducedMotion ? 0 : 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 flex items-baseline gap-1.5"
        >
          <span className="font-heading text-5xl font-medium tracking-[-0.06em] text-white">
            {formatPrice(price)}
          </span>
          <span className="text-sm text-white/45">/mo</span>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

type TierCardProps = {
  tier: PricingTier;
  quarterly: boolean;
  delay: number;
  reducedMotion: boolean;
};

function TierCard({ tier, quarterly, delay, reducedMotion }: TierCardProps) {
  const price = quarterly ? tier.quarterlyPrice : tier.monthlyPrice;

  const inner = (
    <div
      className={cn(
        "flex h-full flex-col rounded-[inherit] p-7 sm:p-8",
        "bg-card"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/40">
            {tier.name}
          </p>
          <p className="mt-2 max-w-[18rem] text-sm leading-5 text-foreground-muted">
            {tier.description}
          </p>
        </div>

        {tier.highlighted ? (
          <span className="shrink-0 rounded-full border border-accent/35 bg-accent/[0.14] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-accent-light/90">
            Popular
          </span>
        ) : null}
      </div>

      <div className="mt-7 border-t border-border pt-7">
        <AnimatedPrice
          quarterly={quarterly}
          price={price}
          reducedMotion={reducedMotion}
        />

        {quarterly ? (
          <p className="mt-1 text-xs text-white/35">
            Billed quarterly — {pricingContent.quarterlyDiscount}
          </p>
        ) : (
          <p className="mt-1 text-xs text-transparent select-none">
            Billed monthly
          </p>
        )}
      </div>

      <ul className="mt-7 flex flex-1 flex-col gap-3.5">
        {tier.features.map((feature) => (
          <li
            key={feature.text}
            className={cn(
              "flex items-start gap-3 text-sm",
              feature.included ? "text-foreground-muted" : "text-white/28"
            )}
          >
            <span
              className={cn(
                "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border",
                feature.included
                  ? "border-accent/30 bg-accent/[0.10]"
                  : "border-white/[0.08] bg-transparent"
              )}
            >
              {feature.included ? (
                <Check
                  aria-hidden="true"
                  className="size-3 text-accent-light/90"
                  strokeWidth={2.5}
                />
              ) : (
                <X
                  aria-hidden="true"
                  className="size-3 text-white/30"
                  strokeWidth={2}
                />
              )}
            </span>
            {feature.text}
          </li>
        ))}
      </ul>

      <div className="mt-9">
        <Button
          href={tier.href}
          variant={tier.highlighted ? "primary" : "secondary"}
          className="w-full"
          size="lg"
        >
          {tier.cta}
        </Button>
      </div>
    </div>
  );

  if (tier.highlighted) {
    return (
      <Reveal delay={delay} className="h-full">
        <div
          aria-label={`${tier.name} pricing tier (most popular)`}
          className="relative h-full rounded-2xl p-px shadow-accent-sm transition-all duration-500 ease-premium hover:-translate-y-1.5 hover:shadow-accent-md"
          style={{
            background:
              "linear-gradient(145deg, rgba(179,179,179,0.22), rgba(115,115,115,0.16) 50%, rgba(179,179,179,0.08))"
          }}
        >
          {inner}
        </div>
      </Reveal>
    );
  }

  return (
    <Reveal delay={delay} className="h-full">
      <div
        aria-label={`${tier.name} pricing tier`}
        className="h-full rounded-2xl border border-border bg-card shadow-inset backdrop-blur-xl transition-all duration-500 ease-premium hover:-translate-y-1 hover:border-accent/20 hover:shadow-accent-xs"
      >
        {inner}
      </div>
    </Reveal>
  );
}

export function Pricing() {
  const reducedMotion = useReducedMotion() ?? false;
  const [quarterly, setQuarterly] = useState(false);

  return (
    <section
      id="pricing"
      aria-labelledby="pricing-heading"
      className="section-dark section-spacing relative scroll-mt-20 overflow-hidden border-y border-border"
    >
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-[-8rem] h-[28rem] w-[65rem] -translate-x-1/2 rounded-[100%] bg-accent/[0.16] blur-[150px]"
      />

      <div className="site-container relative">
        <Reveal>
          <div className="flex flex-col items-start gap-8 lg:flex-row lg:items-end lg:justify-between">
            <SectionHeading
              id="pricing-heading"
              eyebrow={pricingContent.eyebrow}
              title={pricingContent.title}
              description={pricingContent.description}
            />

            <div
              role="group"
              aria-label="Billing frequency"
              className="flex shrink-0 items-center gap-3 self-start lg:self-auto"
            >
              <span
                id="billing-monthly-label"
                className={cn(
                  "text-sm transition-colors duration-300",
                  !quarterly ? "text-white" : "text-white/40"
                )}
              >
                {pricingContent.toggle.monthly}
              </span>

              <button
                type="button"
                role="switch"
                aria-checked={quarterly}
                aria-label="Toggle quarterly billing"
                onClick={() => setQuarterly((q) => !q)}
                className="relative h-7 w-12 rounded-full border border-border bg-black/60 transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-light/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
              >
                <span
                  className={cn(
                    "absolute left-1 top-1 size-5 rounded-full bg-white/90 shadow-sm transition-transform duration-300 ease-premium",
                    quarterly ? "translate-x-5" : "translate-x-0"
                  )}
                />
              </button>

              <span
                id="billing-quarterly-label"
                className={cn(
                  "text-sm transition-colors duration-300",
                  quarterly ? "text-white" : "text-white/40"
                )}
              >
                {pricingContent.toggle.quarterly}
                <span className="ml-2 rounded-full border border-accent/30 bg-accent/[0.12] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-accent-light/85">
                  {pricingContent.quarterlyDiscount}
                </span>
              </span>
            </div>
          </div>
        </Reveal>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:mt-16 lg:grid-cols-3 lg:gap-6">
          {pricingTiers.map((tier, index) => (
            <TierCard
              key={tier.name}
              tier={tier}
              quarterly={quarterly}
              delay={index * 0.08}
              reducedMotion={reducedMotion}
            />
          ))}
        </div>

        <p className="mt-7 text-xs leading-5 text-white/28">
          All prices in USD. Fees cover strategy and management only. Media spend is billed separately at cost. Cancel or change tier with 30 days&apos; notice after the first 90-day term.
        </p>
      </div>
    </section>
  );
}
