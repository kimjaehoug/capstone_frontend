import type { TaskType } from './dataInput'

/** `/prepare` 라우트로 전달하는 세션 상태 (새로고침 시 유실) */
export type DatasetPrepareLocationState = {
  fileName: string
  rowCount: number
  colCount: number
  columns: string[]
  rows: Record<string, unknown>[]
  targetColumns: string[]
  taskType: TaskType
  description: string
}

export type ColumnMissingStat = {
  column: string
  missingCount: number
  totalRows: number
  missingRate: number
}

export type ClassImbalanceStat = {
  column: string
  valueCounts: { value: string; count: number; ratio: number }[]
  distinctCount: number
  minorityRatio: number
  majorityRatio: number
  imbalanceRatio: number | null
  isHighlyImbalanced: boolean
}

export type NumericTargetStat = {
  column: string
  count: number
  min: number
  max: number
  mean: number
  std: number
}

/** 결측 수치형 열에 적용할 단순 대치 전랭(UI·목업) */
export type MissingImputationMethod = 'mean' | 'median' | 'linear'

export const IMPUTATION_OPTIONS: {
  value: MissingImputationMethod
  label: string
  hint: string
}[] = [
  { value: 'mean', label: '평균값 대치', hint: '열의 산술평균으로 채움' },
  { value: 'median', label: '중앙값 대치', hint: '열의 중앙값으로 채움' },
  { value: 'linear', label: '선형 보간', hint: '행 순서 기준 인접 유효값 사이 선형 보간(목업)' },
]
