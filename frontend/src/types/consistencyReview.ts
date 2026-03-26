import type { DomainDatasetSummary } from './domainRecommendation'
import type { ExternalDatasetItem, ExternalKnowledgeItem, SimilarityOpinion } from './externalDiscovery'
import type { DatasetPrepareLocationState } from './prepare'

/** 지식 탐색에서 넘어온 페이로드 */
export type ConsistencyReviewLocationState = {
  datasetSummary: DomainDatasetSummary
  domainLabels: string[]
  externalKnowledge: Array<ExternalKnowledgeItem & { similarity?: SimilarityOpinion }>
  externalDatasets: Array<ExternalDatasetItem & { similarity?: SimilarityOpinion }>
  externalDatasetsPool?: Array<ExternalDatasetItem & { similarity?: SimilarityOpinion }>
  /** 탐색 화면에서 발견된 전체 지식 풀(추가 검토용). 없으면 externalKnowledge만 사용 */
  externalKnowledgePool?: Array<ExternalKnowledgeItem & { similarity?: SimilarityOpinion }>
  prepareState?: DatasetPrepareLocationState
}

/** 접이식 한 검토 블록 공통 */
export type NarrativeCriterionBlock = {
  title: string
  findings: string[]
  closingSummary: string
  satisfied: boolean
}

/** 외부 데이터셋 — 구조적·의미적·과업 적합성 (3가지) */
export type DatasetConsistencyReview = {
  structural: NarrativeCriterionBlock & {
    verdictLabel: string
    verdictRationale: string
  }
  semantic: NarrativeCriterionBlock & {
    mappingNotes: string[]
    labelNotes: string[]
    conflictNotes: string[]
    methodNote: string
  }
  taskFit: NarrativeCriterionBlock
}

/** 외부 지식 — 도메인 관련성·개념 설명력·데이터 유사성 (3가지) */
export type KnowledgeConsistencyReview = {
  domainRelevance: NarrativeCriterionBlock
  conceptExplanatory: NarrativeCriterionBlock
  /** 기존(업로드) 데이터셋과의 유사성 */
  dataSimilarity: NarrativeCriterionBlock
}

export function isDatasetReviewAligned(review: DatasetConsistencyReview): boolean {
  return review.structural.satisfied && review.semantic.satisfied && review.taskFit.satisfied
}

export function isKnowledgeReviewAligned(review: KnowledgeConsistencyReview): boolean {
  return (
    review.domainRelevance.satisfied &&
    review.conceptExplanatory.satisfied &&
    review.dataSimilarity.satisfied
  )
}
