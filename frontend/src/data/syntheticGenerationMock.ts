import type { DomainDatasetSummary } from '../types/domainRecommendation'
import type { SyntheticDatasetSummary } from '../types/syntheticGeneration'

function hashSeed(parts: string[]) {
  let h = 0
  const s = parts.join('|')
  for (let i = 0; i < s.length; i++) {
    h = (Math.imul(31, h) + s.charCodeAt(i)) | 0
  }
  return Math.abs(h)
}

export function buildMockSyntheticDatasetSummary(
  original: DomainDatasetSummary,
  opts: {
    includedDatasetCount: number
    includedKnowledgeCount: number
  },
): SyntheticDatasetSummary {
  const seed = hashSeed([
    original.fileName,
    String(original.rowCount),
    String(opts.includedDatasetCount),
    String(opts.includedKnowledgeCount),
  ])

  const scale = 1.2 + (seed % 17) / 100
  const rowCount = Math.round(original.rowCount * scale)
  const colCount = original.colCount

  const marginalSimilarity = 72 + (seed % 22)
  const labelDistributionSimilarity = 68 + (seed % 25)
  const correlationStructureSimilarity = 61 + (seed % 28)

  const taskKr =
    original.taskType === 'regression'
      ? '회귀'
      : original.taskType === 'anomaly'
        ? '이상탐지'
        : '분류'

  return {
    fileName: `synthetic_${original.fileName.replace(/\.[^.]+$/, '') || 'dataset'}_gen.csv`,
    rowCount,
    colCount,
    generatedAtLabel: new Date().toLocaleString('ko-KR', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }),
    sampleSimilarity: {
      marginalSimilarity,
      labelDistributionSimilarity,
      correlationStructureSimilarity,
      narrativeBullets: [
        `수치형 피처의 **히스토그램·분위수**가 원본과 비교했을 때 전반적으로 ${marginalSimilarity >= 82 ? '가깝게' : marginalSimilarity >= 75 ? '대체로' : '부분적으로'} 겹치는 구간이 관찰됩니다. (목업 지표)`,
        `타깃 열 「${original.targetColumns.join(', ')}」 기준 **클래스(또는 구간) 비율**은 원본 대비 ${labelDistributionSimilarity >= 80 ? '크게 어긋나지 않습니다' : '일부 셀에서 편차가 있습니다'}. ${taskKr} 과업에 쓰기 전 소수 클래스만 별도 검증하는 것이 좋습니다.`,
        `피처 간 **선형 상관 패턴**은 완전 복제보다는 ${correlationStructureSimilarity >= 75 ? '주요 쌍의 부호·강도가 유지되는 수준' : '약화되거나 일부 쌍에서 달라진 것으로 요약'}으로 읽힙니다.`,
        `외부 데이터셋 ${opts.includedDatasetCount}건·지식 ${opts.includedKnowledgeCount}건을 반영한 설정(목업)을 가정한 서술입니다.`,
      ],
      limitationNote:
        '실제 서비스에서는 MMD·KS 통계, PR-AUC·캘리브레이션, 멤버십 추론 검사 등으로 표본 유사성을 재검증해야 합니다. 본 화면은 프로토타입용 자연어·점수 목업입니다.',
    },
  }
}
