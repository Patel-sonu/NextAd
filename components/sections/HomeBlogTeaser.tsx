import Link from "next/link";
import { ArrowRight } from "lucide-react";
import BlogCard from "@/components/ui/BlogCard";
import type { BlogPost } from "@/data/posts";

export default function HomeBlogTeaser({ posts }: { posts: BlogPost[] }) {
  const latestPosts = posts.slice(0, 3);
  if (latestPosts.length === 0) {
    return null;
  }

  return (
    <section
      id="latest-articles"
      aria-labelledby="latest-articles-heading"
      className="relative isolate overflow-hidden border-t border-white/10 bg-[#030814] px-4 py-16 text-white sm:px-8 sm:py-24 lg:px-10"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute -left-24 top-12 h-[380px] w-[380px] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(243,41,44,0.14) 0%, transparent 70%)",
          }}
        />
        <div
          className="absolute bottom-0 right-0 h-[380px] w-[380px] rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(255,155,0,0.12) 0%, transparent 70%)",
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1380px]">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm font-semibold text-[#FF9B00] backdrop-blur-sm">
              NextAd Insights
            </p>
            <h2
              id="latest-articles-heading"
              className="mt-4 font-[family-name:var(--font-playfair)] text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl"
            >
              Latest articles
            </h2>
          </div>

          <Link
            href="/blog"
            className="group inline-flex w-fit items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-[#FF9B00] transition-colors hover:border-[#FF9B00]/55 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9B00]"
          >
            Read all articles
            <ArrowRight
              size={16}
              aria-hidden="true"
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {latestPosts.map((post) => (
            <BlogCard key={post.slug} post={post} />
          ))}
        </div>
      </div>
    </section>
  );
}
