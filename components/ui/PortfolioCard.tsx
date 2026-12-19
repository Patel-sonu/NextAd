'use client'

import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, TrendingUp } from 'lucide-react'
import SmartMediaImage from '@/components/ui/SmartMediaImage'
import { isDisplayableImage } from '@/data/cmsBlog'
import type { PortfolioItem } from '@/data/portfolio'

export default function PortfolioCard({ item }: { item: PortfolioItem }) {
  const hasImage = isDisplayableImage(item.image)
  const reduce = !!useReducedMotion()

  return (
    <motion.article
      whileHover={reduce ? undefined : { y: -7, scale: 1.01 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#091731] text-white shadow-[0_14px_34px_rgba(3,8,20,0.4)] transition-[border-color,box-shadow] duration-300 hover:border-[#FF9B00]/50 hover:shadow-[0_22px_50px_rgba(243,41,44,0.18)]"
    >
      <Link href={`/portfolio/${item.slug}`} prefetch={false} className="flex h-full flex-col">
        {/* Uniform 16:10 Cover Image */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0E1930]">
          {hasImage ? (
            <SmartMediaImage
              src={item.image}
              alt={item.title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-[#071B3A] via-[#1B1445] to-[#F3292C]/70" />
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"
          />
        </div>

        <div className="flex flex-1 flex-col justify-between p-6 sm:p-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-block rounded-md bg-white/10 px-2.5 py-1 text-xs font-semibold text-white/85">
                {item.industry || item.category}
              </span>
              {item.metricValue && (
                <span className="inline-flex items-center gap-1 rounded-full border border-[#FF9B00]/35 bg-[#FF9B00]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#FF9B00]">
                  <TrendingUp size={12} aria-hidden="true" />
                  {item.metricValue}
                </span>
              )}
            </div>

            <h3 className="mt-3 line-clamp-2 font-[family-name:var(--font-playfair)] text-lg font-bold leading-snug text-white transition-colors duration-200 group-hover:text-[#FF9B00] sm:text-[19px]">
              {item.title}
            </h3>

            <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-white/70">
              {item.summary}
            </p>
          </div>

          <div className="mt-5 flex items-center gap-1.5 border-t border-white/10 pt-4 text-sm font-semibold text-[#FF9B00] transition-colors duration-200 group-hover:text-white">
            <span>View Case Study</span>
            <ArrowRight
              size={15}
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:translate-x-1"
            />
          </div>
        </div>
      </Link>
    </motion.article>
  )
}
