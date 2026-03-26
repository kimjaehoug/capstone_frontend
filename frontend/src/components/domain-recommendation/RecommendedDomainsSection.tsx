import type { RecommendedDomain } from '../../types/domainRecommendation'
import { DomainCard } from './DomainCard'

type RecommendedDomainsSectionProps = {
  domains: RecommendedDomain[]
  selectedIds: Set<string>
  onToggle: (id: string) => void
}

export function RecommendedDomainsSection({
  domains,
  selectedIds,
  onToggle,
}: RecommendedDomainsSectionProps) {
  return (
    <section
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-6"
      aria-labelledby="recommended-domains-heading"
    >
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2
            id="recommended-domains-heading"
            className="text-base font-semibold text-slate-900 md:text-lg"
          >
            추천 도메인
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            후보를 검토한 뒤 체크박스로 하나 이상 선택할 수 있습니다.
          </p>
        </div>
        <span className="text-xs font-medium text-slate-400">
          후보 {domains.length}개
        </span>
      </div>
      <div className="mt-5 flex flex-col gap-4">
        {domains.map((d) => (
          <DomainCard
            key={d.id}
            domain={d}
            selected={selectedIds.has(d.id)}
            onToggle={onToggle}
          />
        ))}
      </div>
    </section>
  )
}
