import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { StepHeader } from '../components/domain-recommendation/StepHeader'
import { DatasetSummaryCard } from '../components/domain-recommendation/DatasetSummaryCard'
import { ConsistencyReviewLoadingView } from '../components/consistency-review/ConsistencyReviewLoadingView'
import {
  DatasetCriteriaReviewBlock,
  KnowledgeCriteriaReviewBlock,
} from '../components/consistency-review/CriteriaReviewBlocks'
import { ReviewPurposeCard } from '../components/consistency-review/ReviewPurposeCard'
import { SiteFooter } from '../components/layout/SiteFooter'
import {
  buildMockDatasetConsistencyReview,
  buildMockKnowledgeConsistencyReview,
} from '../data/consistencyReviewMock'
import type {
  ConsistencyReviewLocationState,
  DatasetConsistencyReview,
  KnowledgeConsistencyReview,
} from '../types/consistencyReview'
import { isDatasetReviewAligned, isKnowledgeReviewAligned } from '../types/consistencyReview'
import type {
  ExternalDatasetItem,
  ExternalKnowledgeItem,
  SimilarityOpinion,
} from '../types/externalDiscovery'
import type { PipelineStepBackContext } from '../types/pipelineNavigation'
import type { SyntheticGenerationLocationState } from '../types/syntheticGeneration'

const INIT_LOAD_MS = 2_800
const ADD_REVIEW_MS = 2_200

function DatasetOverallAlignmentBadge({ review }: { review: DatasetConsistencyReview }) {
  const aligned = isDatasetReviewAligned(review)
  const failed: string[] = []
  if (!review.structural.satisfied) failed.push('구조적 정합성')
  if (!review.semantic.satisfied) failed.push('의미적 정합성')
  if (!review.taskFit.satisfied) failed.push('과업 적합성')

  return (
    <div className="flex flex-col items-start gap-1 sm:items-end">
      <span
        className={`rounded-lg border px-3 py-1.5 text-sm font-bold ${
          aligned
            ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
            : 'border-red-300 bg-red-50 text-red-900'
        }`}
      >
        {aligned ? '정합' : '비정합'}
      </span>
      <p className="max-w-xs text-right text-[11px] leading-snug text-slate-500">
        {aligned
          ? '세 기준 모두 만족한 것으로 분류됩니다.'
          : `미만족 기준: ${failed.join(', ')}. 하나라도 미만족이면 비정합으로 표시합니다.`}
      </p>
    </div>
  )
}

function KnowledgeOverallAlignmentBadge({ review }: { review: KnowledgeConsistencyReview }) {
  const aligned = isKnowledgeReviewAligned(review)
  const failed: string[] = []
  if (!review.domainRelevance.satisfied) failed.push('도메인 관련성')
  if (!review.conceptExplanatory.satisfied) failed.push('개념 설명력')
  if (!review.dataSimilarity.satisfied) failed.push('데이터 유사성')
  return (
    <div className="flex flex-col items-start gap-1 sm:items-end">
      <span
        className={`rounded-lg border px-3 py-1.5 text-sm font-bold ${
          aligned
            ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
            : 'border-red-300 bg-red-50 text-red-900'
        }`}
      >
        {aligned ? '정합' : '비정합'}
      </span>
      <p className="max-w-xs text-right text-[11px] leading-snug text-slate-500">
        {aligned
          ? '세 기준 모두 만족한 것으로 분류됩니다.'
          : `미만족 기준: ${failed.join(', ')}. 하나라도 미만족이면 비정합으로 표시합니다.`}
      </p>
    </div>
  )
}

export function ConsistencyReviewPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const state = location.state as ConsistencyReviewLocationState | null

  const hasPayload =
    state &&
    (state.externalDatasets.length > 0 || state.externalKnowledge.length > 0)

  const needsInitDelay = Boolean(hasPayload)
  const [initializing, setInitializing] = useState(needsInitDelay)
  const [addingDatasetReview, setAddingDatasetReview] = useState(false)
  const [addingKnowledgeReview, setAddingKnowledgeReview] = useState(false)
  const [pendingDatasetId, setPendingDatasetId] = useState('')
  const [pendingKnowledgeId, setPendingKnowledgeId] = useState('')

  const [reviewDatasets, setReviewDatasets] = useState<
    Array<ExternalDatasetItem & { similarity?: SimilarityOpinion }>
  >(() => state?.externalDatasets ?? [])

  const [reviewKnowledge, setReviewKnowledge] = useState<
    Array<ExternalKnowledgeItem & { similarity?: SimilarityOpinion }>
  >(() => state?.externalKnowledge ?? [])

  const [includeDatasetIds, setIncludeDatasetIds] = useState<Set<string>>(() => new Set())
  const [includeKnowledgeIds, setIncludeKnowledgeIds] = useState<Set<string>>(() => new Set())

  useEffect(() => {
    if (!needsInitDelay) return
    const t = window.setTimeout(() => setInitializing(false), INIT_LOAD_MS)
    return () => window.clearTimeout(t)
  }, [needsInitDelay])

  const datasetPool = useMemo(() => {
    if (!state) return []
    return state.externalDatasetsPool?.length
      ? state.externalDatasetsPool
      : state.externalDatasets
  }, [state])

  const knowledgePool = useMemo(() => {
    if (!state) return []
    return state.externalKnowledgePool?.length
      ? state.externalKnowledgePool
      : state.externalKnowledge
  }, [state])

  const stepBackContext = useMemo((): PipelineStepBackContext | undefined => {
    if (!state) return undefined
    return {
      datasetSummary: state.datasetSummary,
      domainLabels: state.domainLabels,
      prepareState: state.prepareState,
      consistencyReview: state,
    }
  }, [state])

  const addableDatasets = useMemo(() => {
    const inReview = new Set(reviewDatasets.map((d) => d.id))
    return datasetPool.filter((d) => !inReview.has(d.id))
  }, [datasetPool, reviewDatasets])

  const addableKnowledge = useMemo(() => {
    const inReview = new Set(reviewKnowledge.map((k) => k.id))
    return knowledgePool.filter((k) => !inReview.has(k.id))
  }, [knowledgePool, reviewKnowledge])

  const datasetReviews = useMemo(() => {
    if (!state) return []
    return reviewDatasets.map((d) => ({
      item: d,
      review: buildMockDatasetConsistencyReview(d, state.datasetSummary, state.domainLabels),
    }))
  }, [state, reviewDatasets])

  const knowledgeReviews = useMemo(() => {
    if (!state) return []
    return reviewKnowledge.map((k) => ({
      item: k,
      review: buildMockKnowledgeConsistencyReview(k, state.datasetSummary, state.domainLabels),
    }))
  }, [state, reviewKnowledge])

  const runAddDatasetReview = useCallback(() => {
    if (!pendingDatasetId || !state) return
    const found = datasetPool.find((d) => d.id === pendingDatasetId)
    if (!found) return
    setAddingDatasetReview(true)
    window.setTimeout(() => {
      setReviewDatasets((prev) => {
        if (prev.some((d) => d.id === found.id)) return prev
        return [...prev, found]
      })
      setPendingDatasetId('')
      setAddingDatasetReview(false)
    }, ADD_REVIEW_MS)
  }, [pendingDatasetId, state, datasetPool])

  const runAddKnowledgeReview = useCallback(() => {
    if (!pendingKnowledgeId || !state) return
    const found = knowledgePool.find((k) => k.id === pendingKnowledgeId)
    if (!found) return
    setAddingKnowledgeReview(true)
    window.setTimeout(() => {
      setReviewKnowledge((prev) => {
        if (prev.some((k) => k.id === found.id)) return prev
        return [...prev, found]
      })
      setPendingKnowledgeId('')
      setAddingKnowledgeReview(false)
    }, ADD_REVIEW_MS)
  }, [pendingKnowledgeId, state, knowledgePool])

  const toggleDataset = useCallback((id: string, next: boolean) => {
    setIncludeDatasetIds((prev) => {
      const n = new Set(prev)
      if (next) n.add(id)
      else n.delete(id)
      return n
    })
  }, [])

  const toggleKnowledge = useCallback((id: string, next: boolean) => {
    setIncludeKnowledgeIds((prev) => {
      const n = new Set(prev)
      if (next) n.add(id)
      else n.delete(id)
      return n
    })
  }, [])

  const handleComplete = useCallback(() => {
    if (!state) return
    const payload: SyntheticGenerationLocationState = {
      datasetSummary: state.datasetSummary,
      domainLabels: state.domainLabels,
      includedDatasetIds: [...includeDatasetIds],
      includedKnowledgeIds: [...includeKnowledgeIds],
      reviewedDatasetCount: reviewDatasets.length,
      reviewedKnowledgeCount: reviewKnowledge.length,
      prepareState: state.prepareState,
      consistencyReview: state,
    }
    console.log('[ConsistencyReviewPage] 검토 반영 → 합성 생성으로 (목업)', payload)
    navigate('/synthetic-generation', { state: payload })
  }, [
    state,
    includeDatasetIds,
    includeKnowledgeIds,
    reviewDatasets,
    reviewKnowledge,
    navigate,
  ])

  const addingAnyReview = addingDatasetReview || addingKnowledgeReview

  if (!hasPayload || !state) {
    return (
      <div className="min-h-dvh bg-slate-100 px-4 py-16 font-sans text-slate-900">
        <div className="mx-auto max-w-lg rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <p className="text-sm text-slate-700">
            정합성 검토할 외부 항목이 없습니다. 지식 탐색에서 항목을 선택한 뒤 이동해 주세요.
          </p>
          <Link
            to="/external-discovery"
            className="mt-6 inline-block text-sm font-medium text-indigo-700 underline"
          >
            외부 지식 · 데이터셋 탐색으로
          </Link>
        </div>
      </div>
    )
  }

  if (initializing) {
    return (
      <div className="min-h-dvh font-sans text-slate-900">
        <StepHeader
          activeStepIndex={4}
          stepBackContext={stepBackContext}
          title="정합성 검토"
          description="선택한 후보에 대해 정합성 검토를 준비하고 있습니다."
        />
        <ConsistencyReviewLoadingView
          title="정합성 검토를 준비하는 중입니다"
          subtitle="탐색 단계에서 넘긴 데이터셋·지식과 업로드 요약을 불러옵니다. 데이터셋은 세 가지, 지식은 세 가지 기준으로 접이식 검토 본문을 구성합니다."
        />
        <SiteFooter />
      </div>
    )
  }

  return (
    <div className="relative min-h-dvh bg-slate-100 font-sans text-slate-900">
      {addingAnyReview && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/40 px-4 backdrop-blur-[2px]"
          role="alertdialog"
          aria-busy="true"
          aria-label="추가 정합성 검토 로딩"
        >
          <div className="w-full max-w-sm rounded-xl border border-white/20 bg-white p-8 text-center shadow-xl">
            <div
              className="mx-auto size-10 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-700"
              aria-hidden
            />
            <p className="mt-6 text-sm font-semibold text-slate-900">
              {addingDatasetReview
                ? '추가 데이터셋 정합성 검토 중'
                : '추가 지식 정합성 검토 중'}
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              탐색 풀에서 고른 항목에 대해 해당 유형의 검토 서술을 생성하는 목업 지연입니다.
            </p>
          </div>
        </div>
      )}

      <StepHeader
        activeStepIndex={4}
        stepBackContext={stepBackContext}
        title="정합성 검토"
        description="외부 데이터셋은 구조·의미·과업 적합 세 기준, 외부 지식은 도메인·개념·데이터 유사성(기존 데이터셋 대비) 세 기준으로 접어 펼쳐 확인하세요. 유형별로 모두 만족이면 정합입니다. 탐색 풀에서 지식·데이터셋을 각각 추가하면 해당 유형 전용 로딩 후 검토 블록이 붙습니다."
      />
      <main className="mx-auto max-w-[1120px] space-y-6 px-4 py-8 sm:px-6">
        <ReviewPurposeCard />
        <DatasetSummaryCard summary={state.datasetSummary} />

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
          <h2 className="text-sm font-semibold text-slate-900">탐색 풀에서 추가 정합성 검토</h2>
          <p className="mt-1 text-sm text-slate-600">
            지식과 데이터셋은 풀과 추가 방식이 다릅니다. 아래에서 각각 골라 검토 목록에 붙일 수
            있습니다.
          </p>
          <div className="mt-5 grid gap-6 lg:grid-cols-2">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                외부 지식
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                탐색에서 발견된 지식 중, 아직 검토 목록에 없는 문서를 추가합니다.
              </p>
              <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
                <div className="min-w-0 flex-1">
                  <label htmlFor="add-knowledge-select" className="text-xs font-medium text-slate-500">
                    추가할 지식
                  </label>
                  <select
                    id="add-knowledge-select"
                    value={pendingKnowledgeId}
                    onChange={(e) => setPendingKnowledgeId(e.target.value)}
                    disabled={addableKnowledge.length === 0 || addingAnyReview}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2.5 text-sm text-slate-900 focus:border-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-300 disabled:opacity-60"
                  >
                    <option value="">
                      {addableKnowledge.length === 0
                        ? '추가할 수 있는 지식이 없습니다'
                        : '선택…'}
                    </option>
                    {addableKnowledge.map((k) => (
                      <option key={k.id} value={k.id}>
                        {k.title}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  disabled={!pendingKnowledgeId || addingAnyReview}
                  onClick={runAddKnowledgeReview}
                  className="shrink-0 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
                >
                  지식 검토 추가
                </button>
              </div>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                외부 데이터셋
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                탐색에서 발견된 데이터셋 중, 아직 검토 목록에 없는 항목을 추가합니다.
              </p>
              <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
                <div className="min-w-0 flex-1">
                  <label htmlFor="add-dataset-select" className="text-xs font-medium text-slate-500">
                    추가할 데이터셋
                  </label>
                  <select
                    id="add-dataset-select"
                    value={pendingDatasetId}
                    onChange={(e) => setPendingDatasetId(e.target.value)}
                    disabled={addableDatasets.length === 0 || addingAnyReview}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50/50 px-3 py-2.5 text-sm text-slate-900 focus:border-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-300 disabled:opacity-60"
                  >
                    <option value="">
                      {addableDatasets.length === 0
                        ? '추가할 수 있는 데이터셋이 없습니다'
                        : '선택…'}
                    </option>
                    {addableDatasets.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  disabled={!pendingDatasetId || addingAnyReview}
                  onClick={runAddDatasetReview}
                  className="shrink-0 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
                >
                  데이터셋 검토 추가
                </button>
              </div>
            </div>
          </div>
        </section>

        {knowledgeReviews.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-base font-semibold text-slate-900">외부 지식 정합성 검토</h2>
            <p className="text-sm text-slate-600">
              도메인 관련성, 개념 설명력, 데이터 유사성(기존 데이터셋과의 유사성) 세 가지를 확인합니다. 표
              병합 대상이 아니라 참고·근거로 쓰는 경우가 많습니다.
            </p>
            {knowledgeReviews.map(({ item, review }) => (
              <article
                key={item.id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-6"
              >
                <div className="flex flex-col gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      외부 지식
                    </p>
                    <h3 className="mt-1 text-lg font-semibold text-slate-900">{item.title}</h3>
                    <p className="mt-1 text-xs text-slate-500">{item.source}</p>
                  </div>
                  <div className="flex flex-col gap-3 sm:items-end">
                    <KnowledgeOverallAlignmentBadge review={review} />
                    <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800">
                      <input
                        type="checkbox"
                        checked={includeKnowledgeIds.has(item.id)}
                        onChange={(e) => toggleKnowledge(item.id, e.target.checked)}
                        className="size-4 rounded border-slate-300 text-indigo-700"
                      />
                      다음 단계에 이 지식(근거) 포함
                    </label>
                  </div>
                </div>
                <div className="mt-5">
                  <KnowledgeCriteriaReviewBlock review={review} />
                </div>
              </article>
            ))}
          </section>
        )}

        {datasetReviews.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-base font-semibold text-slate-900">외부 데이터셋 정합성 검토</h2>
            <p className="text-sm text-slate-600">
              구조적 정합성, 의미적 정합성, 과업 적합성 세 가지를 확인합니다.
            </p>
            {datasetReviews.map(({ item, review }) => (
              <article
                key={item.id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-6"
              >
                <div className="flex flex-col gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      외부 데이터셋
                    </p>
                    <h3 className="mt-1 text-lg font-semibold text-slate-900">{item.name}</h3>
                    <p className="mt-1 text-xs text-slate-500">{item.provider}</p>
                  </div>
                  <div className="flex flex-col gap-3 sm:items-end">
                    <DatasetOverallAlignmentBadge review={review} />
                    <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800">
                      <input
                        type="checkbox"
                        checked={includeDatasetIds.has(item.id)}
                        onChange={(e) => toggleDataset(item.id, e.target.checked)}
                        className="size-4 rounded border-slate-300 text-indigo-700"
                      />
                      다음 단계에 이 데이터셋 포함
                    </label>
                  </div>
                </div>
                <div className="mt-5">
                  <DatasetCriteriaReviewBlock review={review} />
                </div>
              </article>
            ))}
          </section>
        )}

        <div className="flex flex-col gap-3 rounded-xl border border-slate-300 bg-slate-50/90 p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-600">
            데이터셋 {includeDatasetIds.size}건 · 지식 {includeKnowledgeIds.size}건을 포함으로
            표시했습니다. 검토 대상 데이터셋 {reviewDatasets.length}건 · 지식 {reviewKnowledge.length}
            건.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              이전
            </button>
            <button
              type="button"
              onClick={handleComplete}
              className="rounded-lg bg-slate-900 px-6 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
            >
              합성 데이터 생성으로
            </button>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
