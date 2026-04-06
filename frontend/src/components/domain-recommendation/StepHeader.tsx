import React, { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { MOCK_FALLBACK_DOMAIN_LABELS } from '../../data/externalDiscoveryMock'
import type { PipelineStepBackContext } from '../../types/pipelineNavigation'
import type { ExternalDiscoveryLocationState } from '../../types/externalDiscovery'
import type { DomainRecommendationLocationState } from '../../types/domainRecommendation'

const PIPELINE_STEPS = [
  '데이터 입력',
  '데이터 분석',
  '도메인 추천',
  '지식 탐색',
  '정합성 검토',
  '합성 데이터 생성',
  '결과 검증',
] as const

type StepHeaderProps = {
  title?: string
  description?: React.ReactNode
  /** 0: 데이터 입력 … 6: 결과 검증 */
  activeStepIndex?: number
  /** 이전(완료) 단계 pill 클릭 시 해당 화면으로 이동 */
  stepBackContext?: PipelineStepBackContext
}

export function StepHeader({
  title = '도메인 추천',
  description = '업로드된 데이터의 구조와 설명을 바탕으로 관련 도메인을 추천합니다. 필요한 도메인을 선택하거나 직접 추가하여 다음 단계에 활용할 수 있습니다.',
  activeStepIndex = 2,
  stepBackContext,
}: StepHeaderProps) {
  const navigate = useNavigate()
  const activeIndex = activeStepIndex

  const goToStep = useCallback(
    (index: number) => {
      if (index === activeIndex) return

      const ctx = stepBackContext
      const d = ctx?.datasetSummary
      const labels =
        ctx?.domainLabels && ctx.domainLabels.length > 0
          ? ctx.domainLabels
          : [...MOCK_FALLBACK_DOMAIN_LABELS]

      if (index === 0) {
        navigate('/input')
        return
      }
      if (index === 1) {
        if (ctx?.prepareState) navigate('/prepare', { state: ctx.prepareState })
        else navigate('/prepare')
        return
      }
      if (index === 2) {
        if (!d) {
          navigate('/domain-recommendation')
          return
        }
        const s: DomainRecommendationLocationState = {
          datasetSummary: d,
          prepareState: ctx?.prepareState,
        }
        navigate('/domain-recommendation', { state: s })
        return
      }
      if (index === 3) {
        if (!d) {
          navigate('/external-discovery')
          return
        }
        const s: ExternalDiscoveryLocationState = {
          datasetSummary: d,
          selectedDomainLabels: labels,
          prepareState: ctx?.prepareState,
        }
        navigate('/external-discovery', { state: s })
        return
      }
      if (index === 4) {
        if (ctx?.consistencyReview) navigate('/consistency-review', { state: ctx.consistencyReview })
        else navigate('/consistency-review')
        return
      }
      if (index === 5) {
        if (ctx?.syntheticGeneration) navigate('/synthetic-generation', { state: ctx.syntheticGeneration })
        else navigate('/synthetic-generation')
        return
      }
      if (index === 6) {
        navigate('/task-validation')
        return
      }
    },
    [stepBackContext, activeIndex, navigate],
  )

  const currentLabel = PIPELINE_STEPS[activeIndex] ?? ''
  const progressText = `${activeIndex + 1} / ${PIPELINE_STEPS.length}`

  return (
    <header className="relative overflow-hidden border-b border-slate-200 bg-slate-50">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-white via-slate-50 to-slate-100" />
      </div>
      <div className="relative mx-auto max-w-[1120px] px-4 py-8 sm:px-6">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-900 md:text-[1.65rem]">
          {title}
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-700 md:text-[15px]">
          {description}
        </p>
        <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-semibold text-slate-700">
          <span className="inline-block size-2 rounded-full bg-slate-900" aria-hidden />
          현재: {currentLabel} · {progressText}
        </div>
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-slate-900 transition-[width] duration-300"
            style={{ width: `${((activeIndex + 1) / PIPELINE_STEPS.length) * 100}%` }}
            aria-hidden
          />
        </div>

        <nav
          className="mt-8"
          aria-label="파이프라인 단계"
        >
          <ol className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 md:text-[13px]">
            {PIPELINE_STEPS.map((label, index) => {
              const isActive = index === activeIndex
              const isPast = index < activeIndex
              const interactive = index !== activeIndex

              const StepInner = (
                <>
                  <span
                    className={`flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                      isActive
                        ? 'bg-slate-900 text-white'
                        : isPast
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-200 text-slate-600'
                    }`}
                    aria-hidden
                  >
                    {isPast ? '✓' : index + 1}
                  </span>
                  <span className="whitespace-nowrap">{label}</span>
                </>
              )

              return (
                <li key={label} className="flex shrink-0 items-center">
                  {index > 0 && <span className="mx-1 hidden text-slate-300 sm:inline" aria-hidden>›</span>}
                  {interactive ? (
                    <button
                      type="button"
                      onClick={() => goToStep(index)}
                      className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-left transition hover:bg-slate-50 hover:ring-2 hover:ring-slate-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 ${
                        isActive
                          ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                          : isPast
                            ? 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                            : 'border-slate-300 bg-white text-slate-500'
                      }`}
                      aria-label={`${label} 단계로 이동`}
                    >
                      {StepInner}
                    </button>
                  ) : (
                    <span
                      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 ${
                        isActive
                          ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                          : isPast
                            ? 'border-slate-300 bg-white text-slate-700'
                            : 'border-slate-300 bg-white text-slate-500'
                      }`}
                    >
                      {StepInner}
                    </span>
                  )}
                </li>
              )
            })}
          </ol>
        </nav>
      </div>
    </header>
  )
}
