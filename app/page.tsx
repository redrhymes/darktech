import { About } from "@/components/sections/About";
import { CaseStudies } from "@/components/sections/CaseStudies";
import { CTABanner } from "@/components/sections/CTABanner";
import { Hero } from "@/components/sections/Hero";
import { HomeServices } from "@/components/sections/HomeServices";
import { Insights } from "@/components/sections/Insights";
import { Process } from "@/components/sections/Process";
import { Testimonials } from "@/components/sections/Testimonials";

export default function HomePage() {
  return (
    <>
      <div>
        <Hero />
        <About />
      </div>
      <CaseStudies />
      <HomeServices />
      <Process />
      <Testimonials />
      <Insights />
      <CTABanner />
    </>
  );
}
