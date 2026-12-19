"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import SmartMediaImage from "@/components/ui/SmartMediaImage";
import { isDisplayableImage } from "@/data/cmsBlog";
import type { BlogPost } from "@/data/posts";

type BlogCardProps = {
  post: BlogPost;
};

export default function BlogCard({ post }: BlogCardProps) {
  const hasImage = isDisplayableImage(post.image);
  const reduce = !!useReducedMotion();

  return (
    <motion.article
      whileHover={reduce ? undefined : { y: -7, scale: 1.01 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white text-[#071B3A] shadow-[0_14px_34px_rgba(7,27,58,0.12)] transition-[border-color,box-shadow] duration-300 hover:border-[#FF9B00]/40 hover:shadow-[0_22px_50px_rgba(124,58,237,0.22)] focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-[#FF9B00]"
    >
      <Link href={`/blog/${post.slug}`} prefetch={false} className="flex h-full flex-col">
        {/* Top Cover Image */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0E0A21]">
          {hasImage ? (
            <SmartMediaImage
              src={post.image}
              alt={post.title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-[#071B3A] via-[#1B1445] to-[#F3292C]/70" />
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-30"
          />
        </div>

        {/* White Card Body */}
        <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-block rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                {post.category}
              </span>
              <span className="text-[11px] font-medium text-slate-400">
                {post.readTime}
              </span>
            </div>

            <h3 className="mt-3 line-clamp-2 font-[family-name:var(--font-playfair)] text-lg font-bold leading-snug text-[#071B3A] transition-colors duration-200 group-hover:text-[#F3292C] sm:text-[19px]">
              {post.title}
            </h3>

            <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-slate-600">
              {post.excerpt}
            </p>
          </div>

          <div className="mt-5 flex items-center gap-1.5 border-t border-slate-100 pt-4 text-sm font-semibold text-indigo-700 transition-colors duration-200 group-hover:text-[#F3292C]">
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
