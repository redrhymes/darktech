import type { Metadata } from "next";

import { CaseStudies } from "@/components/sections/CaseStudies";
import { CTABanner } from "@/components/sections/CTABanner";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Case studies from D2C brands, fintech startups and growth-stage companies that worked with Darktech."
};

export default function WorkPage() {
  return (
    <>
      <section className="section-dark section-spacing border-b border-border pt-36">
        <div className="site-container">
          <Reveal>
            <SectionHeading
              eyebrow="Selected work"
              title="Work built to deliver."
              description="Explore sample project stories and performance outcomes from our studio."
            />
          </Reveal>
        </div>
      </section>

      <CaseStudies />
      <CTABanner />
    </>
  );
}
