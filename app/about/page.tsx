import type { Metadata } from "next";

import { CTABanner } from "@/components/sections/CTABanner";
import { GlassCard } from "@/components/ui/GlassCard";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  title: "About",
  description:
    "Darktech is a dark-tech digital studio built on the belief that great marketing is commercially disciplined, not just creatively ambitious."
};

const values = [
  {
    title: "Commercial first",
    description:
      "Every decision is tested against a revenue or margin outcome. We do not optimise for activity metrics."
  },
  {
    title: "Radical transparency",
    description:
      "We share the bad numbers as quickly as the good ones. Reports reflect reality, not a managed narrative."
  },
  {
    title: "One team, one goal",
    description:
      "Strategy, creative and media sit together. When they share a target, they stop optimising against each other."
  },
  {
    title: "Long-term thinking",
    description:
      "We build systems that keep working. Quick wins matter, but we will not sacrifice compounding for a good month."
  }
] as const;

const team = [
  { name: "Sarah Lund", role: "Founder & Strategy", initials: "SL" },
  { name: "Marcus Webb", role: "Head of Paid Media", initials: "MW" },
  { name: "Rina Okafor", role: "Creative Director", initials: "RO" },
  { name: "Jonas Park", role: "Head of SEO", initials: "JP" }
] as const;

export default function AboutPage() {
  return (
    <>
      <section className="section-dark section-spacing border-b border-border pt-36">
        <div className="site-container">
          <Reveal>
            <SectionHeading
              eyebrow="Our story"
              title="Built to care about the right metrics."
              description="Darktech started because the founders kept seeing the same problem: agencies that were excellent at their channel and indifferent to the business they were supposed to be growing. We set out to build the opposite."
            />
          </Reveal>
        </div>
      </section>

      <section className="section-dark section-spacing border-b border-border">
        <div className="site-container">
          <Reveal>
            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.22em] text-white/35">
              Mission
            </p>
            <p className="max-w-3xl text-balance font-heading text-3xl font-medium leading-[1.15] tracking-[-0.045em] text-white sm:text-4xl lg:text-5xl">
              &ldquo;To be the agency we wished existed: commercially rigorous,
              creatively ambitious and honest about what is and is not working.&rdquo;
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section-dark section-spacing border-b border-border">
        <div className="site-container">
          <Reveal>
            <SectionHeading eyebrow="Values" title="How we operate." />
          </Reveal>

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value, index) => (
              <Reveal key={value.title} delay={index * 0.08}>
                <GlassCard className="h-full p-6 sm:p-7">
                  <h3 className="font-heading text-lg font-medium tracking-[-0.03em] text-white">
                    {value.title}
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-foreground-muted">
                    {value.description}
                  </p>
                </GlassCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section-dark section-spacing">
        <div className="site-container">
          <Reveal>
            <SectionHeading eyebrow="The team" title="The people behind the work." />
          </Reveal>

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((member, index) => (
              <Reveal key={member.name} delay={index * 0.08}>
                <GlassCard className="p-6 sm:p-7">
                  <div className="grid size-14 place-items-center rounded-2xl border border-accent/20 bg-accent/[0.08] font-heading text-lg font-semibold tracking-[-0.02em] text-white/80">
                    {member.initials}
                  </div>
                  <p className="mt-5 font-heading text-lg font-medium tracking-[-0.03em] text-white">
                    {member.name}
                  </p>
                  <p className="mt-1 text-sm text-white/45">{member.role}</p>
                </GlassCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CTABanner />
    </>
  );
}
