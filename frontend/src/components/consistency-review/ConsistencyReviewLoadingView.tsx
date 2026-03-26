type ConsistencyReviewLoadingViewProps = {
  title: string
  subtitle: string
  footnote?: string
}

export function ConsistencyReviewLoadingView({
  title,
  subtitle,
  footnote = '목업 지연 · 실제 API 없음',
}: ConsistencyReviewLoadingViewProps) {
  return (
    <div className="flex min-h-[calc(100dvh-4rem)] items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <div
          className="mx-auto size-11 animate-spin rounded-full border-2 border-slate-200 border-t-slate-800"
          aria-hidden
        />
        <p className="mt-8 text-base font-semibold text-slate-900">{title}</p>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">{subtitle}</p>
        <p className="mt-4 font-mono text-[11px] text-slate-400">{footnote}</p>
      </div>
    </div>
  )
}
