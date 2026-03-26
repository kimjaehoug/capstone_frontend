import type { DomainDatasetSummary } from './domainRecommendation'
import type { DatasetPrepareLocationState } from './prepare'

export type ExternalKnowledgeKind = 'guideline' | 'paper' | 'wiki' | 'standard'

export type ExternalKnowledgeItem = {
  id: string
  title: string
  source: string
  summary: string
  kind: ExternalKnowledgeKind
  matchedKeywords: string[]
}

export type ExternalDatasetItem = {
  id: string
  name: string
  provider: string
  description: string
  rowsHint: string
  modality: string
  licenseHint: string
  matchedKeywords: string[]
}

/**
 * 업로드 설명문·메타(컬럼)·도메인 선택과 후보 텍스트 간 목업 유사도로 산출.
 * 실제 서비스에서는 임베딩·BM25 등으로 대체 가능.
 */
export type SimilarityOpinion = {
  /** 0–100, 높을수록 사용자 맥락과 유사하다고 가정 */
  recommendationScore: number
  /** 정합성 진단이 아닌, 참고용 짧은 의견 */
  opinion: string
}

/** 도메인 추천 화면에서 「선택 적용」 후 전달 */
export type ExternalDiscoveryLocationState = {
  datasetSummary: DomainDatasetSummary
  selectedDomainLabels: string[]
  prepareState?: DatasetPrepareLocationState
}

export type StreamEvent =
  | { stream: 'knowledge'; item: ExternalKnowledgeItem }
  | { stream: 'dataset'; item: ExternalDatasetItem }
