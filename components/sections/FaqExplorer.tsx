"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import type { FaqCategory, FaqItem } from "@/data/faq";
import { sanitizeHref } from "@/src/lib/url";
import { siteConfig } from "@/src/lib/siteConfig";
import WhatsAppIcon from "@/components/ui/WhatsAppIcon";

const EASE = [0.16, 1, 0.3, 1] as const;

type FilterCategory = "All" | FaqCategory;

export default function FaqExplorer({
  items,
  categories,
  whatsappNumber = siteConfig.whatsappNumber,
}: {
  items: FaqItem[];
  categories: FaqCategory[];
  whatsappNumber?: string;
}) {
  const activeWhatsapp = (whatsappNumber || siteConfig.whatsappNumber).replace(/\D/g, "");
  const reduceMotion = !!useReducedMotion();
  const [selectedCategory, setSelectedCategory] =
    useState<FilterCategory>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  // Sync deep-linked hash on initial mount (#faq-id)
  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, "");
    if (!hash) return;
    const match = items.find((item) => item.id === hash);
    if (!match) return;

    const timer = window.setTimeout(() => {
      setSelectedCategory("All");
      setSearchQuery("");
      setOpenId(match.id);
      window.setTimeout(() => {
        document.getElementById(match.id)?.scrollIntoView({
          behavior: reduceMotion ? "auto" : "smooth",
          block: "start",
        });
      }, 60);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [items, reduceMotion]);

  const categoryCounts = useMemo(() => {
    const counts: Record<FaqCategory, number> = {
      General: 0,
      SEO: 0,
      "Google Ads": 0,
      "Meta & Social": 0,
      Creative: 0,
      "Process & Reporting": 0,
    };
    for (const item of items) {
      counts[item.category] += 1;
    }
    return counts;
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedCategory !== "All" && item.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [items, selectedCategory, searchQuery]);

  const handleToggle = (id: string) => {
    setOpenId((prev) => {
      const next = prev === id ? null : id;
      if (typeof window !== "undefined") {
        const nextUrl = next
          ? `${window.location.pathname}${window.location.search}#${next}`
          : `${window.location.pathname}${window.location.search}`;
        window.history.replaceState(null, "", nextUrl);
      }
      return next;
    });
  };

  const resetFilters = () => {
    setSelectedCategory("All");
    setSearchQuery("");
  };

  return (
    <div className="mt-12 grid grid-cols-1 gap-8 lg:mt-16 lg:grid-cols-[310px_minmax(0,1fr)] lg:gap-10">
      {/* Sticky Desktop Sidebar / Mobile Scrollable Chips + Search */}
      <aside aria-label="Filter FAQs" className="min-w-0 lg:sticky lg:top-28 lg:self-start">
        <div className="rounded-2xl border border-[#1E3A6D] bg-[#0B1E3F]/90 p-5 shadow-xl backdrop-blur-sm">
          <label
            htmlFor="faq-search"
            className="block text-xs font-bold uppercase tracking-widest text-[#FF9B00]"
          >
            Search questions
          </label>
          <div className="relative mt-2.5">
            <Search
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              id="faq-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search questions..."
              className="w-full rounded-xl border border-white/15 bg-[#071B3A] py-2.5 pl-10 pr-9 text-sm text-white placeholder:text-slate-400 transition-colors focus:border-[#FF9B00] focus:outline-none focus:ring-2 focus:ring-[#FF9B00]/25"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-white focus-visible:outline-2 focus-visible:outline-[#FF9B00]"
              >
                <X size={14} aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="mt-5">
            <p className="text-xs font-bold uppercase tracking-widest text-slate-300">
              Categories
            </p>
            <div className="mt-2.5 flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
              <button
                type="button"
                aria-pressed={selectedCategory === "All"}
                onClick={() => setSelectedCategory("All")}
                className={`flex shrink-0 cursor-pointer items-center justify-between gap-2.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9B00] sm:text-sm ${
                  selectedCategory === "All"
                    ? "border-[#FF9B00]/60 bg-[#FF9B00]/15 text-[#FF9B00]"
                    : "border-white/10 bg-[#071B3A]/70 text-slate-200 hover:border-white/25 hover:text-white"
                }`}
              >
                <span>All</span>
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-bold">
                  {items.length}
                </span>
              </button>

              {categories.map((cat) => {
                const isActive = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setSelectedCategory(cat)}
                    className={`flex shrink-0 cursor-pointer items-center justify-between gap-2.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9B00] sm:text-sm ${
                      isActive
                        ? "border-[#FF9B00]/60 bg-[#FF9B00]/15 text-[#FF9B00]"
                        : "border-white/10 bg-[#071B3A]/70 text-slate-200 hover:border-white/25 hover:text-white"
                    }`}
                  >
                    <span className="whitespace-nowrap">{cat}</span>
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-bold">
                      {categoryCounts[cat]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </aside>

      {/* Accordion List + Empty State + Still Have Questions */}
      <div className="min-w-0 space-y-6">
        {filteredItems.length === 0 ? (
          <div className="rounded-2xl border border-[#1E3A6D] bg-[#0B1E3F] p-5 text-center shadow-xl sm:p-8">
            <h2 className="font-[family-name:var(--font-playfair)] text-2xl font-bold text-white">
              No matching questions found
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
              Try a different keyword, reset your filters, or ask our team
              directly.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:border-[#FF9B00]/60 hover:text-[#FF9B00] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9B00]"
              >
                <RotateCcw size={15} aria-hidden="true" />
                Reset filters
              </button>
              <Link
                href="/contact-us"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#F3292C] to-[#E01E21] px-5 py-2.5 text-sm font-bold text-white transition-transform hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9B00]"
              >
                Ask on our contact page
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <AnimatePresence mode="popLayout" initial={false}>
              {filteredItems.map((faq, index) => {
                const isOpen = openId === faq.id;
                const btnId = `faq-btn-${faq.id}`;
                const panelId = `faq-panel-${faq.id}`;

                return (
                  <motion.article
                    key={faq.id}
                    id={faq.id}
                    layout={!reduceMotion}
                    initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
                    transition={{
                      duration: reduceMotion ? 0 : 0.25,
                      delay: reduceMotion ? 0 : Math.min(index * 0.03, 0.18),
                      ease: EASE,
                    }}
                    className={`scroll-mt-28 rounded-2xl border bg-[#0B1E3F] text-white shadow-xl transition-colors ${
                      isOpen
                        ? "border-[#FF9B00]/55"
                        : "border-[#1E3A6D] hover:border-[#F3292C]/45"
                    }`}
                  >
                    <h3 className="m-0">
                      <button
                        id={btnId}
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => handleToggle(faq.id)}
                        className="flex w-full cursor-pointer items-start justify-between gap-4 rounded-2xl p-6 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#FF9B00] sm:p-7"
                      >
                        <div className="min-w-0 flex-1">
                          <span className="inline-block rounded-full border border-white/10 bg-[#071B3A] px-2.5 py-0.5 text-[11px] font-semibold text-[#FF9B00]">
                            {faq.category}
                          </span>
                          <span className="mt-2 block font-[family-name:var(--font-playfair)] text-lg font-bold text-white sm:text-xl">
                            {faq.question}
                          </span>
                        </div>
                        <motion.span
                          animate={reduceMotion ? undefined : { rotate: isOpen ? 180 : 0 }}
                          transition={{ duration: reduceMotion ? 0 : 0.22, ease: EASE }}
                          className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white/80 ${
                            reduceMotion && isOpen ? "rotate-180" : ""
                          }`}
                        >
                          <ChevronDown size={18} aria-hidden="true" />
                        </motion.span>
                      </button>
                    </h3>

                    {/* Answer text always remains in SSR HTML (never unmounted) so crawlers read it */}
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={btnId}
                      initial={false}
                      animate={{
                        height: isOpen ? "auto" : 0,
                        opacity: isOpen ? 1 : 0,
                      }}
                      transition={{ duration: reduceMotion ? 0 : 0.26, ease: EASE }}
                      className={`overflow-hidden ${isOpen ? "visible" : "invisible"}`}
                    >
                      <div className="border-t border-white/10 px-6 pb-6 pt-4 sm:px-7 sm:pb-7">
                        <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
                          {faq.answer}
                        </p>

                        {faq.links && faq.links.length > 0 && (
                          <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-white/10 pt-3.5 text-xs">
                            <span className="font-semibold uppercase tracking-wider text-slate-400">
                              Related:
                            </span>
                            {faq.links
                              .map((link) => ({
                                ...link,
                                safeHref: sanitizeHref(link.href),
                              }))
                              .filter((link) => Boolean(link.safeHref))
                              .map((link) => {
                                const isExternal = link.safeHref.startsWith("http");
                                return (
                                  <Link
                                    key={`${faq.id}-${link.safeHref}`}
                                    href={link.safeHref}
                                    target={isExternal ? "_blank" : undefined}
                                    rel={isExternal ? "noopener noreferrer" : undefined}
                                    tabIndex={isOpen ? undefined : -1}
                                    className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1 font-semibold text-[#FF9B00] transition-colors hover:border-[#FF9B00]/60 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9B00]"
                                  >
                                    {link.label}
                                    <ArrowRight size={12} aria-hidden="true" />
                                  </Link>
                                );
                              })}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </div>
        )}

        {/* Still have questions? Card */}
        <section
          aria-labelledby="faq-contact-heading"
          className="rounded-2xl border border-[#1E3A6D] bg-gradient-to-r from-[#0B1E3F] to-[#081733] p-7 shadow-xl sm:p-8"
        >
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2
                id="faq-contact-heading"
                className="font-[family-name:var(--font-playfair)] text-2xl font-bold text-white"
              >
                Still have questions?
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-300">
                Discuss your business goals in a free initial review or message
                our team directly on WhatsApp.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/contact-us"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#F3292C] to-[#E01E21] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#F3292C]/30 transition-transform hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9B00]"
              >
                Contact Us
                <ArrowRight size={15} aria-hidden="true" />
              </Link>

              {activeWhatsapp && (
                <a
                  href={`https://wa.me/${activeWhatsapp}?text=${encodeURIComponent(
                    "Hi NextAd, I have a question from your FAQ page.",
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#25D366]/45 bg-[#25D366]/10 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#25D366] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]"
                >
                  <WhatsAppIcon size={16} aria-hidden="true" />
                  WhatsApp NextAd
                </a>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
