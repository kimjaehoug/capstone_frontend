import type { RecommendedDomain } from '../../types/domainRecommendation'

type SelectedDomainsCardProps = {
  recommendedDomains: RecommendedDomain[]
  selectedRecommendedIds: Set<string>
  manualDomains: string[]
}

export function SelectedDomainsCard({
  recommendedDomains,
  selectedRecommendedIds,
  manualDomains,
}: SelectedDomainsCardProps) {
  const selectedRecommended = recommendedDomains.filter((d) => selectedRecommendedIds.has(d.id))
  const allSelected = [
    ...selectedRecommended.map((d) => ({
      itemKey: d.id,
      label: d.name,
      kind: 'recommended' as const,
    })),
    ...manualDomains.map((m) => ({
      itemKey: `manual:${m}`,
      label: m,
      kind: 'manual' as const,
    })),
  ]
  const count = allSelected.length

  return (
    <section
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-6"
      aria-labelledby="selected-domains-heading"
    >
      <h2
        id="selected-domains-heading"
        className="text-sm font-semibold uppercase tracking-wide text-slate-500"
      >
        선택한 도메인
      </h2>
      <p className="mt-3 text-sm text-slate-600">
        선택한 도메인은 다음 단계에서 도메인 지식 탐색과 외부 데이터셋 탐색에 활용됩니다.
      </p>
      <p className="mt-2 text-xs font-medium text-slate-500">
        선택 개수: <span className="tabular-nums text-slate-800">{count}</span>개
      </p>
      {count === 0 ? (
        <p className="mt-4 rounded-lg border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-center text-sm text-slate-600">
          아직 선택된 도메인이 없습니다.
        </p>
      ) : (
        <ul className="mt-4 flex flex-col gap-2">
          {allSelected.map(({ itemKey, label, kind }) => (
            <li
              key={itemKey}
              className={`rounded-lg border px-3 py-2 text-left text-sm font-medium leading-snug ${
                kind === 'manual'
                  ? 'border-slate-300 bg-slate-100 text-slate-800'
                  : 'border-slate-800 bg-slate-900 text-white'
              }`}
            >
              {label}
              {kind === 'manual' && (
                <span className="mt-1 block text-[10px] font-normal text-slate-500">직접 추가</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
