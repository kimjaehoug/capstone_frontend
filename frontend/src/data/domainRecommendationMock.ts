import type {
  DomainDatasetSummary,
  DomainEvidenceSummary,
  RecommendedDomain,
} from '../types/domainRecommendation'

/** 라우터 state 없이 진입할 때 쓰는 기본 요약 (프로토타입) */
export const MOCK_DEFAULT_DATASET_SUMMARY: DomainDatasetSummary = {
  fileName: 'clinical_trials_subset_2024.csv',
  rowCount: 12_480,
  colCount: 28,
  taskType: 'classification',
  metaColumns: ['patient_id', 'site_code', 'visit_date'],
  featureColumnCount: 22,
  targetColumns: ['adverse_event_flag'],
  description:
    '다기관 임상 시험에서 수집된 바이탈·실험실 지표와 이상반응 라벨. 소수 클래스가 적어 보완이 필요합니다.',
}

export const MOCK_RECOMMENDED_DOMAINS: RecommendedDomain[] = [
  {
    id: 'dom-medical',
    name:
      '의료(임상) 데이터 — 다기관 시험 참여자의 바이탈·검사값으로 약물 유해사건(이상반응) 발생 여부를 분류·조기 경보하기 위한 환자·방문 단위 관찰 데이터',
    shortDescription:
      '행은 보통 「한 환자의 한 방문(또는 시점)」에 대응하고, 혈압·심박·간기능 등 연속형 지표와 함께 이진/범주형 안전 라벨을 붙여 약물 감시·위험도 평가·소수 사건 예측 모델을 학습하는 데 쓰입니다. 기관·일정 메타가 있으면 계층적 편향·센터 효과를 점검하는 흐름과도 맞습니다.',
    recommendationReason:
      '설명문에 임상 시험·이상반응이 언급되고, 타깃이 이진 라벨 형태로 분류 태스크와 잘 맞습니다.',
    keywords: ['임상', '이상반응', '바이탈', '환자'],
    relevance: 'high',
  },
  {
    id: 'dom-bio',
    name:
      '생명과학(실험실) 데이터 — 혈액·소변 등 검체에서 측정한 바이오마커·대사 지표로 질병 상태·치료 반응을 구분하거나 궤적을 추적하기 위한 표본·개체 단위 측정 데이터',
    shortDescription:
      '동일 환자·동물·배양계에 대해 시점별로 반복 측정한 수치 열이 많고, 배치·시약·기기 교정 같은 실험실 운영 요인이 섞이기 쉬운 도메인입니다. 전처리·정규화·이상치 처리 후 분류·회귀·생존 분석 등에 활용하는 데이터 성격으로 볼 수 있습니다.',
    recommendationReason:
      '실험실 지표 컬럼이 다수일 때 흔히 쓰이는 도메인으로, 메타데이터(방문일·기관)와도 연관됩니다.',
    keywords: ['바이오마커', '실험실', '검체'],
    relevance: 'high',
  },
  {
    id: 'dom-env',
    name:
      '환경 모니터링 데이터 — 대기·수질·소음 등 센서망에서 일정 간격으로 수집한 시계열 측정값으로 기준 초과·이상 패턴을 탐지하고 구역·시간대별 오염 수준을 보고하기 위한 관측 데이터',
    shortDescription:
      '행은 관측소×시간(또는 구간) 단위가 일반적이며, 계절·교통·기상과 결합해 임계값 경보, 결측·지연 보정, 공간 보간 등을 거친 뒤 규제 준수 모니터링이나 이상 구간 검출에 쓰입니다. 연속형 피처가 많은 현재 테이블과 전처리 패턴이 유사할 수 있습니다.',
    recommendationReason:
      '연속형 측정값이 많을 경우 환경 모니터링 파이프라인과 유사한 전처리·이상탐지 패턴을 참고할 수 있습니다.',
    keywords: ['시계열', '센서', '임계값'],
    relevance: 'medium',
  },
  {
    id: 'dom-industrial',
    name:
      '산업·설비 센서 데이터 — 생산 라인·회전체·로봇 등에서 온도·진동·전류 등 공정 신호를 샘플링해 설비 고장·품질 이탈·가동 중단을 예측·진단하기 위한 라인·축·시점 단위 시계열 데이터',
    shortDescription:
      '라인 ID·설비 ID·공정 단계 같은 계층 메타와 함께 고빈도 시계열이 붙는 경우가 많고, 정상 구간 학습 후 이상 점수화, 잔여 수명 추정, 드물지만 비용이 큰 불량(희소 라벨) 탐지에 쓰입니다. 다기관/사이트 코드가 있다면 공장·거점 간 분포 차이를 다루는 방식이 이 도메인과 닮을 수 있습니다.',
    recommendationReason:
      '다기관·사이트 코드 등 운영 메타가 있을 때 산업 데이터의 계층 구조와 유사합니다.',
    keywords: ['공정', '설비', '품질'],
    relevance: 'medium',
  },
  {
    id: 'dom-finance',
    name:
      '금융 이상탐지 데이터 — 계좌·카드·송금 등 거래 이벤트 스트림에서 소수의 사기·세탁·어뷰징 사건을 식별하기 위해 각 거래(또는 세션)에 정상/이상 라벨 또는 리스크 점수를 붙인 희소 라벨 분류·랭킹용 데이터',
    shortDescription:
      '대다수 거래는 정상이고 이상 라벨은 극히 적은 불균형이 전형적이며, 금액·시간·상대방·채널 피처와 규칙·그래프 특성을 결합해 모델링합니다. 현재 데이터의 소수 클래스·이벤트성 타깃이 있다면 문헌·공개 데이터셋·평가 지표(정밀도·재현율·PR-AUC)를 이 도메인 관점에서 참고할 수 있습니다.',
    recommendationReason:
      '희소한 이상 라벨과 불균형이 강한 경우 금융 이상탐지 문헌·외부 데이터셋과 비교 검토에 유리합니다.',
    keywords: ['이상탐지', '희소 라벨', '불균형'],
    relevance: 'low',
  },
]

export const MOCK_EVIDENCE_SUMMARY: DomainEvidenceSummary = {
  extractedKeywords: [
    '임상 시험',
    '이상반응',
    '다기관',
    '바이탈',
    '실험실 지표',
    '소수 클래스',
  ],
  influentialFeatureColumns: [
    'heart_rate_bpm',
    'creatinine_mg_dl',
    'alt_u_l',
    'systolic_bp',
  ],
  influentialTargetColumns: ['adverse_event_flag'],
  descriptionSignals: [
    '텍스트에 「임상」「이상반응」이 반복 등장',
    '「소수 클래스」「보완」 표현 → 불균형 분류 시나리오와 일치',
    '방문·기관 메타 언급 → 계층적 데이터 구조 가능성',
  ],
}

/** 다시 추천 시 순서만 바꾼 복사본 (목업) */
export function shuffleRecommendedDomains(seed: number): RecommendedDomain[] {
  const list = [...MOCK_RECOMMENDED_DOMAINS]
  let s = seed % 2147483647
  const rand = () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return list
}
