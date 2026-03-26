import { TASK_OPTIONS, type TaskType } from '../../types/dataInput'

const DESC_PREVIEW_LEN = 160

type DatasetSummaryCardProps = {
  fileName: string | null
  targetColumns: string[]
  taskType: TaskType
  description: string
  canStart: boolean
  onAnalyze: () => void | Promise<void>
  nextLoading?: boolean
  nextButtonLabel?: string
}

function taskLabel(type: TaskType) {
  return TASK_OPTIONS.find((o) => o.value === type)?.label ?? type
}

export function DatasetSummaryCard({
  fileName,
  targetColumns,
  taskType,
  description,
  canStart,
  onAnalyze,
  nextLoading = false,
  nextButtonLabel = '다음: 데이터 점검',
}: DatasetSummaryCardProps) {
  const trimmed = description.trim()
  const preview =
    trimmed.length > DESC_PREVIEW_LEN ? `${trimmed.slice(0, DESC_PREVIEW_LEN)}…` : trimmed || '—'

  return (
    <section
      className="rounded-[20px] border border-[#eeeeee] bg-gradient-to-br from-white to-[#fafafa] p-6 shadow-[0_2px_12px_rgba(0,0,0,0.05)] md:p-8"
      aria-labelledby="summary-heading"
    >
      <h2
        id="summary-heading"
        className="font-display text-lg font-semibold tracking-tight text-slate-900"
      >
        3. 입력 요약 및 다음 단계
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        확인 후 다음 화면에서 결측·불균형을 점검하고 합성 학습용 메타데이터 열을 선택합니다.
      </p>

      <ul className="mt-6 space-y-3 rounded-xl border border-[#eeeeee] bg-[#fafafa] p-4 text-sm">
        <li className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
          <span className="shrink-0 font-medium text-slate-500 sm:w-36">업로드 파일</span>
          <span className="font-mono text-slate-900">{fileName ?? '—'}</span>
        </li>
        <li className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
          <span className="shrink-0 font-medium text-slate-500 sm:w-36">타깃 컬럼</span>
          <span className="font-mono text-sm break-all text-slate-900">
            {targetColumns.length > 0 ? targetColumns.join(', ') : '—'}
          </span>
        </li>
        <li className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
          <span className="shrink-0 font-medium text-slate-500 sm:w-36">태스크</span>
          <span className="text-slate-900">{taskLabel(taskType)}</span>
        </li>
        <li className="flex flex-col gap-0.5 sm:flex-row sm:gap-3">
          <span className="shrink-0 font-medium text-slate-500 sm:w-36">설명 미리보기</span>
          <span className="whitespace-pre-wrap text-slate-700">{preview}</span>
        </li>
      </ul>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-500">
          {!canStart &&
            !nextLoading &&
            '파일 업로드 후 타깃 컬럼을 하나 이상 선택하면 다음 단계로 갈 수 있습니다.'}
        </p>
        <button
          type="button"
          disabled={!canStart || nextLoading}
          onClick={() => void onAnalyze()}
          className="inline-flex items-center justify-center rounded-[40px] bg-slate-900 px-6 py-2.5 text-sm font-medium text-white shadow-md shadow-slate-900/20 transition hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500 disabled:cursor-not-allowed disabled:bg-[#e0e0e0] disabled:text-[#9e9e9e] disabled:shadow-none"
        >
          {nextLoading ? '불러오는 중…' : nextButtonLabel}
        </button>
      </div>
    </section>
  )
}
