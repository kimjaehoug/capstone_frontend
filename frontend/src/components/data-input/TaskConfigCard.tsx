import { TASK_OPTIONS, type TaskType } from '../../types/dataInput'

type TaskConfigCardProps = {
  columns: string[]
  targetColumns: string[]
  onTargetColumnsChange: (cols: string[]) => void
  taskType: TaskType
  onTaskTypeChange: (t: TaskType) => void
  description: string
  onDescriptionChange: (v: string) => void
  disabled: boolean
}

export function TaskConfigCard({
  columns,
  targetColumns,
  onTargetColumnsChange,
  taskType,
  onTaskTypeChange,
  description,
  onDescriptionChange,
  disabled,
}: TaskConfigCardProps) {
  const toggleColumn = (name: string) => {
    if (targetColumns.includes(name)) {
      onTargetColumnsChange(targetColumns.filter((c) => c !== name))
    } else {
      onTargetColumnsChange([...targetColumns, name])
    }
  }

  const setSelected = (cols: string[]) => {
    onTargetColumnsChange(cols)
  }

  return (
    <section
      className="rounded-[20px] border border-[#eeeeee] bg-white p-6 shadow-[0_2px_12px_rgba(0,0,0,0.05)] md:p-8"
      aria-labelledby="config-heading"
    >
      <h2
        id="config-heading"
        className="font-display text-lg font-semibold tracking-tight text-slate-900"
      >
        2. 태스크 및 설명
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        보완 대상이 되는 타깃 열과 문제 유형을 지정합니다.
      </p>

      <div className="mt-6 space-y-6">
        <fieldset disabled={disabled || columns.length === 0} className="min-w-0">
          <legend className="text-sm font-medium text-slate-800">타깃 컬럼</legend>
          <p className="mt-0.5 text-xs text-slate-500">
            예측·보완에 쓰일 열만 고릅니다. ID·타임스탬프 등 메타 성격의 열은 선택하지 않아도 됩니다.
          </p>

          {columns.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelected([...columns])}
                className="rounded-lg border border-[#e0e0e0] bg-[#fafafa] px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-[#c39eff] hover:bg-white"
              >
                전체 선택
              </button>
              <button
                type="button"
                onClick={() => setSelected([])}
                className="rounded-lg border border-[#e0e0e0] bg-[#fafafa] px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-[#c39eff] hover:bg-white"
              >
                선택 해제
              </button>
            </div>
          )}

          <div
            role="group"
            aria-label="타깃으로 지정할 컬럼"
            className="mt-3 max-h-64 space-y-1 overflow-y-auto rounded-lg border border-[#e0e0e0] bg-[#fafafa] p-2"
          >
            {columns.length === 0 ? (
              <p className="px-2 py-3 text-sm text-slate-500">먼저 CSV를 업로드하세요.</p>
            ) : (
              columns.map((c) => {
                const checked = targetColumns.includes(c)
                return (
                  <label
                    key={c}
                    className={[
                      'flex cursor-pointer items-center gap-3 rounded-md px-2 py-2 transition-colors',
                      checked ? 'bg-slate-100' : 'hover:bg-white/80',
                      disabled ? 'cursor-not-allowed opacity-60' : '',
                    ].join(' ')}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleColumn(c)}
                      className="size-4 shrink-0 rounded border-[#bdbdbd] text-slate-700 focus:ring-slate-500"
                    />
                    <span className="min-w-0 flex-1 font-mono text-sm text-[#1a1a1a]">{c}</span>
                  </label>
                )
              })
            )}
          </div>
          <p className="mt-2 text-xs text-slate-500">
            선택됨 {targetColumns.length}개
            {columns.length > 0 ? ` / 전체 ${columns.length}열` : ''}
          </p>
        </fieldset>

        <fieldset disabled={disabled} className="space-y-3">
          <legend className="text-sm font-medium text-slate-800">태스크 유형</legend>
          <div className="grid gap-3 sm:grid-cols-3">
            {TASK_OPTIONS.map((opt) => {
              const checked = taskType === opt.value
              return (
                <label
                  key={opt.value}
                  className={[
                    'flex cursor-pointer flex-col rounded-xl border px-4 py-3 transition-colors',
                    checked
                      ? 'border-slate-500 bg-slate-100 ring-1 ring-slate-300/60'
                      : 'border-[#e0e0e0] hover:border-slate-400 hover:bg-[#fafafa]',
                    disabled ? 'cursor-not-allowed opacity-60' : '',
                  ].join(' ')}
                >
                  <span className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="taskType"
                      value={opt.value}
                      checked={checked}
                      onChange={() => onTaskTypeChange(opt.value)}
                      className="size-4 border-[#bdbdbd] text-slate-700 focus:ring-slate-500"
                    />
                    <span className="text-sm font-medium text-slate-900">{opt.label}</span>
                  </span>
                  <span className="mt-1 pl-6 text-xs text-slate-500">{opt.hint}</span>
                </label>
              )
            })}
          </div>
        </fieldset>

        <div>
          <label htmlFor="dataset-desc" className="block text-sm font-medium text-slate-800">
            데이터·문제 설명
          </label>
          <p className="mt-0.5 text-xs text-slate-500">
            도메인 맥락이나 실험 목적을 적어 두면 이후 에이전트 단계의 근거 추적에 도움이 됩니다.
          </p>
          <textarea
            id="dataset-desc"
            rows={4}
            disabled={disabled}
            value={description}
            onChange={(e) => onDescriptionChange(e.target.value)}
            placeholder="예: 의료 청구 데이터, 사기 여부가 소수 클래스이며 외부 공개 데이터와 정합성 검토가 필요합니다."
            className="mt-2 block w-full resize-y rounded-lg border border-[#e0e0e0] bg-white px-3 py-2 text-sm text-[#1a1a1a] shadow-sm placeholder:text-[#9e9e9e] focus:border-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-300 disabled:cursor-not-allowed disabled:bg-[#fafafa]"
          />
        </div>
      </div>
    </section>
  )
}
