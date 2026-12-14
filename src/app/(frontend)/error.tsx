'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { ArrowLeft, RotateCcw } from 'lucide-react'

export default function FrontendError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-[#030814] px-6 py-28 text-white">
      <div className="mx-auto max-w-xl text-center">
        <p className="inline-flex items-center rounded-full border border-[#F3292C]/30 bg-[#F3292C]/10 px-4 py-1 text-xs font-bold uppercase tracking-widest text-[#FF9B00]">
          Something went wrong
        </p>

        <h1 className="mt-6 font-[family-name:var(--font-playfair)] text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
          We hit an unexpected snag.
        </h1>

        <p className="mt-4 text-base leading-relaxed text-slate-300">
          Please try reloading this view, or head back to the homepage to continue
          browsing NextAd.
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-[#F3292C] to-[#FF9B00] px-6 py-3 text-sm font-bold text-white shadow-[0_0_24px_rgba(243,41,44,0.4)] transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9B00]"
          >
            <RotateCcw size={16} aria-hidden="true" />
            Try Again
          </button>

          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-[#FF9B00]/60 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9B00]"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  )
}
