import { useCallback, useState } from 'react'

type ManualDomainInputProps = {
  manualDomains: string[]
  recommendedDomainNames: string[]
  onAdd: (name: string) => void
  onRemove: (name: string) => void
}

function normalizeName(s: string) {
  return s.trim().replace(/\s+/g, ' ')
}

export function ManualDomainInput({
  manualDomains,
  recommendedDomainNames,
  onAdd,
  onRemove,
}: ManualDomainInputProps) {
  const [input, setInput] = useState('')
  const [hint, setHint] = useState<string | null>(null)

  const recommendedLower = recommendedDomainNames.map((n) => n.toLowerCase())
  const manualLower = manualDomains.map((n) => n.toLowerCase())

  const tryAdd = useCallback(() => {
    const name = normalizeName(input)
    setHint(null)
    if (!name) {
      setHint('도메인 이름을 입력해 주세요.')
      return
    }
    const lower = name.toLowerCase()
    if (manualLower.includes(lower)) {
      setHint('이미 추가된 도메인입니다.')
      return
    }
    if (recommendedLower.includes(lower)) {
      setHint('추천 목록과 동일한 이름은 추가할 수 없습니다. 위 카드에서 선택해 주세요.')
      return
    }
    onAdd(name)
    setInput('')
  }, [input, manualLower, recommendedLower, onAdd])

  return (
    <section
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-6"
      aria-labelledby="manual-domain-heading"
    >
      <h2
        id="manual-domain-heading"
        className="text-sm font-semibold uppercase tracking-wide text-slate-500"
      >
        직접 도메인 추가
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        추천에 없는 도메인을 입력해 추가하면 선택 목록에 함께 반영됩니다.
      </p>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-stretch">
        <input
          type="text"
          value={input}
          onChange={(e) => {
            setInput(e.target.value)
            setHint(null)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              tryAdd()
            }
          }}
          placeholder="예: 공급망 리스크 분석"
          className="min-h-11 flex-1 rounded-lg border border-slate-200 bg-slate-50/50 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-300"
          aria-invalid={hint != null}
        />
        <button
          type="button"
          onClick={tryAdd}
          className="shrink-0 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
        >
          추가
        </button>
      </div>
      {hint && (
        <p className="mt-2 text-xs text-amber-800" role="status">
          {hint}
        </p>
      )}
      {manualDomains.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="직접 추가한 도메인">
          {manualDomains.map((name) => (
            <li key={name}>
              <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 pl-3 pr-1 py-1 text-sm text-slate-800">
                {name}
                <button
                  type="button"
                  onClick={() => onRemove(name)}
                  className="rounded-full p-1 text-slate-500 hover:bg-slate-200 hover:text-slate-900"
                  aria-label={`${name} 제거`}
                >
                  ×
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
