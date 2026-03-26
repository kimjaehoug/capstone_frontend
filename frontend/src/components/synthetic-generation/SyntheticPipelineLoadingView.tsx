export type SyntheticLoadingPhase = 'training' | 'applying' | 'generating'

const STEPS: { id: SyntheticLoadingPhase; title: string; subtitle: string }[] = [
  {
    id: 'training',
    title: '모델 학습',
    subtitle: '원본 분포와 제약을 반영해 생성 모델을 학습하는 중입니다.',
  },
  {
    id: 'applying',
    title: '적용',
    subtitle: '학습된 모델을 현재 파이프라인 설정에 맞게 적용하는 중입니다.',
  },
  {
    id: 'generating',
    title: '생성',
    subtitle: '합성 행을 샘플링하고 스키마에 맞게 후처리하는 중입니다.',
  },
]

type SyntheticPipelineLoadingViewProps = {
  activePhase: SyntheticLoadingPhase
}

export function SyntheticPipelineLoadingView({ activePhase }: SyntheticPipelineLoadingViewProps) {
  const activeIndex = STEPS.findIndex((s) => s.id === activePhase)
  const current = STEPS[activeIndex] ?? STEPS[0]

  return (
    <div className="flex min-h-[calc(100dvh-4rem)] items-center justify-center bg-slate-100 px-4 py-12">
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <div
          className="mx-auto size-11 animate-spin rounded-full border-2 border-slate-200 border-t-indigo-700"
          aria-hidden
        />
        <p className="mt-8 text-base font-semibold text-slate-900">{current.title}</p>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">{current.subtitle}</p>

        <ol className="mt-8 space-y-3 text-left" aria-label="합성 파이프라인 진행">
          {STEPS.map((step, i) => {
            const done = i < activeIndex
            const active = i === activeIndex
            return (
              <li
                key={step.id}
                className={`flex items-start gap-3 rounded-lg border px-3 py-2.5 text-sm ${
                  active
                    ? 'border-indigo-200 bg-indigo-50/80 text-slate-900'
                    : done
                      ? 'border-emerald-200 bg-emerald-50/50 text-slate-700'
                      : 'border-slate-100 bg-slate-50/80 text-slate-500'
                }`}
              >
                <span
                  className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    active
                      ? 'bg-indigo-700 text-white'
                      : done
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 text-slate-600'
                  }`}
                  aria-hidden
                >
                  {done ? '✓' : i + 1}
                </span>
                <span>
                  <span className="font-semibold">{step.title}</span>
                  {active && (
                    <span className="mt-0.5 block text-xs font-normal text-slate-600">
                      진행 중…
                    </span>
                  )}
                </span>
              </li>
            )
          })}
        </ol>
        <p className="mt-6 font-mono text-[11px] text-slate-400">목업 지연 · 실제 API 없음</p>
      </div>
    </div>
  )
}
