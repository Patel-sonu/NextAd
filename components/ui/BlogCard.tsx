"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import SmartMediaImage from "@/components/ui/SmartMediaImage";
import { isDisplayableImage } from "@/data/cmsBlog";
import type { BlogPost } from "@/data/posts";

type BlogCardProps = {
  post: BlogPost;
  tone?: "light" | "dark";
};

export default function BlogCard({ post, tone = "light" }: BlogCardProps) {
  const hasImage = isDisplayableImage(post.image);
  const reduce = !!useReducedMotion();
  const isDark = tone === "dark";

  return (
    <motion.article
      whileHover={reduce ? undefined : { y: -6, scale: 1.01 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className={`group flex h-full flex-col overflow-hidden rounded-2xl border transition-[border-color,box-shadow] duration-300 focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-[#FF9B00] ${
        isDark
          ? "border-white/10 bg-[#071126]/90 text-white shadow-[0_14px_34px_rgba(3,8,20,0.45)] backdrop-blur-md hover:border-[#FF9B00]/45"
          : "border-slate-200/80 bg-white text-[#071B3A] shadow-[0_14px_34px_rgba(7,27,58,0.12)] hover:border-[#FF9B00]/40 hover:shadow-[0_22px_50px_rgba(124,58,237,0.22)]"
      }`}
    >
      <Link href={`/blog/${post.slug}`} className="flex h-full flex-col">
        {/* Top Cover Image (lazy loaded) */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0E0A21]">
          {hasImage ? (
            <SmartMediaImage
              src={post.image}
              alt={post.title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-[#071B3A] via-[#1B1445] to-[#F3292C]/70" />
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-35"
          />
        </div>

        {/* Card Body */}
        <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span
                className={`inline-block rounded-md px-2.5 py-1 text-xs font-semibold ${
                  isDark
                    ? "border border-[#FF9B00]/30 bg-[#FF9B00]/10 text-[#FF9B00]"
                    : "bg-indigo-50 text-indigo-700"
                }`}
              >
                {post.category}
              </span>
              <span
                className={`text-[11px] font-medium ${
                  isDark ? "text-white/50" : "text-slate-400"
                }`}
              >
                {post.readTime}
              </span>
            </div>

            <h3
              className={`mt-3 line-clamp-2 font-[family-name:var(--font-playfair)] text-lg font-bold leading-snug transition-colors duration-200 sm:text-[19px] ${
                isDark
                  ? "text-white group-hover:text-[#FF9B00]"
                  : "text-[#071B3A] group-hover:text-[#F3292C]"
              }`}
            >
              {post.title}
            </h3>

            <p
              className={`mt-2.5 line-clamp-3 text-sm leading-relaxed ${
                isDark ? "text-white/65" : "text-slate-600"
              }`}
            >
              {post.excerpt}
            </p>
          </div>

          <div
            className={`mt-5 flex items-center gap-1.5 border-t pt-4 text-sm font-semibold transition-colors duration-200 ${
              isDark
                ? "border-white/10 text-[#FF9B00] group-hover:text-white"
                : "border-slate-100 text-indigo-700 group-hover:text-[#F3292C]"
            }`}
          >
            <span>Read Blog</span>
            <ArrowRight
              size={15}
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:translate-x-1"
            />
          </div>
        </div>
      </Link>
    </motion.article>
  );
}
