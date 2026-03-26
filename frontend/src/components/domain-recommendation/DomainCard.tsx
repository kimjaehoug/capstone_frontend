import type { DomainRelevance, RecommendedDomain } from '../../types/domainRecommendation'

const RELEVANCE_LABEL: Record<DomainRelevance, string> = {
  high: '높음',
  medium: '보통',
  low: '낮음',
}

const RELEVANCE_CLASS: Record<DomainRelevance, string> = {
  high: 'border-emerald-200 bg-emerald-50 text-emerald-900',
  medium: 'border-amber-200 bg-amber-50 text-amber-900',
  low: 'border-slate-200 bg-slate-100 text-slate-700',
}

type DomainCardProps = {
  domain: RecommendedDomain
  selected: boolean
  onToggle: (id: string) => void
}

export function DomainCard({ domain, selected, onToggle }: DomainCardProps) {
  return (
    <article
      className={`rounded-xl border-2 p-4 transition-shadow md:p-5 ${
        selected
          ? 'border-slate-800 bg-slate-50 shadow-md ring-1 ring-slate-800/10'
          : 'border-slate-200 bg-white shadow-sm hover:border-slate-300 hover:shadow'
      }`}
    >
      <div className="flex gap-3">
        <label className="flex shrink-0 cursor-pointer pt-0.5">
          <input
            type="checkbox"
            checked={selected}
            onChange={() => onToggle(domain.id)}
            className="size-4 rounded border-slate-300 text-slate-900 focus:ring-2 focus:ring-slate-400"
            aria-describedby={`domain-desc-${domain.id}`}
          />
          <span className="sr-only">{domain.name} 선택</span>
        </label>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start gap-2">
            <h3 className="min-w-0 flex-1 text-base font-semibold leading-snug text-slate-900">
              {domain.name}
            </h3>
            <span
              className={`shrink-0 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${RELEVANCE_CLASS[domain.relevance]}`}
            >
              관련성 {RELEVANCE_LABEL[domain.relevance]}
            </span>
          </div>
          <p
            id={`domain-desc-${domain.id}`}
            className="mt-2 text-sm leading-relaxed text-slate-600"
          >
            {domain.shortDescription}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-700">
            <span className="font-medium text-slate-800">추천 이유 · </span>
            {domain.recommendationReason}
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {domain.keywords.map((kw) => (
              <span
                key={kw}
                className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600"
              >
                {kw}
              </span>
            ))}
          </div>
        </div>
      </div>
    </article>
  )
}
