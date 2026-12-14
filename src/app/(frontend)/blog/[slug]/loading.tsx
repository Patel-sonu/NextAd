export default function BlogPostLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading article"
      className="min-h-screen bg-[#F5F7FC] px-4 pb-20 pt-28 sm:px-6 lg:px-10"
    >
      <div className="mx-auto max-w-6xl animate-pulse space-y-6 rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-10">
        <div className="h-4 w-40 rounded bg-slate-200" />
        <div className="h-10 w-3/4 rounded-lg bg-slate-200" />
        <div className="aspect-[16/10] w-full rounded-2xl bg-slate-200" />
        <div className="space-y-3 pt-4">
          <div className="h-4 w-full rounded bg-slate-200" />
          <div className="h-4 w-11/12 rounded bg-slate-200" />
          <div className="h-4 w-5/6 rounded bg-slate-200" />
        </div>
      </div>
    </div>
  )
}
