export function ReviewPurposeCard() {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
        정합성 검토의 목적
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-slate-700">
        외부 데이터셋과 외부 지식은 성격이 다르므로{' '}
        <span className="font-medium text-slate-900">검토 기준을 나눕니다</span>. 점수화하지 않고
        자연어 근거만 정리합니다. 각 항목 상단의{' '}
        <span className="font-medium text-slate-900">정합·비정합</span>은 해당 유형의{' '}
        <span className="font-medium text-slate-900">모든 기준을 만족</span>할 때만 정합,{' '}
        <span className="font-medium text-slate-900">하나라도 미만족</span>이면 비정합입니다.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-100 bg-slate-50/80 p-4">
          <h3 className="text-sm font-semibold text-slate-900">외부 데이터셋 (3가지)</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-700">
            <li className="flex gap-2">
              <span className="font-mono text-slate-400">·</span>
              <span>
                <span className="font-medium text-slate-900">구조적 정합성</span> — 표 형식, 열·타입,
                결측, 타깃 형태
              </span>
            </li>
            <li className="flex gap-2">
              <span className="font-mono text-slate-400">·</span>
              <span>
                <span className="font-medium text-slate-900">의미적 정합성</span> — 컬럼·라벨·설명,
                동명이의·이명동의
              </span>
            </li>
            <li className="flex gap-2">
              <span className="font-mono text-slate-400">·</span>
              <span>
                <span className="font-medium text-slate-900">과업 적합성</span> — 현재 태스크 보완·
                증강에 실질적 도움 여부
              </span>
            </li>
          </ul>
          <div className="mt-4 grid gap-2 border-t border-slate-200 pt-4 sm:grid-cols-3">
            {[
              { step: '1', label: '구조적 정합성', hint: '스키마·열 역할·dtype' },
              { step: '2', label: '의미적 정합성', hint: '매핑·라벨·충돌 (목업 서술)' },
              { step: '3', label: '과업 적합성', hint: '보완 목적과의 연결' },
            ].map((s) => (
              <div key={s.step} className="rounded-lg border border-slate-100 bg-white px-3 py-2">
                <p className="text-xs font-bold text-indigo-700">{s.step}</p>
                <p className="mt-0.5 text-sm font-medium text-slate-900">{s.label}</p>
                <p className="mt-1 text-[11px] leading-snug text-slate-600">{s.hint}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-slate-100 bg-slate-50/80 p-4">
          <h3 className="text-sm font-semibold text-slate-900">외부 지식 (3가지)</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-700">
            <li className="flex gap-2">
              <span className="font-mono text-slate-400">·</span>
              <span>
                <span className="font-medium text-slate-900">도메인 관련성</span> — 선택 도메인·원본
                맥락과 주제 정렬
              </span>
            </li>
            <li className="flex gap-2">
              <span className="font-mono text-slate-400">·</span>
              <span>
                <span className="font-medium text-slate-900">개념 설명력</span> — 측정·라벨 개념을
                이해 가능하게 풀어주는지
              </span>
            </li>
            <li className="flex gap-2">
              <span className="font-mono text-slate-400">·</span>
              <span>
                <span className="font-medium text-slate-900">데이터 유사성</span> — 기존 데이터셋과의 유사성
              </span>
            </li>
          </ul>
          <div className="mt-4 grid gap-2 border-t border-slate-200 pt-4 sm:grid-cols-3">
            {[
              { step: '1', label: '도메인 관련성', hint: '문서·도메인·태스크 정렬' },
              { step: '2', label: '개념 설명력', hint: '용어·정의 명확성' },
              { step: '3', label: '데이터 유사성', hint: '기존 데이터셋과의 유사성' },
            ].map((s) => (
              <div key={s.step} className="rounded-lg border border-slate-100 bg-white px-3 py-2">
                <p className="text-xs font-bold text-indigo-700">{s.step}</p>
                <p className="mt-0.5 text-sm font-medium text-slate-900">{s.label}</p>
                <p className="mt-1 text-[11px] leading-snug text-slate-600">{s.hint}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
