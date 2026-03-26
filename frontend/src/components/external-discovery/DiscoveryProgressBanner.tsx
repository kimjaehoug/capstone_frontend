type DiscoveryProgressBannerProps = {
  knowledgeCount: number
  datasetCount: number
}

export function DiscoveryProgressBanner({
  knowledgeCount,
  datasetCount,
}: DiscoveryProgressBannerProps) {
  return (
    <div
      className="flex flex-col gap-3 rounded-xl border border-indigo-200/80 bg-indigo-50/90 px-4 py-4 shadow-sm sm:flex-row sm:items-center sm:gap-4 md:px-5"
      role="status"
      aria-live="polite"
    >
      <div className="flex shrink-0 items-center gap-3">
        <div
          className="size-10 shrink-0 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-700"
          aria-hidden
        />
        <div>
          <p className="text-sm font-semibold text-indigo-950">외부 지식·데이터셋을 찾는 중입니다</p>
          <p className="mt-0.5 text-xs text-indigo-900/80">
            모듈이 백그라운드에서 후보를 계속 확장합니다. 아래 목록이 실시간으로 늘어날 수 있습니다.
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 sm:ml-auto">
        <span className="rounded-md border border-indigo-200 bg-white/90 px-2.5 py-1 text-xs font-medium text-indigo-950">
          지식 {knowledgeCount}건
        </span>
        <span className="rounded-md border border-indigo-200 bg-white/90 px-2.5 py-1 text-xs font-medium text-indigo-950">
          데이터셋 {datasetCount}건
        </span>
        <span className="rounded-md border border-dashed border-indigo-300 bg-white/60 px-2.5 py-1 text-[11px] font-medium text-indigo-800/90">
          목업 스트림
        </span>
      </div>
    </div>
  )
}
