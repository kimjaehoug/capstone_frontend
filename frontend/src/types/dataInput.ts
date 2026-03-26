/** ML 태스크 유형 — 파이프라인 이후 단계에서 동일 enum으로 API 계약을 맞추면 됨 */
export type TaskType = 'classification' | 'anomaly' | 'regression'

/** 브라우저에서 CSV 미리보기 파싱 결과 (서버 업로드 후 받을 메타와 필드 정렬 권장) */
export type ParsedDatasetMeta = {
  fileName: string
  rowCount: number
  colCount: number
  columns: string[]
}

/** 데이터 입력 화면에서 다루는 폼 상태 */
export type DataInputFormState = {
  file: File | null
  parsed: ParsedDatasetMeta | null
  /** 보완·예측 대상이 되는 타깃 열(복수). 메타/식별 컬럼은 선택에서 제외할 수 있음 */
  targetColumns: string[]
  taskType: TaskType
  description: string
}

export const TASK_OPTIONS: { value: TaskType; label: string; hint: string }[] = [
  {
    value: 'classification',
    label: '분류 (Classification)',
    hint: '소수 클래스 보완',
  },
  {
    value: 'anomaly',
    label: '이상탐지 (Anomaly Detection)',
    hint: '이상 샘플 보완',
  },
  {
    value: 'regression',
    label: '회귀 (Regression)',
    hint: '극단·저밀도 구간 보완',
  },
]
