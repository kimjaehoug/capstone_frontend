import type { MetricChartSpec, TaskMetricRow } from '../../types/taskValidation'

function formatChartValue(format: MetricChartSpec['format'], v: number) {
  if (format === 'percent') return `${v.toFixed(1)}%`
  return v.toFixed(3)
}

type ComparisonMetricsChartProps = {
  metrics: TaskMetricRow[]
}

export function ComparisonMetricsChart({ metrics }: ComparisonMetricsChartProps) {
  const rows = metrics.filter((m): m is TaskMetricRow & { chart: MetricChartSpec } =>
    Boolean(m.chart),
  )
  if (rows.length === 0) return null

  return (
    <div className="mt-6 space-y-6">
      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
        <span className="inline-flex items-center gap-2">
          <span className="size-3 rounded-sm bg-slate-400" aria-hidden />
          베이스라인 (원본만)
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="size-3 rounded-sm bg-indigo-600" aria-hidden />
          보강 (원본 + 합성)
        </span>
      </div>

      {rows.map((row) => {
        const { chart } = row
        const augVal = chart.augmented
        const baseW = Math.min(100, (chart.baseline / chart.scaleMax) * 100)
        const augW = Math.min(100, (augVal / chart.scaleMax) * 100)

        return (
          <div key={row.label}>
            <p className="text-sm font-semibold text-slate-900">{row.label}</p>
            <div className="mt-2 space-y-2">
              <div>
                <div className="mb-1 flex justify-between text-xs text-slate-600">
                  <span>베이스라인</span>
                  <span className="tabular-nums font-medium text-slate-800">
                    {formatChartValue(chart.format, chart.baseline)}
                  </span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-slate-400 transition-[width] duration-500"
                    style={{ width: `${baseW}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="mb-1 flex justify-between text-xs text-slate-600">
                  <span>보강</span>
                  <span className="tabular-nums font-medium text-indigo-900">
                    {formatChartValue(chart.format, augVal)}
                  </span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-indigo-100/80">
                  <div
                    className="h-full rounded-full bg-indigo-600 transition-[width] duration-500"
                    style={{ width: `${augW}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
