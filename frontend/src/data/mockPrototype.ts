import type { DatasetPrepareLocationState } from '../types/prepare'

const DEMO_TAG = '[프로토타입 목업]'

export const MOCK_PROTOTYPE_DESCRIPTION =
  `${DEMO_TAG} 이탈(희소) 라벨과 소득 결측이 포함된 샘플입니다. 실제 데이터 없이 UI만 확인할 때 사용합니다.`

/** 소규모 불균형·결측이 보이도록 만든 샘플 */
export function buildDemoDataset() {
  const columns = ['customer_id', 'age', 'income', 'region', 'churn', 'tenure_months']

  const rows: Record<string, unknown>[] = []
  const n = 280
  for (let i = 0; i < n; i++) {
    const churn = i % 28 === 0 ? 'yes' : 'no' // 소수 클래스 ~3.6%
    const incomeMissing = i % 12 === 0
    rows.push({
      customer_id: `C${String(i).padStart(5, '0')}`,
      age: 22 + (i % 45),
      income: incomeMissing ? '' : String(35 + (i % 80)),
      region: ['서울', '부산', '대구', '기타'][i % 4]!,
      churn,
      tenure_months: String(1 + (i % 36)),
    })
  }

  const header = columns.join(',')
  const body = rows
    .map((r) => columns.map((c) => String(r[c] ?? '').replaceAll(',', ' ')).join(','))
    .join('\n')
  const csvText = `${header}\n${body}`

  return {
    columns,
    rows,
    csvText,
    fileName: 'prototype_churn_demo.csv',
  }
}

export function getDemoCsvFile(): File {
  const { csvText, fileName } = buildDemoDataset()
  return new File([csvText], fileName, { type: 'text/csv;charset=utf-8' })
}

export function getMockPrepareState(): DatasetPrepareLocationState {
  const { columns, rows, fileName } = buildDemoDataset()
  return {
    fileName,
    rowCount: rows.length,
    colCount: columns.length,
    columns,
    rows,
    targetColumns: ['churn'],
    taskType: 'classification',
    description: MOCK_PROTOTYPE_DESCRIPTION,
  }
}

export function isMockPrototypeDescription(text: string) {
  return text.trimStart().startsWith(DEMO_TAG)
}
