export default function FrontendLoading() {
  return (
    <div
      aria-busy="true"
      aria-live="polite"
      aria-label="Loading page content"
      className="min-h-[85vh] bg-[#030814] px-4 pb-24 pt-28 text-white sm:px-8 sm:pt-36 lg:px-10"
    >
      <div className="mx-auto max-w-[1380px]">
        {/* Hero skeleton */}
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <div className="h-7 w-52 animate-pulse rounded-full border border-white/10 bg-white/10" />
          <div className="mt-6 h-12 w-full max-w-2xl animate-pulse rounded-2xl bg-white/10 sm:h-16" />
          <div className="mt-4 h-5 w-full max-w-xl animate-pulse rounded-lg bg-white/[0.07]" />
          <div className="mt-2 h-5 w-4/5 max-w-md animate-pulse rounded-lg bg-white/[0.06]" />
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <div className="h-12 w-48 animate-pulse rounded-xl bg-[#F3292C]/35" />
            <div className="h-12 w-44 animate-pulse rounded-xl border border-white/15 bg-white/[0.06]" />
          </div>
          <p className="mt-6 text-sm font-medium text-white/60">
            Preparing your NextAd experience — loading latest content...
          </p>
        </div>

        {/* Content cards skeleton */}
        <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((card) => (
            <div
              key={card}
              className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-6"
            >
              <div className="aspect-[16/10] w-full animate-pulse rounded-xl bg-white/[0.07]" />
              <div className="mt-5 h-4 w-24 animate-pulse rounded bg-[#FF9B00]/25" />
              <div className="mt-3 h-6 w-4/5 animate-pulse rounded bg-white/10" />
              <div className="mt-3 space-y-2">
                <div className="h-3.5 w-full animate-pulse rounded bg-white/[0.06]" />
                <div className="h-3.5 w-5/6 animate-pulse rounded bg-white/[0.06]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
