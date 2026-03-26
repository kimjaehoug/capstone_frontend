/**
 * 입력 단계 워크플로 요약 — 히어로와 중복되지 않도록 짧은 안내만 표시
 */
export function ProjectIntroCard() {
  const steps = [
    {
      step: '01',
      title: '데이터 업로드',
      body: 'CSV를 올리면 행·열과 컬럼 목록을 즉시 확인합니다.',
    },
    {
      step: '02',
      title: '태스크 정의',
      body: '타깃 열(복수 선택 가능), 문제 유형, 도메인 설명을 지정합니다.',
    },
    {
      step: '03',
      title: '점검 · 메타 선택',
      body: '결측·불균형을 확인하고 합성 학습용 메타데이터 열을 고릅니다.',
    },
  ] as const

  return (
    <section
      className="rounded-[20px] border border-[#eeeeee] bg-gradient-to-br from-[#fafafa] to-[#f1f5f9]/70 p-6 shadow-[0_2px_12px_rgba(0,0,0,0.04)] md:p-7"
      aria-labelledby="workflow-heading"
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-700">
            Workflow
          </p>
          <h2
            id="workflow-heading"
            className="font-display mt-1 text-lg font-semibold tracking-tight text-slate-900"
          >
            이 화면에서 진행하는 순서
          </h2>
        </div>
      </div>
      <ul className="mt-6 grid gap-4 sm:grid-cols-3">
        {steps.map((s) => (
          <li
            key={s.step}
            className="rounded-xl border border-slate-200/80 bg-white/70 p-4 shadow-sm shadow-slate-900/5"
          >
            <span className="font-mono text-xs font-medium text-slate-700">{s.step}</span>
            <p className="mt-2 font-display text-sm font-semibold text-slate-900">{s.title}</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">{s.body}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
