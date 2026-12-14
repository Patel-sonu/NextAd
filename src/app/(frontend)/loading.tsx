export default function FrontendLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading page content"
      className="flex min-h-[75vh] items-center justify-center bg-[#030814] px-6 py-28 text-white"
    >
      <div className="flex flex-col items-center gap-4">
        <span className="h-10 w-10 animate-spin rounded-full border-2 border-white/20 border-t-[#FF9B00]" />
        <p className="text-sm font-medium tracking-wide text-slate-300">
          Loading NextAd...
        </p>
      </div>
    </div>
  )
}
