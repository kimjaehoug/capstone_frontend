import { recommendationScoreBadgeClass } from '../../utils/mockSimilarityRecommendation'

type RecommendationScoreBlockProps = {
  score: number
}

export function RecommendationScoreBlock({ score }: RecommendationScoreBlockProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-100 bg-slate-50/90 px-3 py-2">
      <div className="flex items-baseline gap-1">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
          추천도
        </span>
        <span className="tabular-nums text-lg font-bold text-slate-900">{score}</span>
        <span className="text-xs text-slate-500">/ 100</span>
      </div>
      <span
        className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${recommendationScoreBadgeClass(score)}`}
      >
        {score >= 72 ? '유사도 상' : score >= 52 ? '유사도 중' : '유사도 하'}
      </span>
      <div className="min-w-[100px] max-w-[180px] flex-1">
        <div className="h-2 overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-indigo-600 transition-[width] duration-300"
            style={{ width: `${score}%` }}
          />
        </div>
      </div>
      <p className="w-full text-[11px] leading-snug text-slate-500">
        업로드 설명문·메타 컬럼·선택 도메인 텍스트와 후보 본문의 목업 유사도입니다.
      </p>
    </div>
  )
}
