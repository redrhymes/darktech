import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { caseStudies } from "@/lib/data";

type WorkDetailPageProps = {
  params: { slug: string };
};

export function generateMetadata({
  params
}: WorkDetailPageProps): Metadata {
  const project = caseStudies.find((item) => item.slug === params.slug);
  return {
    title: project ? `${project.title} — Work` : "Project not found",
    description: project?.result ?? "Selected work from our studio."
  };
}

export default function WorkDetailPage({ params }: WorkDetailPageProps) {
  const project = caseStudies.find((item) => item.slug === params.slug);
  if (!project) notFound();

  return (
    <section className="section-dark min-h-[70vh] px-5 pb-24 pt-36 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/work"
          className="inline-flex items-center text-xs font-semibold uppercase tracking-[0.18em] text-black/60 transition-colors hover:text-black"
        >
          ← All work
        </Link>
        <p className="mt-16 text-xs font-semibold uppercase tracking-[0.22em] text-black/50">
          {project.category}
        </p>
        <h1 className="mt-5 max-w-4xl font-heading text-5xl font-medium leading-[1.02] tracking-[-0.05em] text-black sm:text-7xl">
          {project.title}
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-black/65">
          {project.result}
        </p>
        <div className="mt-12 border-t border-black/10 pt-7">
          <p className="max-w-2xl text-sm leading-7 text-black/65 sm:text-base">
            Project details are being prepared.
          </p>
          <p className="mt-4 text-xs uppercase tracking-[0.16em] text-black/40">
            Sample portfolio content
          </p>
        </div>
      </div>
    </section>
  );
}
