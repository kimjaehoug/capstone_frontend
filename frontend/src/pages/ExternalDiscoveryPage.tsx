import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { StepHeader } from '../components/domain-recommendation/StepHeader'
import { DatasetSummaryCard } from '../components/domain-recommendation/DatasetSummaryCard'
import { DiscoveryProgressBanner } from '../components/external-discovery/DiscoveryProgressBanner'
import { DatasetResultCard } from '../components/external-discovery/DatasetResultCard'
import { FinalSelectionPanel } from '../components/external-discovery/FinalSelectionPanel'
import { KnowledgeResultCard } from '../components/external-discovery/KnowledgeResultCard'
import { SiteFooter } from '../components/layout/SiteFooter'
import { MOCK_DEFAULT_DATASET_SUMMARY } from '../data/domainRecommendationMock'
import {
  MOCK_FALLBACK_DOMAIN_LABELS,
  MOCK_STREAM_TIMELINE,
  mockBonusEvent,
} from '../data/externalDiscoveryMock'
import type { ConsistencyReviewLocationState } from '../types/consistencyReview'
import type { PipelineStepBackContext } from '../types/pipelineNavigation'
import type {
  ExternalDatasetItem,
  ExternalDiscoveryLocationState,
  ExternalKnowledgeItem,
} from '../types/externalDiscovery'
import {
  buildUserContextText,
  getMockSimilarityOpinionForDataset,
  getMockSimilarityOpinionForKnowledge,
} from '../utils/mockSimilarityRecommendation'

export function ExternalDiscoveryPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const routerState = location.state as ExternalDiscoveryLocationState | null

  const datasetSummary = routerState?.datasetSummary ?? MOCK_DEFAULT_DATASET_SUMMARY
  const domainLabels =
    routerState?.selectedDomainLabels?.length && routerState.selectedDomainLabels.length > 0
      ? routerState.selectedDomainLabels
      : MOCK_FALLBACK_DOMAIN_LABELS

  const prepareState = routerState?.prepareState

  const stepBackContext: PipelineStepBackContext = {
    datasetSummary,
    domainLabels,
    prepareState,
  }

  const userContextText = useMemo(
    () => buildUserContextText(datasetSummary, domainLabels),
    [datasetSummary, domainLabels],
  )

  const streamIndexRef = useRef(0)
  const [knowledgeItems, setKnowledgeItems] = useState<ExternalKnowledgeItem[]>([])
  const [datasetItems, setDatasetItems] = useState<ExternalDatasetItem[]>([])
  const [selectedKnowledgeIds, setSelectedKnowledgeIds] = useState<Set<string>>(() => new Set())
  const [selectedDatasetIds, setSelectedDatasetIds] = useState<Set<string>>(() => new Set())

  const knowledgeSimilarity = useMemo(() => {
    const m = new Map<string, ReturnType<typeof getMockSimilarityOpinionForKnowledge>>()
    for (const it of knowledgeItems) {
      m.set(it.id, getMockSimilarityOpinionForKnowledge(it, userContextText))
    }
    return m
  }, [knowledgeItems, userContextText])

  const datasetSimilarity = useMemo(() => {
    const m = new Map<string, ReturnType<typeof getMockSimilarityOpinionForDataset>>()
    for (const it of datasetItems) {
      m.set(it.id, getMockSimilarityOpinionForDataset(it, userContextText))
    }
    return m
  }, [datasetItems, userContextText])

  const knowledgeSortedByScore = useMemo(() => {
    return [...knowledgeItems].sort((a, b) => {
      const sa = knowledgeSimilarity.get(a.id)?.recommendationScore ?? 0
      const sb = knowledgeSimilarity.get(b.id)?.recommendationScore ?? 0
      if (sb !== sa) return sb - sa
      return a.id.localeCompare(b.id)
    })
  }, [knowledgeItems, knowledgeSimilarity])

  const datasetSortedByScore = useMemo(() => {
    return [...datasetItems].sort((a, b) => {
      const sa = datasetSimilarity.get(a.id)?.recommendationScore ?? 0
      const sb = datasetSimilarity.get(b.id)?.recommendationScore ?? 0
      if (sb !== sa) return sb - sa
      return a.id.localeCompare(b.id)
    })
  }, [datasetItems, datasetSimilarity])

  useEffect(() => {
    const tickMs = 820
    const id = window.setInterval(() => {
      const i = streamIndexRef.current
      if (i < MOCK_STREAM_TIMELINE.length) {
        const ev = MOCK_STREAM_TIMELINE[i]
        streamIndexRef.current += 1
        if (ev.stream === 'knowledge') {
          setKnowledgeItems((prev) => [...prev, ev.item])
        } else {
          setDatasetItems((prev) => [...prev, ev.item])
        }
        return
      }
      const bonus = mockBonusEvent(i - MOCK_STREAM_TIMELINE.length)
      streamIndexRef.current += 1
      if (bonus.stream === 'knowledge') {
        setKnowledgeItems((prev) => [...prev, bonus.item])
      } else {
        setDatasetItems((prev) => [...prev, bonus.item])
      }
    }, tickMs)
    return () => window.clearInterval(id)
  }, [])

  const toggleKnowledge = useCallback((itemId: string, next: boolean) => {
    setSelectedKnowledgeIds((prev) => {
      const n = new Set(prev)
      if (next) n.add(itemId)
      else n.delete(itemId)
      return n
    })
  }, [])

  const toggleDataset = useCallback((itemId: string, next: boolean) => {
    setSelectedDatasetIds((prev) => {
      const n = new Set(prev)
      if (next) n.add(itemId)
      else n.delete(itemId)
      return n
    })
  }, [])

  const onSelectAllKnowledge = useCallback(
    (checked: boolean) => {
      setSelectedKnowledgeIds((prev) => {
        const n = new Set(prev)
        for (const k of knowledgeItems) {
          if (checked) n.add(k.id)
          else n.delete(k.id)
        }
        return n
      })
    },
    [knowledgeItems],
  )

  const onSelectAllDatasets = useCallback(
    (checked: boolean) => {
      setSelectedDatasetIds((prev) => {
        const n = new Set(prev)
        for (const d of datasetItems) {
          if (checked) n.add(d.id)
          else n.delete(d.id)
        }
        return n
      })
    },
    [datasetItems],
  )

  const handleConfirm = useCallback(() => {
    const k = knowledgeItems.filter((x) => selectedKnowledgeIds.has(x.id))
    const d = datasetItems.filter((x) => selectedDatasetIds.has(x.id))
    const payload: ConsistencyReviewLocationState = {
      datasetSummary,
      domainLabels,
      prepareState,
      externalKnowledge: k.map((x) => ({
        ...x,
        similarity: knowledgeSimilarity.get(x.id),
      })),
      externalDatasets: d.map((x) => ({
        ...x,
        similarity: datasetSimilarity.get(x.id),
      })),
      externalDatasetsPool: datasetItems.map((x) => ({
        ...x,
        similarity: datasetSimilarity.get(x.id),
      })),
      externalKnowledgePool: knowledgeItems.map((x) => ({
        ...x,
        similarity: knowledgeSimilarity.get(x.id),
      })),
    }
    console.log('[ExternalDiscoveryPage] 선택 확정 → 정합성 검토로 이동 (목업)', {
      ...payload,
      userContextText,
    })
    navigate('/consistency-review', { state: payload })
  }, [
    datasetSummary,
    domainLabels,
    userContextText,
    knowledgeItems,
    datasetItems,
    selectedKnowledgeIds,
    selectedDatasetIds,
    knowledgeSimilarity,
    datasetSimilarity,
    navigate,
    prepareState,
  ])

  const handleBack = useCallback(() => {
    navigate(-1)
  }, [navigate])

  return (
    <div className="min-h-dvh bg-slate-100 font-sans text-slate-900">
      <StepHeader
        activeStepIndex={3}
        stepBackContext={stepBackContext}
        title="외부 지식 · 데이터셋 탐색"
        description="선택한 도메인을 바탕으로 외부 지식·데이터셋 후보를 지속적으로 찾습니다. 업로드 설명문과 메타 컬럼·선택 도메인 텍스트와의 목업 유사도를 추천도로 보여 주고, 짧은 의견만 덧붙입니다. (정합성·스키마 검토는 별도 단계에서 다룹니다.)"
      />
      <main className="mx-auto max-w-[1120px] space-y-6 px-4 py-8 sm:px-6">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            탐색 기준 도메인
          </h2>
          <ul className="mt-3 flex flex-col gap-2">
            {domainLabels.map((label, idx) => (
              <li
                key={`${idx}-${label.slice(0, 80)}`}
                className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-sm leading-snug text-slate-800"
              >
                {label}
              </li>
            ))}
          </ul>
        </section>

        <DatasetSummaryCard summary={datasetSummary} />

        <DiscoveryProgressBanner
          knowledgeCount={knowledgeSortedByScore.length}
          datasetCount={datasetSortedByScore.length}
        />

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="flex min-h-0 flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:p-5">
            <h2 className="text-sm font-semibold text-slate-900">외부 지식 (실시간)</h2>
            <p className="mt-1 text-xs text-slate-500">
              규제·논문·위키 등 텍스트 지식 후보입니다. 추천도는 사용자 맥락과의 유사도 목업입니다.{' '}
              <span className="font-medium text-slate-600">추천도 높은 순</span>으로 정렬됩니다.
            </p>
            <div className="mt-4 max-h-[min(52vh,520px)] space-y-3 overflow-y-auto pr-1">
              {knowledgeSortedByScore.length === 0 ? (
                <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50 px-3 py-8 text-center text-sm text-slate-500">
                  첫 후보를 불러오는 중입니다…
                </p>
              ) : (
                knowledgeSortedByScore.map((item) => (
                  <KnowledgeResultCard
                    key={item.id}
                    item={item}
                    similarity={
                      knowledgeSimilarity.get(item.id) ??
                      getMockSimilarityOpinionForKnowledge(item, userContextText)
                    }
                    useInPipeline={selectedKnowledgeIds.has(item.id)}
                    onToggleUse={(id, next) => toggleKnowledge(id, next)}
                  />
                ))
              )}
            </div>
          </div>
          <div className="flex min-h-0 flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:p-5">
            <h2 className="text-sm font-semibold text-slate-900">외부 데이터셋 (실시간)</h2>
            <p className="mt-1 text-xs text-slate-500">
              테이블형 데이터 후보입니다. 추천도는 설명·메타·도메인 텍스트와의 유사도 목업입니다.{' '}
              <span className="font-medium text-slate-600">추천도 높은 순</span>으로 정렬됩니다.
            </p>
            <div className="mt-4 max-h-[min(52vh,520px)] space-y-3 overflow-y-auto pr-1">
              {datasetSortedByScore.length === 0 ? (
                <p className="rounded-lg border border-dashed border-slate-200 bg-slate-50 px-3 py-8 text-center text-sm text-slate-500">
                  첫 후보를 불러오는 중입니다…
                </p>
              ) : (
                datasetSortedByScore.map((item) => (
                  <DatasetResultCard
                    key={item.id}
                    item={item}
                    similarity={
                      datasetSimilarity.get(item.id) ??
                      getMockSimilarityOpinionForDataset(item, userContextText)
                    }
                    useInPipeline={selectedDatasetIds.has(item.id)}
                    onToggleUse={(id, next) => toggleDataset(id, next)}
                  />
                ))
              )}
            </div>
          </div>
        </div>

        <FinalSelectionPanel
          knowledge={knowledgeItems}
          datasets={datasetItems}
          knowledgeSimilarity={knowledgeSimilarity}
          datasetSimilarity={datasetSimilarity}
          selectedKnowledgeIds={selectedKnowledgeIds}
          selectedDatasetIds={selectedDatasetIds}
          onSelectAllKnowledge={onSelectAllKnowledge}
          onSelectAllDatasets={onSelectAllDatasets}
          onConfirm={handleConfirm}
        />

        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleBack}
            className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            이전 단계
          </button>
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
