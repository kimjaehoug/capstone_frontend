import type { SyntheticDatasetSummary, SyntheticGenerationLocationState } from './syntheticGeneration'

/** 합성 생성 완료 후 비교 검증 단계로 넘길 상태 */
export type TaskValidationLocationState = SyntheticGenerationLocationState & {
  synthetic: SyntheticDatasetSummary
}

/** 막대 그래프용 (베이스라인 vs 보강 동일 스케일) */
export type MetricChartSpec = {
  baseline: number
  augmented: number
  /** 막대 최대 길이 기준(예: 정확도 100, F1·AUC 1) */
  scaleMax: number
  format: 'percent' | 'decimal'
}

export type TaskMetricRow = {
  label: string
  baselineValue: string
  augmentedValue: string
  note?: string
  chart?: MetricChartSpec
}

export type LearningCurveBundle = {
  epochs: number[]
  baseline: { trainLoss: number[]; valLoss: number[] }
  augmented: { trainLoss: number[]; valLoss: number[] }
}

export type TaskComparisonResult = {
  taskLabel: string
  metrics: TaskMetricRow[]
  /** 학습 손실 곡선 (에폭별) */
  learningCurve: LearningCurveBundle
  /** 일반화·보정·견고성 등 추가 비교 */
  generalizationMetrics: TaskMetricRow[]
  summaryLines: string[]
}

/** 점검 카드에서 해당 단계로 이동할 때 사용 */
export type ProcedureFixNavigation = {
  buttonLabel: string
  to: string
  state?: unknown
}

export type ProcedureIssue = {
  pipelineStep: string
  severity: 'high' | 'medium' | 'low'
  title: string
  detail: string
  suggestion: string
  fix?: ProcedureFixNavigation
}
