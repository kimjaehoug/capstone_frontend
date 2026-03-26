import type { ConsistencyReviewLocationState } from './consistencyReview'
import type { DomainDatasetSummary } from './domainRecommendation'
import type { DatasetPrepareLocationState } from './prepare'

/** 정합성 검토 이후 합성 생성 단계로 넘길 상태 */
export type SyntheticGenerationLocationState = {
  datasetSummary: DomainDatasetSummary
  domainLabels: string[]
  includedDatasetIds: string[]
  includedKnowledgeIds: string[]
  reviewedDatasetCount: number
  reviewedKnowledgeCount: number
  prepareState?: DatasetPrepareLocationState
  /** 상단 단계 탭으로 정합성 검토 복귀 시 사용 */
  consistencyReview?: ConsistencyReviewLocationState
}

/** 생성 완료 후 요약(목업) */
export type SyntheticSampleSimilarityReport = {
  /** 주변부(마진) 분포 유사도 0–100 */
  marginalSimilarity: number
  /** 라벨(타깃) 분포 정렬도 0–100 */
  labelDistributionSimilarity: number
  /** 상관 구조 보존 정도 0–100 */
  correlationStructureSimilarity: number
  /** 종합 해석 문장 */
  narrativeBullets: string[]
  /** 한계·주의 */
  limitationNote: string
}

export type SyntheticDatasetSummary = {
  fileName: string
  rowCount: number
  colCount: number
  generatedAtLabel: string
  sampleSimilarity: SyntheticSampleSimilarityReport
}
