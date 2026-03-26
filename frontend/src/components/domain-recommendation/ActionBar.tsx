type ActionBarProps = {
  canApply: boolean
  onBack: () => void
  onApply: () => void
  onRefreshRecommendations: () => void
}

export function ActionBar({
  canApply,
  onBack,
  onApply,
  onRefreshRecommendations,
}: ActionBarProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 md:p-5">
      <div className="flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={onBack}
          className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-800 transition hover:bg-slate-50"
        >
          이전
        </button>
        <button
          type="button"
          onClick={onRefreshRecommendations}
          className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-800 transition hover:bg-slate-50"
        >
          다시 추천
        </button>
        <button
          type="button"
          disabled={!canApply}
          onClick={onApply}
          className="rounded-lg bg-slate-900 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
        >
          선택 적용
        </button>
      </div>
      {!canApply && (
        <p className="mt-3 text-center text-xs text-slate-500 sm:text-right">
          추천 도메인을 선택하거나 직접 도메인을 추가하면 적용할 수 있습니다.
        </p>
      )}
    </div>
  )
}
