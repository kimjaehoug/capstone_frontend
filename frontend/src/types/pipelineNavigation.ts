import type { ConsistencyReviewLocationState } from './consistencyReview'
import type { DomainDatasetSummary } from './domainRecommendation'
import type { DatasetPrepareLocationState } from './prepare'
import type { SyntheticGenerationLocationState } from './syntheticGeneration'

/**
 * 상단 파이프라인 단계 pill(이전 단계) 클릭 시 `navigate`에 쓰는 맥락.
 * 없으면 단계 탭은 표시만 하고 클릭으로 이동하지 않습니다.
 */
export type PipelineStepBackContext = {
  datasetSummary: DomainDatasetSummary
  domainLabels: string[]
  prepareState?: DatasetPrepareLocationState
  consistencyReview?: ConsistencyReviewLocationState
  /** `/synthetic-generation`으로 갈 때 전달(합성 결과 `synthetic` 필드 없음) */
  syntheticGeneration?: SyntheticGenerationLocationState
}
