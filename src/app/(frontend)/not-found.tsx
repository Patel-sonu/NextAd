import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, ArrowRight } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Page Not Found',
  description: 'The requested page could not be found on NextAd.',
  robots: {
    index: false,
    follow: false,
  },
}

export default function NotFound() {
  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-[#030814] px-6 py-28 text-white">
      <div className="mx-auto max-w-xl text-center">
        <p className="inline-flex items-center rounded-full border border-white/15 bg-white/5 px-4 py-1 text-xs font-bold uppercase tracking-widest text-[#FF9B00]">
          404 • Page Not Found
        </p>

        <h1 className="mt-6 font-[family-name:var(--font-playfair)] text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
          We couldn&apos;t find that page.
        </h1>

        <p className="mt-4 text-base leading-relaxed text-slate-300 sm:text-lg">
          The page you are looking for may have moved or been updated. Explore
          our services or return to the NextAd homepage.
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#F3292C] to-[#FF9B00] px-6 py-3 text-sm font-bold text-white shadow-[0_0_24px_rgba(243,41,44,0.4)] transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9B00]"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back to Home
          </Link>

          <Link
            href="/services"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-[#FF9B00]/60 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF9B00]"
          >
            Explore Services
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </main>
  )
}
