import type { ReactNode } from 'react'
import type { DatasetConsistencyReview, KnowledgeConsistencyReview } from '../../types/consistencyReview'
import { formatInlineBold } from './inlineBold'

function PassBadge({ satisfied }: { satisfied: boolean }) {
  return (
    <span
      className={`shrink-0 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
        satisfied
          ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
          : 'border-red-200 bg-red-50 text-red-800'
      }`}
    >
      {satisfied ? '기준 만족' : '기준 미만족'}
    </span>
  )
}

function CollapsibleCriterion({
  defaultOpen,
  title,
  satisfied,
  children,
}: {
  defaultOpen?: boolean
  title: string
  satisfied: boolean
  children: ReactNode
}) {
  return (
    <details
      className="group rounded-lg border border-slate-200 bg-slate-50/80 open:border-slate-300 open:bg-slate-50"
      {...(defaultOpen ? { defaultOpen: true } : {})}
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
        <span className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-slate-900">{title}</span>
          <PassBadge satisfied={satisfied} />
        </span>
        <span
          className="shrink-0 text-slate-400 transition-transform duration-200 group-open:rotate-180"
          aria-hidden
        >
          ▼
        </span>
      </summary>
      <div className="space-y-2 border-t border-slate-200 px-4 py-3 text-sm leading-relaxed text-slate-700">
        {children}
      </div>
    </details>
  )
}

function FindingsList({ items }: { items: string[] }) {
  return (
    <ul className="list-inside list-disc space-y-2 marker:text-slate-400">
      {items.map((p, i) => (
        <li key={i} className="pl-0.5">
          {formatInlineBold(p)}
        </li>
      ))}
    </ul>
  )
}

/** 외부 데이터셋: 구조적·의미적·과업 적합성 */
export function DatasetCriteriaReviewBlock({ review }: { review: DatasetConsistencyReview }) {
  const { structural, semantic, taskFit } = review

  return (
    <div className="space-y-3">
      <CollapsibleCriterion defaultOpen title={structural.title} satisfied={structural.satisfied}>
        <FindingsList items={structural.findings} />
        <div className="border-t border-slate-200 pt-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">이 단계 판단</p>
          <p className="mt-1 text-sm font-semibold text-slate-900">{structural.verdictLabel}</p>
          <p className="mt-1 text-sm text-slate-700">{structural.verdictRationale}</p>
        </div>
        <p className="border-t border-slate-200 pt-3 text-sm font-medium text-slate-800">
          {formatInlineBold(structural.closingSummary)}
        </p>
      </CollapsibleCriterion>

      <CollapsibleCriterion title={semantic.title} satisfied={semantic.satisfied}>
        <FindingsList items={semantic.findings} />
        <div className="mt-3 space-y-2 border-t border-slate-200 pt-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            대응 가능한 컬럼·개념 (서술)
          </p>
          <ul className="list-inside list-disc space-y-1.5 text-sm text-slate-700">
            {semantic.mappingNotes.map((p, i) => (
              <li key={i}>{formatInlineBold(p)}</li>
            ))}
          </ul>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">라벨 체계 대응</p>
          <ul className="list-inside list-disc space-y-1.5 text-sm text-slate-700">
            {semantic.labelNotes.map((p, i) => (
              <li key={i}>{formatInlineBold(p)}</li>
            ))}
          </ul>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">의미 충돌·주의</p>
          <ul className="list-inside list-disc space-y-1.5 text-sm text-slate-700">
            {semantic.conflictNotes.map((p, i) => (
              <li key={i}>{formatInlineBold(p)}</li>
            ))}
          </ul>
          <p className="mt-2 rounded-md border border-dashed border-slate-300 bg-white px-3 py-2 text-xs leading-relaxed text-slate-600">
            {semantic.methodNote}
          </p>
        </div>
        <p className="border-t border-slate-200 pt-3 text-sm font-medium text-slate-800">
          {formatInlineBold(semantic.closingSummary)}
        </p>
      </CollapsibleCriterion>

      <CollapsibleCriterion title={taskFit.title} satisfied={taskFit.satisfied}>
        <FindingsList items={taskFit.findings} />
        <p className="border-t border-slate-200 pt-3 text-sm font-medium text-slate-800">
          {formatInlineBold(taskFit.closingSummary)}
        </p>
      </CollapsibleCriterion>
    </div>
  )
}

/** 외부 지식: 도메인 관련성·개념 설명력·데이터 유사성 */
export function KnowledgeCriteriaReviewBlock({ review }: { review: KnowledgeConsistencyReview }) {
  const { domainRelevance, conceptExplanatory, dataSimilarity } = review

  return (
    <div className="space-y-3">
      <CollapsibleCriterion
        defaultOpen
        title={domainRelevance.title}
        satisfied={domainRelevance.satisfied}
      >
        <FindingsList items={domainRelevance.findings} />
        <p className="border-t border-slate-200 pt-3 text-sm font-medium text-slate-800">
          {formatInlineBold(domainRelevance.closingSummary)}
        </p>
      </CollapsibleCriterion>

      <CollapsibleCriterion title={conceptExplanatory.title} satisfied={conceptExplanatory.satisfied}>
        <FindingsList items={conceptExplanatory.findings} />
        <p className="border-t border-slate-200 pt-3 text-sm font-medium text-slate-800">
          {formatInlineBold(conceptExplanatory.closingSummary)}
        </p>
      </CollapsibleCriterion>

      <CollapsibleCriterion title={dataSimilarity.title} satisfied={dataSimilarity.satisfied}>
        <FindingsList items={dataSimilarity.findings} />
        <p className="border-t border-slate-200 pt-3 text-sm font-medium text-slate-800">
          {formatInlineBold(dataSimilarity.closingSummary)}
        </p>
      </CollapsibleCriterion>
    </div>
  )
}
