"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import BlogCard from "@/components/ui/BlogCard";
import SmartMediaImage from "@/components/ui/SmartMediaImage";
import BlogAnimatedBackground from "@/components/sections/BlogAnimatedBackground";
import {
  isDisplayableImage,
  makeBlogSlug,
  sortBlogsByLatest,
  type BlogCategoryGroupItem,
} from "@/data/cmsBlog";
import {
  blogCategoryGroups as defaultCategoryGroups,
  posts as defaultPosts,
  type BlogPost,
} from "@/data/posts";

const POSTS_PER_PAGE = 6;
const EASE = [0.16, 1, 0.3, 1] as const;

type FilterSelection =
  | { type: "all" }
  | { type: "group"; value: string }
  | { type: "subcategory"; value: string };

export default function BlogExplorer({
  initialCategory,
  posts: passedPosts,
  categoryGroups: passedCategoryGroups,
}: {
  initialCategory?: string;
  posts?: BlogPost[];
  categoryGroups?: BlogCategoryGroupItem[];
}) {
  const [posts, setPosts] = useState<BlogPost[]>(passedPosts ?? defaultPosts);
  const [blogCategoryGroups, setBlogCategoryGroups] = useState<BlogCategoryGroupItem[]>(
    () =>
      passedCategoryGroups ??
      defaultCategoryGroups.map((g) => ({ group: g.group, items: [...g.items] })),
  );
  const reduce = !!useReducedMotion();
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (passedPosts) return;
    const controller = new AbortController();

    async function loadBlogs() {
      try {
        const response = await fetch("/api/blogs", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) return;
        const data = (await response.json()) as {
          posts?: BlogPost[];
          categoryGroups?: BlogCategoryGroupItem[];
        };
        if (Array.isArray(data.posts)) {
          setPosts(data.posts);
        }
        if (Array.isArray(data.categoryGroups)) {
          setBlogCategoryGroups(data.categoryGroups);
        }
      } catch {
        // Keep server-rendered posts if the API fetch is aborted or unavailable.
      }
    }

    void loadBlogs();
    return () => controller.abort();
  }, [passedPosts]);

  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState<FilterSelection>(() => {
    if (!initialCategory) return { type: "all" };
    const targetLower = initialCategory.toLowerCase();
    const targetSlug = makeBlogSlug(initialCategory);
    const matchedGroup = blogCategoryGroups.find(
      (g) =>
        g.group.toLowerCase() === targetLower ||
        makeBlogSlug(g.group) === targetSlug,
    );
    if (matchedGroup) return { type: "group", value: matchedGroup.group };
    const matchedSub = blogCategoryGroups
      .flatMap((g) => g.items)
      .find(
        (item) =>
          item.toLowerCase() === targetLower ||
          makeBlogSlug(item) === targetSlug,
      );
    if (matchedSub) return { type: "subcategory", value: matchedSub };
    return { type: "all" };
  });
  const [currentPage, setCurrentPage] = useState(1);

  const filteredPosts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const matched = posts.filter((post) => {
      const matchesQuery = query
        ? [
            post.title,
            post.excerpt,
            post.category,
            post.categoryGroup,
            post.subcategory,
          ].some((field) => field.toLowerCase().includes(query))
        : true;
      const matchesFilter =
        filter.type === "all"
          ? true
          : filter.type === "group"
            ? post.categoryGroup === filter.value
            : post.subcategory === filter.value;
      return matchesQuery && matchesFilter;
    });
    return sortBlogsByLatest(matched);
  }, [posts, searchQuery, filter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredPosts.length / POSTS_PER_PAGE),
  );
  const safePage = Math.min(currentPage, totalPages);

  const paginatedPosts = useMemo(() => {
    const start = (safePage - 1) * POSTS_PER_PAGE;
    return filteredPosts.slice(start, start + POSTS_PER_PAGE);
  }, [filteredPosts, safePage]);

  const popularReads = posts.slice(0, 3);

  const handleFilterChange = (next: FilterSelection) => {
    setFilter(next);
    setCurrentPage(1);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const resetAll = () => {
    setSearchQuery("");
    setFilter({ type: "all" });
    setCurrentPage(1);
  };

  const goToPage = (page: number) => {
    const clamped = Math.max(1, Math.min(totalPages, page));
    setCurrentPage(clamped);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const subcategoryCount = (sub: string) =>
    posts.filter((p) => p.subcategory === sub).length;

  const groupCount = (group: string) =>
    posts.filter((p) => p.categoryGroup === group).length;

  const hasActiveFilter =
    filter.type !== "all" || searchQuery.trim().length > 0;

  const startIndex =
    filteredPosts.length === 0 ? 0 : (safePage - 1) * POSTS_PER_PAGE + 1;
  const endIndex = Math.min(safePage * POSTS_PER_PAGE, filteredPosts.length);

  return (
    <section
      aria-labelledby="blog-page-heading"
      className="relative isolate min-h-screen overflow-hidden bg-[#110B29] pb-24 pt-32 sm:pt-36"
    >
      <BlogAnimatedBackground />

      <div
        ref={topRef}
        className="relative z-10 mx-auto max-w-[1600px] scroll-mt-28 px-4 sm:px-8 lg:px-10"
      >
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap items-center gap-2 text-xs text-white/55 sm:text-sm"
        >
          <Link href="/" className="transition-colors hover:text-white">
            Home
          </Link>
          <ChevronRight size={14} aria-hidden="true" />
          <span aria-current="page" className="font-medium text-white/90">
            Blog
          </span>
        </nav>

        {/* Top Heading matching reference screenshot */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-[#FF9B00] backdrop-blur-sm">
              NextAd Insights
            </p>
            <h1
              id="blog-page-heading"
              className="mt-3 font-[family-name:var(--font-playfair)] text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl"
            >
              Latest Blogs
            </h1>
          </div>

          <p className="text-sm font-medium text-white/75">
            Showing{" "}
            <span className="font-bold text-white">
              {startIndex}–{endIndex}
            </span>{" "}
            of <span className="font-bold text-white">{filteredPosts.length}</span>{" "}
            articles
          </p>
        </div>

        {/* Main layout: professional filters sidebar + responsive blog cards */}
        <div className="flex flex-col items-start gap-8 lg:flex-row lg:gap-10">
          {/* LEFT SIDEBAR */}
          <motion.aside
            aria-label="Blog filters and popular reads"
            initial={reduce ? false : { opacity: 0, x: -18 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="w-full shrink-0 lg:sticky lg:top-28 lg:w-[340px] xl:w-[360px] 2xl:w-[390px]"
          >
            <div className="rounded-3xl border border-white/30 bg-white p-6 text-[#071B3A] shadow-[0_24px_70px_rgba(4,8,24,0.28)]">
              <div className="mb-5">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-indigo-600">
                  Blog Library
                </p>
                <h2 className="mt-1 font-[family-name:var(--font-playfair)] text-xl font-bold text-[#071B3A]">
                  Explore insights
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Find practical ideas for your next growth move.
                </p>
              </div>

              {/* Search by Title */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                }}
                className="relative flex items-center"
              >
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder="Search by title..."
                  aria-label="Search blogs by title"
                  className="w-full rounded-l-lg border border-r-0 border-slate-200 bg-slate-50 py-2.5 pl-3.5 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => handleSearchChange("")}
                    aria-label="Clear search"
                    className="absolute right-11 rounded p-1 text-slate-400 hover:text-slate-700"
                  >
                    <X size={14} />
                  </button>
                )}
                <button
                  type="submit"
                  aria-label="Search"
                  className="flex h-[42px] w-10 shrink-0 items-center justify-center rounded-r-lg bg-indigo-600 text-white transition-colors hover:bg-[#F3292C]"
                >
                  <Search size={17} />
                </button>
              </form>

              {/* Categories */}
              <div className="mt-6">
                <h2 className="text-sm font-bold text-indigo-700">Categories</h2>

                <button
                  type="button"
                  onClick={() => handleFilterChange({ type: "all" })}
                  className={`mt-3 flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-semibold transition-colors ${
                    filter.type === "all"
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <span>All Resources</span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-xs font-bold text-slate-500 shadow-xs">
                    {posts.length}
                  </span>
                </button>

                <div className="mt-4 space-y-5">
                  {blogCategoryGroups.map((group) => {
                    const isGroupActive =
                      filter.type === "group" && filter.value === group.group;

                    return (
                      <div key={group.group}>
                        <button
                          type="button"
                          onClick={() =>
                            handleFilterChange({
                              type: "group",
                              value: group.group,
                            })
                          }
                          className={`flex w-full items-center justify-between text-left text-xs font-bold tracking-tight transition-colors ${
                            isGroupActive
                              ? "text-[#F3292C]"
                              : "text-[#071B3A] hover:text-indigo-700"
                          }`}
                        >
                          <span>{group.group}</span>
                          <span className="text-[11px] font-semibold text-slate-400">
                            {groupCount(group.group)}
                          </span>
                        </button>

                        <ul className="mt-2 space-y-1">
                          {group.items.map((item) => {
                            const isSubActive =
                              filter.type === "subcategory" &&
                              filter.value === item;
                            return (
                              <li key={item}>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleFilterChange({
                                      type: "subcategory",
                                      value: item,
                                    })
                                  }
                                  className={`flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-xs transition-colors ${
                                    isSubActive
                                      ? "bg-indigo-50 font-semibold text-indigo-700"
                                      : "text-slate-600 hover:bg-slate-50 hover:text-indigo-700"
                                  }`}
                                >
                                  <span className="flex items-center gap-1.5 truncate">
                                    <span className="text-indigo-400">»</span>
                                    <span className="truncate">{item}</span>
                                  </span>
                                  <span className="ml-2 shrink-0 text-[11px] text-slate-400">
                                    {subcategoryCount(item)}
                                  </span>
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Popular Reads inside sidebar so sidebar has rich visible content */}
              <div className="mt-6 border-t border-slate-100 pt-5">
                <h2 className="text-sm font-bold text-[#071B3A]">
                  Popular Reads
                </h2>
                <div className="mt-3 space-y-3">
                  {popularReads.map((item) => (
                    <Link
                      key={item.id}
                      href={`/blog/${item.slug}`}
                      className="group flex items-start gap-3 rounded-xl p-1.5 transition-colors hover:bg-slate-50"
                    >
                      <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                        {isDisplayableImage(item.image) && (
                          <SmartMediaImage
                            src={item.image}
                            alt={item.title}
                            fill
                            sizes="64px"
                            className="object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="line-clamp-2 text-xs font-semibold leading-snug text-[#071B3A] transition-colors group-hover:text-[#F3292C]">
                          {item.title}
                        </p>
                        <p className="mt-1 text-[11px] text-slate-400">
                          {item.readTime}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </motion.aside>

          {/* RIGHT MAIN AREA */}
          <div className="w-full min-w-0 flex-1">
            {/* Active filter banner */}
            {hasActiveFilter && (
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white backdrop-blur-md">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-white/70">Active filter:</span>
                  {filter.type !== "all" && (
                    <span className="rounded-full bg-[#FF9B00]/20 px-3 py-0.5 text-xs font-semibold text-[#FF9B00]">
                      {filter.value}
                    </span>
                  )}
                  {searchQuery.trim() && (
                    <span className="rounded-full bg-white/15 px-3 py-0.5 text-xs font-semibold text-white">
                      Title: &ldquo;{searchQuery.trim()}&rdquo;
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={resetAll}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF9B00] hover:text-white"
                >
                  <RotateCcw size={13} />
                  Reset filters
                </button>
              </div>
            )}

            {/* Cards Grid */}
            {paginatedPosts.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                {paginatedPosts.map((post, index) => (
                  <motion.div
                    key={post.id}
                    initial={reduce ? false : { opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.4,
                      delay: index * 0.05,
                      ease: EASE,
                    }}
                  >
                    <BlogCard post={post} />
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-white/15 bg-white/10 p-6 text-center text-white backdrop-blur-md sm:p-12">
                <p className="font-[family-name:var(--font-playfair)] text-2xl font-bold">
                  No matching articles found
                </p>
                <p className="mt-2 text-sm text-white/75">
                  Try searching with a different keyword in the title or switch
                  back to all resources.
                </p>
                <button
                  type="button"
                  onClick={resetAll}
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#F3292C] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#FF9B00] hover:text-[#071B3A]"
                >
                  <RotateCcw size={15} />
                  Show All Resources
                </button>
              </div>
            )}

            {/* Pagination */}
            {filteredPosts.length > POSTS_PER_PAGE && (
              <nav
                aria-label="Blog pagination"
                className="ml-auto mt-8 flex w-fit max-w-full flex-wrap items-center justify-end gap-1.5 rounded-xl border border-white/15 bg-white/10 p-2 text-white backdrop-blur-md"
              >
                <button
                  type="button"
                  disabled={safePage === 1}
                  onClick={() => goToPage(safePage - 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/20 bg-white/5 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:border-[#FF9B00]/60 hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={14} />
                  Previous
                </button>

                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (page) => {
                      const active = page === safePage;
                      return (
                        <button
                          key={page}
                          type="button"
                          aria-current={active ? "page" : undefined}
                          onClick={() => goToPage(page)}
                          className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold transition-all ${
                            active
                              ? "bg-gradient-to-r from-[#F3292C] to-[#FF9B00] text-white shadow-[0_0_20px_rgba(243,41,44,0.45)]"
                              : "border border-white/15 bg-white/5 text-white/80 hover:bg-white/15 hover:text-white"
                          }`}
                        >
                          {page}
                        </button>
                      );
                    },
                  )}
                </div>

                <button
                  type="button"
                  disabled={safePage === totalPages}
                  onClick={() => goToPage(safePage + 1)}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/20 bg-white/5 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:border-[#FF9B00]/60 hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={14} />
                </button>
              </nav>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
