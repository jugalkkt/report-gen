const rows = [
  {
    problem: "Hallucinated citations — references that don't exist",
    ours: "Every claim bound to an uploaded source; no fabricated references ever",
  },
  {
    problem: "Figures dumped in randomly or ignored entirely",
    ours: "Figures extracted, captioned, and placed in the relevant section automatically",
  },
  {
    problem: "One big prompt — edit one thing, the whole doc changes",
    ours: "Regenerate any section independently; the rest of the document stays stable",
  },
];

export function ComparisonBlock() {
  return (
    <section className="py-20 bg-white">
      <div className="mx-auto max-w-5xl px-6">
        <h2 className="text-3xl font-bold text-slate-900 text-center mb-4">
          Why not just use ChatGPT?
        </h2>
        <p className="text-slate-500 text-center mb-12 max-w-xl mx-auto">
          Generic AI tools weren&apos;t built for technical deliverables. Here&apos;s where they break.
        </p>

        <div className="overflow-hidden rounded-xl border border-slate-200">
          <div className="grid grid-cols-2 bg-slate-50 border-b border-slate-200">
            <div className="px-6 py-3 text-sm font-semibold text-slate-500 uppercase tracking-wide">
              Generic AI tool
            </div>
            <div className="px-6 py-3 text-sm font-semibold text-blue-600 uppercase tracking-wide border-l border-slate-200">
              report-gen
            </div>
          </div>

          {rows.map((row, i) => (
            <div key={i} className={`grid grid-cols-2 ${i < rows.length - 1 ? "border-b border-slate-200" : ""}`}>
              <div className="px-6 py-5 flex items-start gap-3">
                <span className="mt-0.5 text-red-400 flex-shrink-0">✕</span>
                <span className="text-slate-600 text-sm">{row.problem}</span>
              </div>
              <div className="px-6 py-5 flex items-start gap-3 border-l border-slate-200 bg-blue-50/30">
                <span className="mt-0.5 text-blue-500 flex-shrink-0">✓</span>
                <span className="text-slate-700 text-sm">{row.ours}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
