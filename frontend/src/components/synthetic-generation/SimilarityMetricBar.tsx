type SimilarityMetricBarProps = {
  label: string
  value: number
  description: string
}

export function SimilarityMetricBar({ label, value, description }: SimilarityMetricBarProps) {
  const clamped = Math.min(100, Math.max(0, value))
  return (
    <div className="rounded-lg border border-slate-100 bg-slate-50/80 p-4">
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-sm font-semibold text-slate-900">{label}</p>
        <p className="text-sm font-bold tabular-nums text-indigo-800">{clamped}%</p>
      </div>
      <p className="mt-1 text-xs leading-snug text-slate-600">{description}</p>
      <div
        className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200"
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        <div
          className="h-full rounded-full bg-indigo-600 transition-[width] duration-500"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  )
}
