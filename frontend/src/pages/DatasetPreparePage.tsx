import { useCallback, useMemo, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { isMockPrototypeDescription } from '../data/mockPrototype'
import { StepHeader } from '../components/domain-recommendation/StepHeader'
import { SiteFooter } from '../components/layout/SiteFooter'
import {
  IMPUTATION_OPTIONS,
  type DatasetPrepareLocationState,
  type MissingImputationMethod,
} from '../types/prepare'
import type { TaskType } from '../types/dataInput'
import { TASK_OPTIONS } from '../types/dataInput'
import { buildDomainDatasetSummary } from '../utils/buildDomainDatasetSummary'
import {
  computeClassImbalance,
  computeMissingStats,
  computeNumericTargetStats,
  shouldShowClassImbalance,
} from '../utils/datasetStats'

function taskLabel(type: TaskType) {
  return TASK_OPTIONS.find((o) => o.value === type)?.label ?? type
}

function formatPct(rate: number) {
  return `${(rate * 100).toFixed(2)}%`
}

export function DatasetPreparePage() {
  const location = useLocation()
  const navigate = useNavigate()
  const state = location.state as DatasetPrepareLocationState | null

  const missingStats = useMemo(() => {
    if (!state?.rows || !state.columns.length) return []
    return computeMissingStats(state.rows, state.columns)
  }, [state])

  const missingByCol = useMemo(() => new Map(missingStats.map((s) => [s.column, s])), [missingStats])

  /** 결측 0%이면서 타깃이 아닌 열만 합성 학습 메타 후보 */
  const metadataCandidates = useMemo(() => {
    if (!state) return []
    return state.columns.filter((c) => {
      const s = missingByCol.get(c)
      return s && s.missingRate === 0 && !state.targetColumns.includes(c)
    })
  }, [state, missingByCol])

  const [metadataColumns, setMetadataColumns] = useState<string[]>(() => [...metadataCandidates])
  const [imputationMethod, setImputationMethod] = useState<MissingImputationMethod>('mean')

  const imbalanceByTarget = useMemo(() => {
    if (!state?.rows || !shouldShowClassImbalance(state.taskType)) return []
    return state.targetColumns.map((col) => ({
      col,
      stat: computeClassImbalance(state.rows, col),
    }))
  }, [state])

  const numericByTarget = useMemo(() => {
    if (!state?.rows || state.taskType !== 'regression') return []
    return state.targetColumns.map((col) => ({
      col,
      stat: computeNumericTargetStats(state.rows, col),
    }))
  }, [state])

  const columnsWithMissing = useMemo(
    () => missingStats.filter((s) => s.missingRate > 0).sort((a, b) => b.missingRate - a.missingRate),
    [missingStats],
  )

  const toggleMetadata = useCallback((col: string) => {
    setMetadataColumns((prev) =>
      prev.includes(col) ? prev.filter((c) => c !== col) : [...prev, col],
    )
  }, [])

  const selectAllMeta = useCallback(() => {
    setMetadataColumns(metadataCandidates)
  }, [metadataCandidates])

  const clearMeta = useCallback(() => {
    setMetadataColumns([])
  }, [])

  const handleConfirm = useCallback(() => {
    if (!state) return
    const payload = {
      fileName: state.fileName,
      rowCount: state.rowCount,
      targetColumns: state.targetColumns,
      taskType: state.taskType,
      description: state.description,
      metadataColumnsForSynthesis: metadataColumns,
      missingImputation: imputationMethod,
      missingStats,
      imbalanceSummary: imbalanceByTarget,
      numericSummary: numericByTarget,
    }
    console.info('[DatasetPreparePage] metadata & profile', payload)
    navigate('/domain-recommendation', {
      state: {
        datasetSummary: buildDomainDatasetSummary(state, metadataColumns),
        prepareState: state,
      },
    })
  }, [
    state,
    metadataColumns,
    imputationMethod,
    missingStats,
    imbalanceByTarget,
    numericByTarget,
    navigate,
  ])

  if (!state?.rows || !state.columns?.length) {
    return <Navigate to="/input" replace />
  }

  const anyTargetMissing = state.targetColumns.some(
    (c) => (missingByCol.get(c)?.missingRate ?? 0) > 0,
  )

  const canConfirmMetadata =
    metadataColumns.length > 0 && metadataColumns.every((c) => metadataCandidates.includes(c))

  return (
    <div className="min-h-dvh bg-[#fafafa] font-sans text-[#1a1a1a]">
      <StepHeader
        activeStepIndex={1}
        title="데이터 분석"
        description="불균형·메타데이터·결측 상태를 확인하고 다음 단계에 사용할 기준을 확정합니다."
      />

      <main className="relative z-10 -mt-4 space-y-8 px-4 pb-20 sm:px-[6%] md:px-[8.3333333333%]">
        {isMockPrototypeDescription(state.description) && (
          <div className="mx-auto max-w-[1120px] rounded-xl border border-black/15 bg-white px-4 py-3 text-sm text-[#111] md:px-5">
            <span className="font-semibold">프로토타입 목업 모드</span>
            <span className="mt-1 block text-xs font-normal text-[#444]">
              실제 데이터가 아닌 샘플입니다. 보여주기·UI 검증용입니다.
            </span>
          </div>
        )}

        <div className="mx-auto max-w-[1120px] rounded-[20px] border border-[#eeeeee] bg-white p-6 shadow-[0_4px_24px_rgba(0,0,0,0.06)] md:p-8">
          <h2 className="font-display text-lg font-semibold text-[#1a1a1a]">요약</h2>
          <ul className="mt-3 grid gap-2 text-sm text-[#545454] sm:grid-cols-2">
            <li>
              <span className="text-[#757575]">파일</span>{' '}
              <span className="font-mono text-[#1a1a1a]">{state.fileName}</span>
            </li>
            <li>
              <span className="text-[#757575]">행·열</span>{' '}
              {state.rowCount.toLocaleString()} × {state.colCount}
            </li>
            <li>
              <span className="text-[#757575]">타깃</span>{' '}
              <span className="font-mono text-xs">{state.targetColumns.join(', ')}</span>
            </li>
            <li>
              <span className="text-[#757575]">태스크</span> {taskLabel(state.taskType)}
            </li>
          </ul>
        </div>

        {/* 불균형 / 분포 — 메인 */}
        <div className="mx-auto max-w-[1120px] rounded-[20px] border-2 border-[#c39eff]/50 bg-gradient-to-b from-white to-[#faf8ff] p-6 shadow-[0_8px_32px_rgba(127,46,255,0.12)] md:p-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7f2eff]">
            메인 · 타깃 분포
          </p>
          <h2 className="font-display mt-2 text-xl font-semibold tracking-tight text-[#1a1a1a] md:text-2xl">
            {state.taskType === 'regression' ? '타깃 수치 분포' : '불균형 · 클래스 분포'}
          </h2>
          <p className="mt-2 text-sm text-[#757575]">
            {state.taskType === 'regression'
              ? '회귀 타깃의 기초 통계입니다.'
              : '분류·이상탐지 타깃의 클래스 비율과 다수:소수 비(imbalance ratio)를 봅니다.'}
          </p>

          {state.taskType === 'regression' && (
            <div className="mt-4 space-y-4">
              {numericByTarget.map(({ col, stat }) =>
                stat ? (
                  <div
                    key={col}
                    className="rounded-xl border border-[#eeeeee] bg-[#fafafa] p-4 text-sm"
                  >
                    <p className="font-mono text-sm font-semibold text-[#1a1a1a]">{col}</p>
                    <dl className="mt-2 grid grid-cols-2 gap-2 text-[#545454] sm:grid-cols-3">
                      <div>
                        <dt className="text-xs text-[#999]">유효 개수</dt>
                        <dd className="tabular-nums font-medium">{stat.count.toLocaleString()}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[#999]">최소</dt>
                        <dd className="tabular-nums font-medium">{stat.min.toFixed(4)}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[#999]">최대</dt>
                        <dd className="tabular-nums font-medium">{stat.max.toFixed(4)}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[#999]">평균</dt>
                        <dd className="tabular-nums font-medium">{stat.mean.toFixed(4)}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-[#999]">표준편차</dt>
                        <dd className="tabular-nums font-medium">{stat.std.toFixed(4)}</dd>
                      </div>
                    </dl>
                  </div>
                ) : (
                  <p key={col} className="text-sm text-red-700">
                    <span className="font-mono">{col}</span>: 수치로 해석 가능한 값이 없습니다.
                  </p>
                ),
              )}
            </div>
          )}

          {shouldShowClassImbalance(state.taskType) && (
            <div className="mt-4 space-y-6">
              {imbalanceByTarget.map(({ col, stat }) => (
                <div key={col} className="rounded-xl border border-[#eeeeee] bg-[#fafafa] p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-mono text-sm font-semibold text-[#1a1a1a]">{col}</p>
                    {stat && stat.distinctCount > 0 && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          stat.isHighlyImbalanced
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-emerald-100 text-emerald-900'
                        }`}
                      >
                        {stat.isHighlyImbalanced
                          ? '불균형 가능성 큼'
                          : '상대적으로 완만'}
                      </span>
                    )}
                  </div>
                  {!stat && (
                    <p className="mt-2 text-sm text-[#757575]">
                      범주 수가 50개를 넘어 분포 표를 생략했습니다. 필요 시 전처리로 묶음·이진화를
                      검토하세요.
                    </p>
                  )}
                  {stat && stat.distinctCount === 0 && (
                    <p className="mt-2 text-sm text-red-700">유효 라벨이 없습니다.</p>
                  )}
                  {stat && stat.distinctCount > 0 && stat.distinctCount <= 50 && (
                    <>
                      <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                        <div>
                          <dt className="text-xs text-[#999]">소수 클래스 비율</dt>
                          <dd className="font-medium tabular-nums">
                            {formatPct(stat.minorityRatio)}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-[#999]">다수:소수 비 (imbalance ratio)</dt>
                          <dd className="font-medium tabular-nums">
                            {stat.imbalanceRatio != null
                              ? `${stat.imbalanceRatio.toFixed(2)} : 1`
                              : '—'}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-xs text-[#999]">서로 다른 값 개수</dt>
                          <dd className="font-medium">{stat.distinctCount}</dd>
                        </div>
                      </dl>
                      <div className="mt-4 max-h-48 overflow-y-auto rounded-lg border border-[#e0e0e0] bg-white p-2">
                        <table className="w-full text-xs">
                          <thead>
                            <tr className="text-left text-[#999]">
                              <th className="py-1 pr-2">값</th>
                              <th className="py-1 pr-2">개수</th>
                              <th className="py-1">비율</th>
                            </tr>
                          </thead>
                          <tbody>
                            {stat.valueCounts.map((r) => (
                              <tr key={r.value} className="border-t border-[#f5f5f5]">
                                <td className="max-w-[200px] truncate py-1 font-mono" title={r.value}>
                                  {r.value}
                                </td>
                                <td className="py-1 tabular-nums">{r.count.toLocaleString()}</td>
                                <td className="py-1 tabular-nums">{formatPct(r.ratio)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 메타데이터 선택 */}
        <div className="mx-auto max-w-[1120px] rounded-[20px] border border-[#eeeeee] bg-white p-6 shadow-[0_4px_24px_rgba(0,0,0,0.06)] md:p-8">
          <h2 className="font-display text-lg font-semibold text-[#1a1a1a]">
            합성 데이터 학습용 메타데이터 열
          </h2>
          <p className="mt-1 text-sm text-[#757575]">
            결측이 <strong className="text-[#1a1a1a]">0%</strong>인 열 중에서, 타깃이 아닌 열만 선택할 수
            있습니다.
          </p>
          {metadataCandidates.length === 0 ? (
            <p className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-900">
              조건을 만족하는 열이 없습니다. 결측을 제거·대체하거나 타깃 구성을 조정해 주세요.
            </p>
          ) : (
            <>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={selectAllMeta}
                  className="rounded-lg border border-[#e0e0e0] bg-[#fafafa] px-3 py-1.5 text-xs font-medium text-[#1a1a1a] hover:border-slate-400"
                >
                  후보 전체 선택
                </button>
                <button
                  type="button"
                  onClick={clearMeta}
                  className="rounded-lg border border-[#e0e0e0] bg-[#fafafa] px-3 py-1.5 text-xs font-medium text-[#1a1a1a] hover:border-slate-400"
                >
                  선택 해제
                </button>
              </div>
              <div
                role="group"
                aria-label="합성 학습 메타데이터 열"
                className="mt-4 max-h-72 space-y-1 overflow-y-auto rounded-xl border border-[#e0e0e0] bg-[#fafafa] p-2"
              >
                {metadataCandidates.map((c) => {
                  const checked = metadataColumns.includes(c)
                  return (
                    <label
                      key={c}
                      className={`flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 ${
                        checked ? 'bg-[#f6f0ff]/90' : 'hover:bg-white/90'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleMetadata(c)}
                        className="size-4 rounded border-[#bdbdbd] text-[#7f2eff] focus:ring-[#7f2eff]"
                      />
                      <span className="font-mono text-sm text-[#1a1a1a]">{c}</span>
                      <span className="ml-auto text-xs text-emerald-700">결측 0%</span>
                    </label>
                  )
                })}
              </div>
              <p className="mt-2 text-xs text-[#757575]">
                선택됨 {metadataColumns.length}개 / 후보 {metadataCandidates.length}개
              </p>
            </>
          )}
        </div>

        {/* 결측 요약 · 대치 방식 */}
        <div className="mx-auto max-w-[1120px] rounded-[20px] border border-[#eeeeee] bg-white p-6 shadow-[0_4px_24px_rgba(0,0,0,0.06)] md:p-8">
          <h2 className="font-display text-lg font-semibold text-[#1a1a1a]">결측 · 대치</h2>
          <p className="mt-1 text-sm text-[#757575]">
            수치형 열의 결측을 어떻게 채울지 선택합니다. (다음 단계 파이프라인 연동용 목업)
          </p>
          {anyTargetMissing && (
            <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
              선택한 타깃 열 중 결측이 있습니다. 아래 대치 방식을 적용하는 전처리를 권장합니다.
            </p>
          )}
          <fieldset className="mt-5">
            <legend className="text-xs font-semibold uppercase tracking-wide text-[#757575]">
              결측 대치
            </legend>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              {IMPUTATION_OPTIONS.map((opt) => (
                <label
                  key={opt.value}
                  className={`flex cursor-pointer items-start gap-2 rounded-xl border px-3 py-2.5 text-sm transition sm:min-w-[200px] ${
                    imputationMethod === opt.value
                      ? 'border-[#7f2eff] bg-[#f6f0ff]'
                      : 'border-[#e8e8e8] bg-[#fafafa] hover:border-[#c39eff]/60'
                  }`}
                >
                  <input
                    type="radio"
                    name="imputation"
                    value={opt.value}
                    checked={imputationMethod === opt.value}
                    onChange={() => setImputationMethod(opt.value)}
                    className="mt-0.5 size-4 border-[#bdbdbd] text-[#7f2eff] focus:ring-[#7f2eff]"
                  />
                  <span>
                    <span className="font-medium text-[#1a1a1a]">{opt.label}</span>
                    <span className="mt-0.5 block text-xs font-normal text-[#757575]">
                      {opt.hint}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="mt-6 border-t border-[#f0f0f0] pt-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#757575]">
              결측이 있는 열
            </p>
            {columnsWithMissing.length === 0 ? (
              <p className="mt-2 text-sm text-emerald-800">모든 열에서 결측이 없습니다.</p>
            ) : (
              <div className="mt-2 overflow-x-auto rounded-lg border border-[#eeeeee]">
                <table className="w-full min-w-[280px] text-left text-sm">
                  <thead className="border-b border-[#eeeeee] bg-[#fafafa] text-xs font-semibold text-[#757575]">
                    <tr>
                      <th className="px-3 py-2">컬럼</th>
                      <th className="px-3 py-2">결측률</th>
                    </tr>
                  </thead>
                  <tbody>
                    {columnsWithMissing.map((s) => {
                      const isTarget = state.targetColumns.includes(s.column)
                      return (
                        <tr key={s.column} className="border-b border-[#f5f5f5] last:border-0">
                          <td className="px-3 py-2 font-mono text-xs text-[#1a1a1a]">
                            {s.column}
                            {isTarget && (
                              <span className="ml-1.5 rounded bg-[#f6f0ff] px-1 py-0.5 text-[10px] font-semibold text-[#7f2eff]">
                                타깃
                              </span>
                            )}
                          </td>
                          <td className="px-3 py-2 tabular-nums text-[#545454]">
                            {formatPct(s.missingRate)}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="mx-auto flex max-w-[1120px] flex-col items-stretch gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={!canConfirmMetadata}
            onClick={handleConfirm}
            className="inline-flex items-center justify-center rounded-[40px] bg-slate-900 px-8 py-3 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-[#e0e0e0] disabled:text-[#9e9e9e]"
          >
            다음: 도메인 추천
          </button>
        </div>
        {!canConfirmMetadata && metadataCandidates.length > 0 && (
          <p className="mx-auto max-w-[1120px] text-center text-xs text-amber-800">
            메타데이터를 하나 이상 선택하면 확정할 수 있습니다.
          </p>
        )}
      </main>

      <SiteFooter />
    </div>
  )
}
