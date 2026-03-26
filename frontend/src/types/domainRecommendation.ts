import type { TaskType } from './dataInput'
import type { DatasetPrepareLocationState } from './prepare'

/** 도메인 추천 화면에 표시하는 데이터셋 요약 */
export type DomainDatasetSummary = {
  fileName: string
  rowCount: number
  colCount: number
  taskType: TaskType
  metaColumns: string[]
  featureColumnCount: number
  targetColumns: string[]
  description: string
}

export type DomainRelevance = 'high' | 'medium' | 'low'

export type RecommendedDomain = {
  id: string
  /** 카드 제목: 「○○ 도메인 + 어떤 목적·행위를 위한 데이터인지」까지 담은 한 줄 요약 */
  name: string
  /** 본문: 데이터가 실제로 어떤 분석·업무에 쓰이는지 구체화 */
  shortDescription: string
  recommendationReason: string
  keywords: string[]
  relevance: DomainRelevance
}

export type DomainEvidenceSummary = {
  extractedKeywords: string[]
  influentialFeatureColumns: string[]
  influentialTargetColumns: string[]
  descriptionSignals: string[]
}

/** `/domain-recommendation` 라우트 state (prepare 이후 전달) */
export type DomainRecommendationLocationState = {
  datasetSummary: DomainDatasetSummary
  /** 단계 탭으로 `/prepare` 복귀 시 사용 */
  prepareState?: DatasetPrepareLocationState
}
