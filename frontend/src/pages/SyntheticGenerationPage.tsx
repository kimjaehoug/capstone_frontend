import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { StepHeader } from '../components/domain-recommendation/StepHeader'
import { DatasetSummaryCard } from '../components/domain-recommendation/DatasetSummaryCard'
import { SiteFooter } from '../components/layout/SiteFooter'
import { SimilarityMetricBar } from '../components/synthetic-generation/SimilarityMetricBar'
import {
  SyntheticPipelineLoadingView,
  type SyntheticLoadingPhase,
} from '../components/synthetic-generation/SyntheticPipelineLoadingView'
import { buildMockSyntheticDatasetSummary } from '../data/syntheticGenerationMock'
import { formatInlineBold } from '../components/consistency-review/inlineBold'
import type { PipelineStepBackContext } from '../types/pipelineNavigation'
import type { SyntheticDatasetSummary, SyntheticGenerationLocationState } from '../types/syntheticGeneration'

const TRAIN_MS = 2_600
const APPLY_MS = 2_400
const GENERATE_MS = 3_200

type PagePhase = SyntheticLoadingPhase | 'complete'

export function SyntheticGenerationPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const state = location.state as SyntheticGenerationLocationState | null

  const stepBackContext = useMemo((): PipelineStepBackContext | undefined => {
    if (!state) return undefined
    return {
      datasetSummary: state.datasetSummary,
      domainLabels: state.domainLabels,
      prepareState: state.prepareState,
      consistencyReview: state.consistencyReview,
      syntheticGeneration: state,
    }
  }, [state])

  const [phase, setPhase] = useState<PagePhase>('training')
  const [synthetic, setSynthetic] = useState<SyntheticDatasetSummary | null>(null)

  useEffect(() => {
    if (!state) return

    const t1 = window.setTimeout(() => setPhase('applying'), TRAIN_MS)
    const t2 = window.setTimeout(() => setPhase('generating'), TRAIN_MS + APPLY_MS)
    const t3 = window.setTimeout(() => {
      const summary = buildMockSyntheticDatasetSummary(state.datasetSummary, {
        includedDatasetCount: state.includedDatasetIds.length,
        includedKnowledgeCount: state.includedKnowledgeIds.length,
      })
      setSynthetic(summary)
      setPhase('complete')
    }, TRAIN_MS + APPLY_MS + GENERATE_MS)

    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      window.clearTimeout(t3)
    }
  }, [state])

  const originalTaskLabel = useMemo(() => {
    if (!state) return ''
    const t = state.datasetSummary.taskType
    return t === 'regression' ? '회귀' : t === 'anomaly' ? '이상탐지' : '분류'
  }, [state])

  if (!state) {
    return (
      <div className="min-h-dvh bg-slate-100 px-4 py-16 font-sans text-slate-900">
        <div className="mx-auto max-w-lg rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <p className="text-sm text-slate-700">
            합성 생성에 필요한 맥락이 없습니다. 정합성 검토에서 검토 반영 후 이동해 주세요.
          </p>
          <Link
            to="/consistency-review"
            className="mt-6 inline-block text-sm font-medium text-indigo-700 underline"
          >
            정합성 검토로
          </Link>
        </div>
      </div>
    )
  }

  if (phase !== 'complete') {
    return (
      <div className="min-h-dvh font-sans text-slate-900">
        <StepHeader
          activeStepIndex={5}
          stepBackContext={stepBackContext}
          title="합성 데이터 생성"
          description="모델 학습 → 적용 → 생성 순으로 진행됩니다. 각 단계는 로딩으로 표시되며, 완료 후 생성 데이터와 원본 대비 표본적 유사성 요약을 보여 드립니다."
        />
        <SyntheticPipelineLoadingView activePhase={phase} />
        <SiteFooter />
      </div>
    )
  }

  if (!synthetic) {
    return null
  }

  const sim = synthetic.sampleSimilarity

  return (
    <div className="min-h-dvh bg-slate-100 font-sans text-slate-900">
      <StepHeader
        activeStepIndex={5}
        stepBackContext={stepBackContext}
        title="합성 데이터 생성 완료"
        description="생성된 데이터셋 메타와 원본 대비 표본적 유사성을 확인한 뒤 검증하세요."
      />
      <main className="mx-auto max-w-[1120px] space-y-6 px-4 py-8 sm:px-6">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            생성 결과 요약
          </h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-slate-100 bg-slate-50/80 p-4">
              <p className="text-xs font-semibold text-slate-500">합성 데이터셋</p>
              <p className="mt-1 font-mono text-sm font-medium text-slate-900">{synthetic.fileName}</p>
              <dl className="mt-3 grid grid-cols-2 gap-2 text-sm text-slate-700">
                <div>
                  <dt className="text-xs text-slate-500">행 수</dt>
                  <dd className="font-semibold tabular-nums">{synthetic.rowCount.toLocaleString()}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">열 수</dt>
                  <dd className="font-semibold tabular-nums">{synthetic.colCount}</dd>
                </div>
              </dl>
              <p className="mt-3 text-xs text-slate-500">생성 시각(로컬): {synthetic.generatedAtLabel}</p>
            </div>
            <div className="rounded-lg border border-slate-100 bg-slate-50/80 p-4">
              <p className="text-xs font-semibold text-slate-500">원본과의 대응</p>
              <p className="mt-1 text-sm text-slate-800">
                원본 파일 <span className="font-mono font-medium">{state.datasetSummary.fileName}</span>{' '}
                · 과업 <span className="font-medium">{originalTaskLabel}</span>
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                정합성 검토에서 파이프라인 포함으로 표시한 외부 데이터셋 {state.includedDatasetIds.length}
                건, 지식 {state.includedKnowledgeIds.length}건.
              </p>
            </div>
          </div>
        </section>

        <DatasetSummaryCard summary={state.datasetSummary} />

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
          <h2 className="text-base font-semibold text-slate-900">표본적 유사성 (원본 대비)</h2>
          <p className="mt-1 text-sm text-slate-600">
            단일 점수가 아니라 항목별로 나눈 지표입니다.
          </p>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <SimilarityMetricBar
              label="주변부(마진) 유사도"
              value={sim.marginalSimilarity}
              description="수치 피처 분포가 원본 히스토그램·분위수와 얼마나 겹치는지 요약입니다."
            />
            <SimilarityMetricBar
              label="라벨 분포 정렬"
              value={sim.labelDistributionSimilarity}
              description="타깃 클래스(또는 구간) 비율이 원본 불균형 구조를 얼마나 유지하는지입니다."
            />
            <SimilarityMetricBar
              label="상관 구조 보존"
              value={sim.correlationStructureSimilarity}
              description="피처 간 상관 패턴이 생성 과정에서 얼마나 왜곡되지 않았는지에 대한 정보입니다."
            />
          </div>
          <ul className="mt-6 space-y-2 border-t border-slate-100 pt-5 text-sm leading-relaxed text-slate-700">
            {sim.narrativeBullets.map((line, i) => (
              <li key={i} className="flex gap-2">
                <span className="font-mono text-slate-400">·</span>
                <span>{formatInlineBold(line)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-5 rounded-lg border border-amber-200/80 bg-amber-50/90 px-4 py-3 text-xs leading-relaxed text-amber-950">
            {sim.limitationNote}
          </p>
        </section>

        <div className="flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={() =>
              navigate('/task-validation', { state: { ...state, synthetic } })
            }
            className="rounded-lg bg-slate-900 px-6 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
          >
            다음: 태스크 비교 검증
          </button>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            이전 단계
          </button>
          <Link
            to="/"
            className="rounded-lg border border-slate-300 bg-white px-6 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            프로젝트 소개로
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
