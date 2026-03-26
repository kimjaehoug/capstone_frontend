import type { ExternalDatasetItem, SimilarityOpinion } from '../../types/externalDiscovery'
import { RecommendationScoreBlock } from './RecommendationScoreBlock'

type DatasetResultCardProps = {
  item: ExternalDatasetItem
  similarity: SimilarityOpinion
  useInPipeline: boolean
  onToggleUse: (id: string, next: boolean) => void
}

export function DatasetResultCard({
  item,
  similarity,
  useInPipeline,
  onToggleUse,
}: DatasetResultCardProps) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex gap-3">
        <label className="flex shrink-0 cursor-pointer pt-0.5">
          <input
            type="checkbox"
            checked={useInPipeline}
            onChange={(e) => onToggleUse(item.id, e.target.checked)}
            className="size-4 rounded border-slate-300 text-indigo-700 focus:ring-indigo-500"
          />
          <span className="sr-only">파이프라인에 사용</span>
        </label>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-start gap-2">
            <span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-600">
              외부 데이터셋
            </span>
            <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] text-slate-600">
              {item.modality}
            </span>
          </div>
          <h3 className="text-sm font-semibold leading-snug text-slate-900">{item.name}</h3>
          <p className="text-xs font-medium text-slate-500">{item.provider}</p>
          <p className="text-sm leading-relaxed text-slate-600">{item.description}</p>
          <dl className="grid grid-cols-2 gap-2 text-xs text-slate-700 sm:grid-cols-3">
            <div>
              <dt className="text-slate-500">규모(힌트)</dt>
              <dd className="font-mono font-medium">{item.rowsHint}</dd>
            </div>
            <div>
              <dt className="text-slate-500">라이선스</dt>
              <dd>{item.licenseHint}</dd>
            </div>
          </dl>

          <RecommendationScoreBlock score={similarity.recommendationScore} />
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              의견
            </p>
            <p className="mt-1 text-sm leading-relaxed text-slate-700">{similarity.opinion}</p>
          </div>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {item.matchedKeywords.map((kw) => (
              <span
                key={kw}
                className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] text-slate-600"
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
