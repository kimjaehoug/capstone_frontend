import type { ReactNode } from 'react'
import { TASK_OPTIONS, type TaskType } from '../../types/dataInput'
import type { DomainDatasetSummary } from '../../types/domainRecommendation'

function taskLabel(type: TaskType) {
  return TASK_OPTIONS.find((o) => o.value === type)?.label ?? type
}

function truncate(text: string, max: number) {
  const t = text.trim()
  if (t.length <= max) return t
  return `${t.slice(0, max).trim()}…`
}

type DatasetSummaryCardProps = {
  summary: DomainDatasetSummary
}

export function DatasetSummaryCard({ summary }: DatasetSummaryCardProps) {
  const desc = truncate(summary.description, 220)

  const rows: { label: string; value: ReactNode }[] = [
    { label: '파일명', value: <span className="font-mono text-[13px]">{summary.fileName}</span> },
    {
      label: '행 개수',
      value: <span className="tabular-nums">{summary.rowCount.toLocaleString()}</span>,
    },
    {
      label: '열 개수',
      value: <span className="tabular-nums">{summary.colCount.toLocaleString()}</span>,
    },
    { label: '태스크 유형', value: taskLabel(summary.taskType) },
    {
      label: '피처 컬럼 수',
      value: <span className="tabular-nums">{summary.featureColumnCount.toLocaleString()}</span>,
    },
    {
      label: '메타 컬럼',
      value:
        summary.metaColumns.length > 0 ? (
          <span className="flex flex-wrap gap-1.5">
            {summary.metaColumns.map((c) => (
              <span
                key={c}
                className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] text-slate-700"
              >
                {c}
              </span>
            ))}
          </span>
        ) : (
          <span className="text-slate-500">—</span>
        ),
    },
    {
      label: '타깃 컬럼',
      value: (
        <span className="flex flex-wrap gap-1.5">
          {summary.targetColumns.map((c) => (
            <span
              key={c}
              className="rounded-full bg-slate-900 px-2.5 py-0.5 font-mono text-[11px] font-medium text-white"
            >
              {c}
            </span>
          ))}
        </span>
      ),
    },
    {
      label: '사용자 설명',
      value: <span className="text-slate-700">{desc}</span>,
    },
  ]

  return (
    <section
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-6"
      aria-labelledby="dataset-summary-heading"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="dataset-summary-heading"
          className="text-sm font-semibold uppercase tracking-wide text-slate-500"
        >
          데이터셋 요약
        </h2>
        <span className="text-[11px] font-medium text-slate-400">목업 · 참고용</span>
      </div>
      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
        {rows.map(({ label, value }) => (
          <div
            key={label}
            className={`rounded-lg border border-slate-100 bg-slate-50/80 px-3 py-2.5 ${
              label === '사용자 설명' ? 'sm:col-span-2' : ''
            }`}
          >
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              {label}
            </dt>
            <dd className="mt-1 text-sm text-slate-800">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
