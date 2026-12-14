export default function ServicesLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading services"
      className="min-h-screen bg-[#F7F9FF] px-6 pb-20 pt-32 sm:px-10"
    >
      <div className="mx-auto max-w-[1380px] animate-pulse space-y-8">
        <div className="h-10 w-72 rounded-xl bg-slate-200" />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-64 rounded-2xl border border-slate-200 bg-white p-6"
            >
              <div className="h-10 w-10 rounded-xl bg-slate-200" />
              <div className="mt-5 h-6 w-2/3 rounded bg-slate-200" />
              <div className="mt-3 h-4 w-full rounded bg-slate-100" />
              <div className="mt-2 h-4 w-4/5 rounded bg-slate-100" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
