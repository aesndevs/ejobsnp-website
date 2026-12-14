/**
 * Shown the moment a dashboard link is clicked, while the page's data loads, so every click
 * responds straight away. The grey blocks follow the shape of a dashboard page: title, then a card.
 */
export function PageSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="motion-safe:animate-pulse">
      <div className="h-8 w-56 rounded-lg bg-slate-200 md:h-9" />
      <div className="mt-2 h-4 w-80 max-w-full rounded bg-slate-200/70" />
      <div className="mt-8 rounded-2xl bg-white p-5 shadow-[0_4px_20px_rgba(23,62,143,0.06)] md:p-6">
        {[0, 1, 2, 3, 4].map((row) => (
          <div key={row} className="flex items-center gap-4 border-b border-line py-4 last:border-b-0">
            <div className="h-10 w-10 shrink-0 rounded-xl bg-slate-200" />
            <div className="min-w-0 flex-1">
              <div className="h-4 w-2/3 rounded bg-slate-200" />
              <div className="mt-2 h-3 w-1/3 rounded bg-slate-200/70" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
