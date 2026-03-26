import type { DomainDatasetSummary } from '../types/domainRecommendation'
import type { ExternalDatasetItem, ExternalKnowledgeItem } from '../types/externalDiscovery'
import type { DatasetConsistencyReview, KnowledgeConsistencyReview } from '../types/consistencyReview'

function hashSeed(parts: string[]) {
  let h = 0
  const s = parts.join('|')
  for (let i = 0; i < s.length; i++) {
    h = (Math.imul(31, h) + s.charCodeAt(i)) | 0
  }
  return Math.abs(h)
}

function pick<T>(arr: T[], seed: number, i: number): T {
  return arr[(seed + i * 17) % arr.length]
}

const taskKr: Record<DomainDatasetSummary['taskType'], string> = {
  classification: '분류',
  anomaly: '이상탐지',
  regression: '회귀',
}

/** 외부 데이터셋: 구조적·의미적·과업 적합성 */
export function buildMockDatasetConsistencyReview(
  dataset: ExternalDatasetItem,
  summary: DomainDatasetSummary,
  domainLabels: string[],
): DatasetConsistencyReview {
  const seed = hashSeed([dataset.id, summary.fileName, summary.taskType])
  const task = taskKr[summary.taskType]
  const targets = summary.targetColumns.join(', ')
  const meta = summary.metaColumns.join(', ') || '(별도 메타 컬럼 없음)'

  const structPartial = seed % 7 === 0 || seed % 7 === 2
  const structBad = seed % 11 === 0
  const verdictLabel = structBad
    ? '구조적으로 부적합'
    : structPartial
      ? '부분 유사함'
      : '구조적으로 유사함'
  const structuralSatisfied = verdictLabel === '구조적으로 유사함'

  const semanticSatisfied = seed % 4 !== 0 && seed % 3 !== 0
  const taskFitSatisfied = seed % 5 !== 2 && seed % 7 !== 3

  const structural: DatasetConsistencyReview['structural'] = {
    title: '구조적 정합성',
    findings: [
      `외부 데이터셋 「${dataset.name}」은 ${dataset.modality}로 기술된 **표형(행·열)** 자료로 취급할 수 있는지, 메타와 키워드(${dataset.matchedKeywords.slice(0, 4).join(', ')})를 기준으로 보면 ${structBad ? '스키마 층에서 원본과 거리가 있습니다' : structPartial ? '일부 열 역할만 대응 가능해 보입니다' : '원본과 같은 가정 하에 매핑을 설계할 수 있어 보입니다'}.`,
      `원본은 수치형 피처 약 **${summary.featureColumnCount}개** 규모, 메타 「${meta}」, 타깃 「${targets}」입니다. 외부와 **컬럼명·dtype**을 Pandas 관점에서 맞춰 보면, 수치/범주 혼합 비율이 ${structBad ? '크게 다릅니다' : structPartial ? '다소 어긋나 인코딩 정책이 필요합니다' : '비슷하게 읽힙니다'}.`,
      `**결측 패턴**·행 단위 정의(방문·환자 등)가 원본과 같다고 가정할 수 있는지, 규모 힌트 「${dataset.rowsHint}」만으로는 끝나지 않으나 1차로는 ${structuralSatisfied ? '동일 계열로 보는 데 무리가 없습니다' : '추가 샘플 확인이 필요합니다'}.`,
      `타깃 열 형태는 원본이 ${summary.taskType === 'regression' ? '연속형' : '이진·다범주'}에 가깝습니다. 외부 라벨·클래스 수 구조가 이에 맞는지가 구조적 정합의 핵심입니다.`,
    ],
    closingSummary: structuralSatisfied
      ? '구조적 정합성 기준을 충족한 것으로 분류합니다.'
      : '구조적 정합성 기준을 충족하지 못한 것으로 분류합니다.',
    satisfied: structuralSatisfied,
    verdictLabel,
    verdictRationale:
      verdictLabel === '구조적으로 유사함'
        ? '열 역할·타입 혼합이 원본과 맞물려 매핑·조인 설계가 가능해 보입니다.'
        : verdictLabel === '부분 유사함'
          ? '일부 열만 대응되며 나머지는 변환·제외 검토가 필요합니다.'
          : '스키마가 크게 달라 병합 전 단계에서 제외하거나 별도 벤치마크용으로 두는 편이 낫습니다.',
  }

  const semantic: DatasetConsistencyReview['semantic'] = {
    title: '의미적 정합성',
    findings: [
      `컬럼명만 같아도 의미가 다를 수 있습니다(예: temp = 체온 vs 설비 온도). 본 후보는 「${pick(dataset.matchedKeywords, seed, 0) || '키워드'}」 맥락에서 원본 설명 「${summary.description.slice(0, 72)}${summary.description.length > 72 ? '…' : ''}」과 ${semanticSatisfied ? '의미 축이 잘 맞습니다' : '해석 여지·충돌 가능성이 남습니다'}.`,
      `도메인 선택 요약 「${domainLabels[0]?.slice(0, 80) ?? '—'}…」과 외부 설명 「${dataset.description.slice(0, 100)}…」을 나란히 보면, 같은 현상·측정을 가리키는지 ${seed % 3 === 0 && !semanticSatisfied ? '불명확합니다' : '대체로 같은 방향으로 읽힙니다'}.`,
    ],
    mappingNotes: [
      `원본 타깃 「${targets}」와 의미적으로 가까운 외부 열 후보는 문서 기준으로 ${structBad ? '거의 없습니다' : structPartial ? '제한적으로 가정할 수 있습니다' : '1~2개 가정할 수 있습니다'}.`,
      '다른 이름·같은 개념(bp_sys vs systolic_bp 등)은 임베딩·용어 사전으로 묶는 전략을 검토합니다.',
    ],
    labelNotes: [
      `라벨·코드북이 다르면 이름이 같아도 클래스 의미가 어긋날 수 있습니다. 라이선스·출처 「${dataset.licenseHint}」도 집계 단위 해석에 영향을 줍니다.`,
    ],
    conflictNotes: [
      seed % 4 === 0
        ? '의미 충돌 가능성: 동일 명칭이 서로 다른 측정 시점·단위를 가리킬 수 있습니다.'
        : '치명적 충돌은 메타만으로 단정하기 어렵고, 소수 행 검토를 권장합니다.',
    ],
    methodNote:
      '(목업) 실제로는 LLM 열 설명, 임베딩 유사도, 코드북 대조로 보강합니다.',
    closingSummary: semanticSatisfied
      ? '의미적 정합성 기준을 충족한 것으로 분류합니다.'
      : '의미적 정합성 기준을 충족하지 못한 것으로 분류합니다.',
    satisfied: semanticSatisfied,
  }

  const taskFit: DatasetConsistencyReview['taskFit'] = {
    title: '과업 적합성',
    findings: [
      `현재 과업은 **${task}**이며, 원본 설명상 ${summary.taskType === 'classification' || summary.taskType === 'anomaly' ? '소수 클래스·희소 라벨' : '저밀도·극단 구간'} 보완이 동기에 포함될 수 있습니다.`,
      `외부 데이터가 그 희소 영역·소수 패턴을 실제로 풍부히 담는지 메타만으로는 한계가 있으나, 키워드·설명을 기준으로 ${pick(['직접 보완 기대는 낮습니다', '부분적 도움이 될 수 있습니다', '증강·입력 확장에 기여할 여지가 있습니다'], seed, 2)}.`,
      `생성·합성 파이프라인 입력으로 쓰려면 라이선스·개인정보·피처 정렬이 선행되어야 합니다.`,
    ],
    closingSummary: taskFitSatisfied
      ? '과업 적합성 기준을 충족한 것으로 분류합니다.'
      : '과업 적합성 기준을 충족하지 못한 것으로 분류합니다.',
    satisfied: taskFitSatisfied,
  }

  return { structural, semantic, taskFit }
}

/** 외부 지식: 도메인 관련성·개념 설명력·데이터 유사성(기존 데이터셋 대비) */
export function buildMockKnowledgeConsistencyReview(
  item: ExternalKnowledgeItem,
  summary: DomainDatasetSummary,
  domainLabels: string[],
): KnowledgeConsistencyReview {
  const seed = hashSeed([item.id, summary.fileName, domainLabels.join('|').slice(0, 80)])
  const task = taskKr[summary.taskType]
  const kindLabel =
    item.kind === 'paper'
      ? '논문·서베'
      : item.kind === 'guideline'
        ? '가이드라인'
        : item.kind === 'wiki'
          ? '위키·개요'
          : '표준·코드'

  const domOk = seed % 5 !== 0 && seed % 7 !== 3
  const conceptOk = seed % 6 !== 2
  const dataSimOk = seed % 4 !== 0
  const targets = summary.targetColumns.join(', ')
  const meta = summary.metaColumns.join(', ') || '(메타 컬럼 없음)'

  return {
    domainRelevance: {
      title: '도메인 관련성',
      findings: [
        `문서 유형은 **${kindLabel}**입니다. 사용자가 선택한 도메인 서술(예: 「${domainLabels[0]?.slice(0, 72) ?? '—'}…」)과 제목·요약 「${item.title.slice(0, 56)}…」의 주제가 ${domOk ? '같은 문제 영역으로 읽힙니다' : '겹침이 약하거나 해석 범위를 좁혀야 합니다'}.`,
        `원본 데이터 설명 「${summary.description.slice(0, 80)}${summary.description.length > 80 ? '…' : ''}」 및 **${task}** 태스크와 문서 키워드 ${item.matchedKeywords.slice(0, 5).join(', ')}의 연결이 ${domOk ? '자연스럽습니다' : '추가 검증이 필요합니다'}.`,
      ],
      closingSummary: domOk
        ? '도메인 관련성 기준을 충족한 것으로 분류합니다.'
        : '도메인 관련성 기준을 충족하지 못한 것으로 분류합니다.',
      satisfied: domOk,
    },
    conceptExplanatory: {
      title: '개념 설명력',
      findings: [
        `문서 요약 「${item.summary.slice(0, 120)}${item.summary.length > 120 ? '…' : ''}」이 원본에서 쓰는 측정·라벨 개념을 ${conceptOk ? '독자가 이해하기 쉽게 풀어줄 수 있습니다' : '부분적으로만 설명하거나 용어가 달라 혼선을 줄 수 있습니다'}.`,
        `동일 용어가 문서와 원본에서 다른 정의를 가질 수 있으므로, 인용 시 **정의 범위**를 명시하는 것이 안전합니다.`,
      ],
      closingSummary: conceptOk
        ? '개념 설명력 기준을 충족한 것으로 분류합니다.'
        : '개념 설명력 기준을 충족하지 못한 것으로 분류합니다.',
      satisfied: conceptOk,
    },
    dataSimilarity: {
      title: '데이터 유사성',
      findings: [
        `문서가 다루는 **현상·측정·코호트**가 업로드 데이터셋 「${summary.fileName}」의 설명·메타와 ${dataSimOk ? '같은 데이터 생성 맥락으로 읽힙니다' : '겹치기 어렵거나 다른 집단·시점을 가리킬 수 있습니다'}.`,
        `원본의 타깃 「${targets}」, 메타 「${meta}」와 문서 키워드·요약을 대조하면, **같은 라벨 정의·단위**를 전제로 할 수 ${dataSimOk ? '있어 보입니다' : '없어 보이며 추가 대조가 필요합니다'}.`,
        `지식 문서는 표가 아니므로 수치 분포까지 맞추긴 어렵지만, 서술된 변수·코드 체계가 기존 데이터셋과 ${dataSimOk ? '정렬되는 방향입니다' : '어긋날 소지가 있습니다'}.`,
      ],
      closingSummary: dataSimOk
        ? '데이터 유사성(기존 데이터셋 대비) 기준을 충족한 것으로 분류합니다.'
        : '데이터 유사성(기존 데이터셋 대비) 기준을 충족하지 못한 것으로 분류합니다.',
      satisfied: dataSimOk,
    },
  }
}
