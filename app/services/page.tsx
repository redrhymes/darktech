import type { Metadata } from "next";

import { CTABanner } from "@/components/sections/CTABanner";
import { Services } from "@/components/sections/Services";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = {
  title: "Services",
  description:
    "SEO, paid media, social media marketing, brand strategy, web design and content creation — built as a connected growth system."
};

export default function ServicesPage() {
  return (
    <>
      <section className="section-dark section-spacing border-b border-border pt-36">
        <div className="site-container">
          <Reveal>
            <SectionHeading
              eyebrow="What we do"
              title="A full growth stack, managed as one."
              description="Six service disciplines, one operating team, one commercial target. Each can be retained independently or combined into an integrated programme."
            />
          </Reveal>
        </div>
      </section>

      <Services />
      <CTABanner />
    </>
  );
}
