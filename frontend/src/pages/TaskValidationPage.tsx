import { useCallback, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { StepHeader } from '../components/domain-recommendation/StepHeader'
import { DatasetSummaryCard } from '../components/domain-recommendation/DatasetSummaryCard'
import { SiteFooter } from '../components/layout/SiteFooter'
import { formatInlineBold } from '../components/consistency-review/inlineBold'
import { ComparisonMetricsChart } from '../components/task-validation/ComparisonMetricsChart'
import { LearningCurveComparison } from '../components/task-validation/LearningCurveComparison'
import { MOCK_FALLBACK_DOMAIN_LABELS } from '../data/externalDiscoveryMock'
import { buildMockProcedureIssues, buildMockTaskComparison } from '../data/taskValidationMock'
import type { PipelineStepBackContext } from '../types/pipelineNavigation'
import type { SyntheticGenerationLocationState } from '../types/syntheticGeneration'
import type { TaskValidationLocationState } from '../types/taskValidation'

const EVAL_MS = 2_400

function stripSyntheticForRetry(s: TaskValidationLocationState): SyntheticGenerationLocationState {
  const { synthetic: _s, ...rest } = s
  return rest
}

const severityStyles = {
  high: 'border-red-200 bg-red-50/90 text-red-950',
  medium: 'border-amber-200 bg-amber-50/90 text-amber-950',
  low: 'border-slate-200 bg-slate-50 text-slate-800',
} as const

export function TaskValidationPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const state = location.state as TaskValidationLocationState | null

  const [evalRunning, setEvalRunning] = useState(false)
  const [evalDone, setEvalDone] = useState(false)
  const [runNonce, setRunNonce] = useState(0)

  const comparison = useMemo(() => {
    if (!state) return null
    return buildMockTaskComparison(state.datasetSummary, state.synthetic.fileName, runNonce)
  }, [state, runNonce])

  const stepBackContext = useMemo((): PipelineStepBackContext | undefined => {
    if (!state) return undefined
    return {
      datasetSummary: state.datasetSummary,
      domainLabels: state.domainLabels,
      prepareState: state.prepareState,
      consistencyReview: state.consistencyReview,
      syntheticGeneration: stripSyntheticForRetry(state),
    }
  }, [state])

  const issues = useMemo(() => {
    if (!state) return []
    return buildMockProcedureIssues({
      datasetSummary: state.datasetSummary,
      synthetic: state.synthetic,
      includedDatasetIds: state.includedDatasetIds,
      includedKnowledgeIds: state.includedKnowledgeIds,
      reviewedDatasetCount: state.reviewedDatasetCount,
      reviewedKnowledgeCount: state.reviewedKnowledgeCount,
      domainLabels: state.domainLabels,
      prepareState: state.prepareState,
      consistencyReview: state.consistencyReview,
    })
  }, [state])

  const runComparison = useCallback(() => {
    setEvalRunning(true)
    setEvalDone(false)
    window.setTimeout(() => {
      setEvalRunning(false)
      setEvalDone(true)
    }, EVAL_MS)
  }, [])

  const rerunEvaluationOnly = useCallback(() => {
    setRunNonce((n) => n + 1)
    setEvalDone(false)
    setEvalRunning(true)
    window.setTimeout(() => {
      setEvalRunning(false)
      setEvalDone(true)
    }, EVAL_MS)
  }, [])

  if (!state || !comparison) {
    return (
      <div className="min-h-dvh bg-slate-100 px-4 py-16 font-sans text-slate-900">
        <div className="mx-auto max-w-lg rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <p className="text-sm text-slate-700">
            비교 검증에 필요한 맥락이 없습니다. 합성 데이터 생성을 완료한 뒤 이동해 주세요.
          </p>
          <Link
            to="/synthetic-generation"
            className="mt-6 inline-block text-sm font-medium text-indigo-700 underline"
          >
            합성 데이터 생성으로
          </Link>
        </div>
      </div>
    )
  }

  const { datasetSummary, synthetic, domainLabels } = state

  return (
    <div className="min-h-dvh bg-slate-100 font-sans text-slate-900">
      <StepHeader
        activeStepIndex={6}
        stepBackContext={stepBackContext}
        title="태스크 비교 검증"
        description="처음에 설정한 과업을 동일한 간단 평가 레이어로 돌려, 원본만 학습한 경우와 합성을 섞은 경우를 나란히 봅니다. 절차상 주의점을 정리하고 필요 시 이전 단계로 되돌아갈 수 있습니다."
      />
      <main className="mx-auto max-w-[1120px] space-y-6 px-4 py-8 sm:px-6">
        <DatasetSummaryCard summary={datasetSummary} />

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
          <h2 className="text-base font-semibold text-slate-900">간단 평가 레이어</h2>
          <p className="mt-1 text-sm text-slate-600">
            실제 서비스에서는 여기에 고정된 전처리·모델·검증 분할이 올라갑니다. 지금은 같은 조건으로{' '}
            <span className="font-medium text-slate-800">베이스라인(원본만)</span>과{' '}
            <span className="font-medium text-slate-800">보강(원본+합성)</span> 두 트랙을 가정해
            지표를 채웁니다.
          </p>
          <div className="mt-4 rounded-lg border border-slate-100 bg-slate-50/90 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">과업</p>
            <p className="mt-1 text-sm font-medium text-slate-900">{comparison.taskLabel}</p>
            <p className="mt-3 text-xs text-slate-500">합성 파일 (참조)</p>
            <p className="font-mono text-sm text-slate-800">{synthetic.fileName}</p>
          </div>
          <div className="mt-4 flex flex-wrap justify-end gap-2">
            {!evalDone && !evalRunning && (
              <button
                type="button"
                onClick={runComparison}
                className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
              >
                베이스라인·보강 비교 실행
              </button>
            )}
            {evalDone && !evalRunning && (
              <button
                type="button"
                onClick={rerunEvaluationOnly}
                className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50"
              >
                평가 다시 실행
              </button>
            )}
          </div>
          {evalRunning && (
            <div
              className="mt-6 flex items-center gap-4 rounded-lg border border-indigo-100 bg-indigo-50/80 px-4 py-4"
              role="status"
              aria-live="polite"
            >
              <div
                className="size-9 shrink-0 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-700"
                aria-hidden
              />
              <div>
                <p className="text-sm font-semibold text-slate-900">평가 실행 중</p>
                <p className="text-xs text-slate-600">
                  두 트랙을 순차로 학습·추론하는 지연입니다.
                </p>
              </div>
            </div>
          )}
        </section>

        {evalDone && !evalRunning && (
          <>
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
              <h2 className="text-base font-semibold text-slate-900">결과 비교</h2>
              <h3 className="mt-5 text-sm font-semibold text-slate-800">검증 지표</h3>
              <ComparisonMetricsChart metrics={comparison.metrics} />

              <LearningCurveComparison curve={comparison.learningCurve} />

              <h3 className="mt-8 text-sm font-semibold text-slate-800">
                일반화·보정·견고성
              </h3>
              <p className="mt-1 text-xs text-slate-600">
                과적합 간격, 보정, 약한 분포 이동 가정 등을 같은 레이어에서 베이스라인과 보강을
                비교합니다. (↑)(↓)는 이상적 방향입니다.
              </p>
              <ComparisonMetricsChart metrics={comparison.generalizationMetrics} />
              <div className="mt-6 overflow-x-auto rounded-lg border border-slate-100">
                <table className="w-full min-w-[520px] text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-4 py-3">일반화 관련 지표</th>
                      <th className="px-4 py-3">베이스라인</th>
                      <th className="px-4 py-3">보강</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparison.generalizationMetrics.map((row) => (
                      <tr key={row.label} className="border-b border-slate-100 last:border-0">
                        <td className="px-4 py-3 font-medium text-slate-900">{row.label}</td>
                        <td className="px-4 py-3 tabular-nums text-slate-700">{row.baselineValue}</td>
                        <td className="px-4 py-3 tabular-nums font-medium text-indigo-900">
                          {row.augmentedValue}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-8 overflow-x-auto rounded-lg border border-slate-100">
                <table className="w-full min-w-[520px] text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-4 py-3">지표</th>
                      <th className="px-4 py-3">베이스라인 (원본만)</th>
                      <th className="px-4 py-3">보강 (원본 + 합성)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparison.metrics.map((row) => (
                      <tr key={row.label} className="border-b border-slate-100 last:border-0">
                        <td className="px-4 py-3 font-medium text-slate-900">{row.label}</td>
                        <td className="px-4 py-3 tabular-nums text-slate-700">{row.baselineValue}</td>
                        <td className="px-4 py-3 tabular-nums font-medium text-indigo-900">
                          {row.augmentedValue}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {comparison.metrics.some((m) => m.note) && (
                <ul className="mt-3 space-y-1 text-xs text-slate-600">
                  {comparison.metrics
                    .filter((m) => m.note)
                    .map((m) => (
                      <li key={m.label}>
                        <span className="font-medium text-slate-700">{m.label}:</span> {m.note}
                      </li>
                    ))}
                </ul>
              )}
              <ul className="mt-5 space-y-2 text-sm leading-relaxed text-slate-700">
                {comparison.summaryLines.map((line, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="font-mono text-slate-400">·</span>
                    <span>{formatInlineBold(line)}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
              <h2 className="text-base font-semibold text-slate-900">이번 진행 중 조정이 필요한 부분</h2>
              <p className="mt-1 text-sm text-slate-600">
                아래는 <span className="font-medium text-slate-800">이번에 입력·선택·검토·포함 표시한
                내용</span>을 바탕으로, 앞 단계로 돌아가 바꿀 수 있는 지점만 정리합니다. 고정된
                파이프라인 구조 자체의 한계가 아니라, <span className="font-medium text-slate-800">당신이
                거친 경로에서 생긴 리스크</span>를 짚습니다.
              </p>
              <ul className="mt-5 space-y-3">
                {issues.map((issue) => (
                  <li
                    key={`${issue.pipelineStep}-${issue.title}`}
                    className={`rounded-lg border px-4 py-3 text-sm ${severityStyles[issue.severity]}`}
                  >
                    <p className="text-xs font-semibold uppercase tracking-wide opacity-80">
                      {issue.pipelineStep} ·{' '}
                      {issue.severity === 'high'
                        ? '높음'
                        : issue.severity === 'medium'
                          ? '중간'
                          : '낮음'}
                    </p>
                    <p className="mt-1 font-semibold">{issue.title}</p>
                    <p className="mt-1 text-sm opacity-95">{issue.detail}</p>
                    <p className="mt-2 border-t border-black/5 pt-2 text-xs opacity-90">
                      <span className="font-medium">수정 방향:</span> {issue.suggestion}
                    </p>
                    {issue.fix && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            navigate(issue.fix!.to, {
                              state: issue.fix!.state,
                            })
                          }
                          className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
                        >
                          {issue.fix.buttonLabel}
                        </button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
              {domainLabels.length > 0 && (
                <p className="mt-4 text-xs text-slate-500">
                  선택 도메인 라벨 {domainLabels.length}건이 앞 단계에서 사용되었습니다.
                </p>
              )}
            </section>
          </>
        )}

        <section className="rounded-xl border border-slate-300 bg-slate-50/90 p-5">
          <h2 className="text-sm font-semibold text-slate-900">재시도 · 되돌아가기</h2>
          <p className="mt-1 text-sm text-slate-600">
            문제가 명확해지면 해당 단계만 다시 거치는 편이 빠릅니다.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => navigate('/synthetic-generation', { state: stripSyntheticForRetry(state) })}
              className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
            >
              합성 데이터 재생성
            </button>
            <button
              type="button"
              onClick={() =>
                navigate('/external-discovery', {
                  state: {
                    datasetSummary: state.datasetSummary,
                    selectedDomainLabels:
                      state.domainLabels.length > 0
                        ? state.domainLabels
                        : MOCK_FALLBACK_DOMAIN_LABELS,
                  },
                })
              }
              className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              지식 탐색으로 (후보 다시 고름)
            </button>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              이전 화면
            </button>
            <Link
              to="/"
              className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              프로젝트 소개
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}
