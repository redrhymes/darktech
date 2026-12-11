import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { insightPosts } from "@/lib/data";

type BlogDetailPageProps = {
  params: { slug: string };
};

export function generateMetadata({
  params
}: BlogDetailPageProps): Metadata {
  const post = insightPosts.find((item) => item.slug === params.slug);
  return {
    title: post ? post.title : "Article not found",
    description: post?.excerpt ?? "Insights from our studio."
  };
}

export default function BlogDetailPage({ params }: BlogDetailPageProps) {
  const post = insightPosts.find((item) => item.slug === params.slug);
  if (!post) notFound();

  return (
    <section className="section-dark min-h-[70vh] px-5 pb-24 pt-36 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-4xl">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent-light/75">
          {post.category}
        </p>
        <h1 className="mt-5 max-w-4xl font-heading text-5xl font-medium leading-[1.02] tracking-[-0.05em] text-white sm:text-7xl">
          {post.title}
        </h1>
        <p className="mt-6 text-sm text-white/45">{post.readTime}</p>

        <div className="mt-12 border-t border-border pt-7">
          <p className="text-base leading-8 text-foreground-muted">
            Article coming soon
          </p>
        </div>
      </div>
    </section>
  );
}
