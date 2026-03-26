import { useMemo } from 'react'
import type {
  ExternalDatasetItem,
  ExternalKnowledgeItem,
  SimilarityOpinion,
} from '../../types/externalDiscovery'

type FinalSelectionPanelProps = {
  knowledge: ExternalKnowledgeItem[]
  datasets: ExternalDatasetItem[]
  knowledgeSimilarity: Map<string, SimilarityOpinion>
  datasetSimilarity: Map<string, SimilarityOpinion>
  selectedKnowledgeIds: Set<string>
  selectedDatasetIds: Set<string>
  onSelectAllKnowledge: (checked: boolean) => void
  onSelectAllDatasets: (checked: boolean) => void
  onConfirm: () => void
}

export function FinalSelectionPanel({
  knowledge,
  datasets,
  knowledgeSimilarity,
  datasetSimilarity,
  selectedKnowledgeIds,
  selectedDatasetIds,
  onSelectAllKnowledge,
  onSelectAllDatasets,
  onConfirm,
}: FinalSelectionPanelProps) {
  const kSel = useMemo(() => {
    return [...knowledge]
      .filter((k) => selectedKnowledgeIds.has(k.id))
      .sort((a, b) => {
        const sa = knowledgeSimilarity.get(a.id)?.recommendationScore ?? 0
        const sb = knowledgeSimilarity.get(b.id)?.recommendationScore ?? 0
        if (sb !== sa) return sb - sa
        return a.id.localeCompare(b.id)
      })
  }, [knowledge, selectedKnowledgeIds, knowledgeSimilarity])

  const dSel = useMemo(() => {
    return [...datasets]
      .filter((d) => selectedDatasetIds.has(d.id))
      .sort((a, b) => {
        const sa = datasetSimilarity.get(a.id)?.recommendationScore ?? 0
        const sb = datasetSimilarity.get(b.id)?.recommendationScore ?? 0
        if (sb !== sa) return sb - sa
        return a.id.localeCompare(b.id)
      })
  }, [datasets, selectedDatasetIds, datasetSimilarity])

  const total = kSel.length + dSel.length
  const canConfirm = total > 0

  return (
    <section
      className="rounded-xl border border-slate-300 bg-slate-50/80 p-5 shadow-inner md:p-6"
      aria-labelledby="final-selection-heading"
    >
      <h2
        id="final-selection-heading"
        className="text-base font-semibold text-slate-900"
      >
        최종 선택
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">
        카드에 표시된 추천도(유사도)와 의견을 참고해 파이프라인에 쓸 항목만
        체크하세요. 위 목록과 아래 선택 요약은 모두 추천도 높은 순입니다. (정합성 검토·스키마 대조는 이
        화면 범위에 포함하지 않습니다.)
      </p>

      <div className="mt-4 flex flex-wrap gap-3 border-b border-slate-200 pb-4">
        <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            className="size-4 rounded border-slate-300 text-indigo-700"
            checked={
              knowledge.length > 0 && knowledge.every((k) => selectedKnowledgeIds.has(k.id))
            }
            onChange={(e) => onSelectAllKnowledge(e.target.checked)}
          />
          발견된 지식 전부 선택/해제
        </label>
        <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            className="size-4 rounded border-slate-300 text-indigo-700"
            checked={datasets.length > 0 && datasets.every((d) => selectedDatasetIds.has(d.id))}
            onChange={(e) => onSelectAllDatasets(e.target.checked)}
          />
          발견된 데이터셋 전부 선택/해제
        </label>
      </div>

      <div className="mt-4 grid gap-6 lg:grid-cols-2">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            선택된 외부 지식 ({kSel.length}/{knowledge.length})
          </h3>
          {kSel.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">선택된 항목이 없습니다.</p>
          ) : (
            <ul className="mt-2 space-y-2 text-sm text-slate-800">
              {kSel.map((k) => {
                const sim = knowledgeSimilarity.get(k.id)
                return (
                  <li
                    key={k.id}
                    className="rounded-md border border-slate-200 bg-white px-2 py-2 leading-snug"
                  >
                    <span className="font-medium">{k.title}</span>
                    {sim != null && (
                      <span className="mt-1 block text-xs tabular-nums text-slate-500">
                        추천도 {sim.recommendationScore}/100
                      </span>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </div>
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            선택된 외부 데이터셋 ({dSel.length}/{datasets.length})
          </h3>
          {dSel.length === 0 ? (
            <p className="mt-2 text-sm text-slate-500">선택된 항목이 없습니다.</p>
          ) : (
            <ul className="mt-2 space-y-2 text-sm text-slate-800">
              {dSel.map((d) => {
                const sim = datasetSimilarity.get(d.id)
                return (
                  <li
                    key={d.id}
                    className="rounded-md border border-slate-200 bg-white px-2 py-2 leading-snug"
                  >
                    <span className="font-medium">{d.name}</span>
                    {sim != null && (
                      <span className="mt-1 block text-xs tabular-nums text-slate-500">
                        추천도 {sim.recommendationScore}/100
                      </span>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-600">
          총 <span className="font-semibold tabular-nums text-slate-900">{total}</span>건을 파이프라인에
          사용합니다.
        </p>
        <button
          type="button"
          disabled={!canConfirm}
          onClick={onConfirm}
          className="rounded-lg bg-slate-900 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
        >
          선택 확정 (목업)
        </button>
      </div>
      {!canConfirm && (
        <p className="mt-2 text-center text-xs text-amber-800 sm:text-right">
          최소 한 건 이상 선택해야 확정할 수 있습니다.
        </p>
      )}
    </section>
  )
}
