import type { DomainEvidenceSummary } from '../../types/domainRecommendation'

type EvidenceSummaryCardProps = {
  evidence: DomainEvidenceSummary
}

function ListBlock({
  title,
  items,
  variant,
}: {
  title: string
  items: string[]
  variant: 'pill' | 'mono'
}) {
  if (items.length === 0) {
    return (
      <div>
        <h3 className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
          {title}
        </h3>
        <p className="mt-1.5 text-sm text-slate-500">—</p>
      </div>
    )
  }
  return (
    <div>
      <h3 className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
        {title}
      </h3>
      <ul className="mt-2 flex flex-wrap gap-1.5">
        {items.map((item) => (
          <li key={item}>
            {variant === 'pill' ? (
              <span className="inline-block rounded-md border border-indigo-100 bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-900">
                {item}
              </span>
            ) : (
              <span className="inline-block rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] text-slate-800">
                {item}
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

export function EvidenceSummaryCard({ evidence }: EvidenceSummaryCardProps) {
  return (
    <section
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-6"
      aria-labelledby="evidence-heading"
    >
      <h2
        id="evidence-heading"
        className="text-sm font-semibold uppercase tracking-wide text-slate-500"
      >
        추천 근거 요약
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        아래 신호를 바탕으로 위 도메인 후보가 제안되었습니다. (목업 데이터)
      </p>
      <div className="mt-5 grid gap-6 sm:grid-cols-2">
        <ListBlock title="추출된 핵심 키워드" items={evidence.extractedKeywords} variant="pill" />
        <ListBlock
          title="영향이 큰 피처 컬럼"
          items={evidence.influentialFeatureColumns}
          variant="mono"
        />
        <ListBlock
          title="영향이 큰 타깃 컬럼"
          items={evidence.influentialTargetColumns}
          variant="mono"
        />
        <div className="sm:col-span-2">
          <h3 className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            설명문에서 반영된 신호
          </h3>
          <ul className="mt-2 list-inside list-disc space-y-1.5 text-sm text-slate-700">
            {evidence.descriptionSignals.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
