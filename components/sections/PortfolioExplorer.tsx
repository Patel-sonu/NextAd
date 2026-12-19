'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Search,
  X,
} from 'lucide-react'
import PortfolioCard from '@/components/ui/PortfolioCard'
import BlogAnimatedBackground from '@/components/sections/BlogAnimatedBackground'
import { sortPortfolioByLatest } from '@/data/cmsPortfolio'
import { defaultPortfolioItems, type PortfolioItem } from '@/data/portfolio'

const ITEMS_PER_PAGE = 10
const EASE = [0.16, 1, 0.3, 1] as const

export default function PortfolioExplorer({
  items: passedItems,
}: {
  items?: PortfolioItem[]
}) {
  const [items, setItems] = useState<PortfolioItem[]>(
    passedItems ?? defaultPortfolioItems,
  )
  const [selectedIndustry, setSelectedIndustry] = useState<string>('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const reduce = !!useReducedMotion()
  const topRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const controller = new AbortController()
    async function loadPortfolio() {
      try {
        const response = await fetch('/api/portfolio-items', {
          cache: 'no-store',
          signal: controller.signal,
        })
        if (!response.ok) return
        const data = (await response.json()) as { items?: PortfolioItem[] }
        if (Array.isArray(data.items)) {
          setItems(data.items)
        }
      } catch {
        // Keep SSR items if fetch is aborted or unavailable.
      }
    }
    void loadPortfolio()
    return () => controller.abort()
  }, [])

  const industries = useMemo(() => {
    const set = new Set<string>()
    for (const item of items) {
      if (item.industry?.trim()) set.add(item.industry.trim())
    }
    return ['All', ...Array.from(set)]
  }, [items])

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const matched = items.filter((item) => {
      const matchesIndustry =
        selectedIndustry === 'All' || item.industry === selectedIndustry
      const matchesQuery = q
        ? [item.title, item.summary, item.client, item.category, item.industry]
            .filter(Boolean)
            .some((field) => field.toLowerCase().includes(q))
        : true
      return matchesIndustry && matchesQuery
    })
    return sortPortfolioByLatest(matched)
  }, [items, selectedIndustry, searchQuery])

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / ITEMS_PER_PAGE))
  const safePage = Math.min(currentPage, totalPages)
  const paginatedItems = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE
    return filteredItems.slice(start, start + ITEMS_PER_PAGE)
  }, [filteredItems, safePage])

  function goToPage(page: number) {
    const clamped = Math.max(1, Math.min(totalPages, page))
    setCurrentPage(clamped)
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function resetAll() {
    setSelectedIndustry('All')
    setSearchQuery('')
    setCurrentPage(1)
  }

  return (
    <section
      aria-labelledby="portfolio-page-heading"
      className="relative isolate min-h-screen overflow-hidden bg-[#030814] pb-24 pt-32 sm:pt-36"
    >
      <BlogAnimatedBackground />

      <div
        ref={topRef}
        className="relative z-10 mx-auto max-w-[1440px] scroll-mt-28 px-4 sm:px-8 lg:px-10"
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
            Portfolio
          </span>
        </nav>

        <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-[#FF9B00] backdrop-blur-sm">
              NextAd Case Studies
            </p>
            <h1
              id="portfolio-page-heading"
              className="mt-3 font-[family-name:var(--font-playfair)] text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl"
            >
              Our Portfolio
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/70 sm:text-base">
              Real campaigns, conversion systems, and measurable growth results built for ambitious brands.
            </p>
          </div>

          {/* Search input */}
          <form
            onSubmit={(e) => e.preventDefault()}
            className="relative flex w-full max-w-sm items-center"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setCurrentPage(1)
              }}
              placeholder="Search projects..."
              aria-label="Search portfolio projects"
              className="w-full rounded-l-xl border border-r-0 border-white/15 bg-white/10 py-2.5 pl-4 pr-9 text-sm text-white placeholder:text-white/50 focus:border-[#FF9B00] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('')
                  setCurrentPage(1)
                }}
                aria-label="Clear search"
                className="absolute right-12 rounded p-1 text-white/60 hover:text-white"
              >
                <X size={14} />
              </button>
            )}
            <button
              type="submit"
              aria-label="Search"
              className="flex h-[42px] w-11 shrink-0 items-center justify-center rounded-r-xl bg-[#F3292C] text-white transition-colors hover:bg-[#d81e23]"
            >
              <Search size={17} />
            </button>
          </form>
        </div>

        {/* Industry Filter Pills */}
        {industries.length > 1 && (
          <div className="mb-8 flex flex-wrap items-center gap-2">
            {industries.map((industry) => {
              const active = selectedIndustry === industry
              return (
                <button
                  key={industry}
                  type="button"
                  onClick={() => {
                    setSelectedIndustry(industry)
                    setCurrentPage(1)
                  }}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? 'bg-[#F3292C] text-white shadow-[0_0_20px_rgba(243,41,44,0.4)]'
                      : 'border border-white/15 bg-white/5 text-white/75 hover:border-[#FF9B00]/50 hover:text-white'
                  }`}
                >
                  {industry}
                </button>
              )
            })}
          </div>
        )}

        {/* 3-Column Portfolio Grid */}
        {paginatedItems.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {paginatedItems.map((item, index) => (
              <motion.div
                key={item.id}
                initial={reduce ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.4,
                  delay: index * 0.05,
                  ease: EASE,
                }}
              >
                <PortfolioCard item={item} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-white/15 bg-white/10 p-6 text-center text-white backdrop-blur-md sm:p-12">
            <p className="font-[family-name:var(--font-playfair)] text-2xl font-bold">
              No matching portfolio projects found
            </p>
            <p className="mt-2 text-sm text-white/75">
              Try a different keyword or reset your filters.
            </p>
            <button
              type="button"
              onClick={resetAll}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#F3292C] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#FF9B00] hover:text-[#071B3A]"
            >
              <RotateCcw size={15} />
              Show All Projects
            </button>
          </div>
        )}

        {/* Short right-aligned pagination when > 10 items */}
        {filteredItems.length > ITEMS_PER_PAGE && (
          <nav
            aria-label="Portfolio pagination"
            className="ml-auto mt-8 flex w-fit max-w-full flex-wrap items-center justify-end gap-1 rounded-xl border border-white/15 bg-white/10 p-1.5 text-white backdrop-blur-md"
          >
            <button
              type="button"
              disabled={safePage === 1}
              onClick={() => goToPage(safePage - 1)}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/20 bg-white/5 px-2.5 text-xs font-semibold text-white transition-colors hover:border-[#FF9B00]/60 hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={14} />
              Prev
            </button>
            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter(
                  (page) =>
                    totalPages <= 5 ||
                    page === 1 ||
                    page === totalPages ||
                    Math.abs(page - safePage) <= 1,
                )
                .map((page, idx, visible) => {
                  const prevPage = visible[idx - 1]
                  const showEllipsis = prevPage !== undefined && page - prevPage > 1
                  const active = page === safePage
                  return (
                    <span key={page} className="flex items-center gap-1">
                      {showEllipsis && (
                        <span className="px-1 text-xs text-white/50">…</span>
                      )}
                      <button
                        type="button"
                        aria-current={active ? 'page' : undefined}
                        onClick={() => goToPage(page)}
                        className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold transition-all ${
                          active
                            ? 'bg-gradient-to-r from-[#F3292C] to-[#FF9B00] text-white'
                            : 'border border-white/15 bg-white/5 text-white/80 hover:bg-white/15 hover:text-white'
                        }`}
                      >
                        {page}
                      </button>
                    </span>
                  )
                })}
            </div>
            <button
              type="button"
              disabled={safePage === totalPages}
              onClick={() => goToPage(safePage + 1)}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/20 bg-white/5 px-2.5 text-xs font-semibold text-white transition-colors hover:border-[#FF9B00]/60 hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight size={14} />
            </button>
          </nav>
        )}

        <div className="mt-16 flex flex-col items-start justify-between gap-5 rounded-3xl border border-white/15 bg-white/[0.04] p-7 backdrop-blur-sm sm:flex-row sm:items-center sm:p-9">
          <div>
            <h2 className="font-[family-name:var(--font-playfair)] text-2xl font-bold text-white">
              Ready to discuss your growth plan?
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/70">
              See which services fit your goals or request a free initial review.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/services"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              View all services
            </Link>
            <Link
              href="/contact-us"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#F3292C] to-[#E01E21] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#F3292C]/25 transition-transform hover:scale-[1.02]"
            >
              Book a free strategy call
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
