import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { SiteFooter } from '../components/layout/SiteFooter'
import { ActionBar } from '../components/domain-recommendation/ActionBar'
import { DatasetSummaryCard } from '../components/domain-recommendation/DatasetSummaryCard'
import { EvidenceSummaryCard } from '../components/domain-recommendation/EvidenceSummaryCard'
import { ManualDomainInput } from '../components/domain-recommendation/ManualDomainInput'
import { RecommendedDomainsSection } from '../components/domain-recommendation/RecommendedDomainsSection'
import { SelectedDomainsCard } from '../components/domain-recommendation/SelectedDomainsCard'
import { StepHeader } from '../components/domain-recommendation/StepHeader'
import type { PipelineStepBackContext } from '../types/pipelineNavigation'
import {
  MOCK_DEFAULT_DATASET_SUMMARY,
  MOCK_EVIDENCE_SUMMARY,
  MOCK_RECOMMENDED_DOMAINS,
  shuffleRecommendedDomains,
} from '../data/domainRecommendationMock'
import type {
  DomainRecommendationLocationState,
  RecommendedDomain,
} from '../types/domainRecommendation'

const LOADING_MS = 10_000

function DomainLoadingView() {
  return (
    <div className="flex min-h-[calc(100dvh-4rem)] items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <div
          className="mx-auto size-11 animate-spin rounded-full border-2 border-slate-200 border-t-slate-800"
          aria-hidden
        />
        <p className="mt-8 text-base font-semibold text-slate-900">도메인 후보를 분석하는 중입니다</p>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          업로드 요약과 설명문을 바탕으로 후보를 구성합니다. 프로토타입 환경에서는 약 10초 후 화면이
          표시됩니다.
        </p>
        <p className="mt-4 font-mono text-[11px] text-slate-400">목업 로딩 · 실제 API 없음</p>
      </div>
    </div>
  )
}

export function DomainRecommendationPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const routerState = location.state as DomainRecommendationLocationState | null

  const datasetSummary = useMemo(
    () => routerState?.datasetSummary ?? MOCK_DEFAULT_DATASET_SUMMARY,
    [routerState],
  )

  const [loading, setLoading] = useState(true)
  const [recommendedList, setRecommendedList] = useState<RecommendedDomain[]>(() => [
    ...MOCK_RECOMMENDED_DOMAINS,
  ])
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set())
  const [manualDomains, setManualDomains] = useState<string[]>([])

  useEffect(() => {
    const id = window.setTimeout(() => setLoading(false), LOADING_MS)
    return () => window.clearTimeout(id)
  }, [])

  const recommendedNames = useMemo(
    () => recommendedList.map((d) => d.name),
    [recommendedList],
  )

  const toggleRecommended = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  const addManual = useCallback((name: string) => {
    setManualDomains((prev) => [...prev, name])
  }, [])

  const removeManual = useCallback((name: string) => {
    setManualDomains((prev) => prev.filter((m) => m !== name))
  }, [])

  const canApply = selectedIds.size > 0 || manualDomains.length > 0

  const handleBack = useCallback(() => {
    navigate(-1)
  }, [navigate])

  const handleApply = useCallback(() => {
    const fromRecommended = recommendedList
      .filter((d) => selectedIds.has(d.id))
      .map((d) => ({ id: d.id, name: d.name }))
    const selectedDomainLabels = [
      ...fromRecommended.map((d) => d.name),
      ...manualDomains,
    ]
    console.log('[DomainRecommendationPage] 선택 적용 → 외부 탐색으로 이동 (목업)', {
      datasetSummary,
      selectedRecommended: fromRecommended,
      manualDomains,
      evidence: MOCK_EVIDENCE_SUMMARY,
    })
    navigate('/external-discovery', {
      state: {
        datasetSummary,
        selectedDomainLabels,
        prepareState: routerState?.prepareState,
      },
    })
  }, [datasetSummary, recommendedList, selectedIds, manualDomains, navigate, routerState?.prepareState])

  const handleRefreshRecommendations = useCallback(() => {
    const seed = Date.now()
    const next = shuffleRecommendedDomains(seed)
    setRecommendedList(next)
    setSelectedIds(new Set())
    console.log('[DomainRecommendationPage] 다시 추천 (목업)', {
      seed,
      order: next.map((d) => d.id),
    })
  }, [])

  const stepBackContext: PipelineStepBackContext | undefined = routerState
    ? {
        datasetSummary,
        domainLabels: [],
        prepareState: routerState.prepareState,
      }
    : undefined

  if (loading) {
    return <DomainLoadingView />
  }

  return (
    <div className="min-h-dvh bg-slate-100 font-sans text-slate-900">
      <StepHeader activeStepIndex={2} stepBackContext={stepBackContext} />
      <main className="mx-auto max-w-[1120px] space-y-6 px-4 py-8 sm:px-6">
        <DatasetSummaryCard summary={datasetSummary} />
        <RecommendedDomainsSection
          domains={recommendedList}
          selectedIds={selectedIds}
          onToggle={toggleRecommended}
        />
        <EvidenceSummaryCard evidence={MOCK_EVIDENCE_SUMMARY} />
        <div className="grid gap-6 lg:grid-cols-2">
          <SelectedDomainsCard
            recommendedDomains={recommendedList}
            selectedRecommendedIds={selectedIds}
            manualDomains={manualDomains}
          />
          <ManualDomainInput
            manualDomains={manualDomains}
            recommendedDomainNames={recommendedNames}
            onAdd={addManual}
            onRemove={removeManual}
          />
        </div>
        <ActionBar
          canApply={canApply}
          onBack={handleBack}
          onApply={handleApply}
          onRefreshRecommendations={handleRefreshRecommendations}
        />
      </main>
      <SiteFooter />
    </div>
  )
}
