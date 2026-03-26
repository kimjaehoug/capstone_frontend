import type {
  ExternalDatasetItem,
  ExternalKnowledgeItem,
  StreamEvent,
} from '../types/externalDiscovery'
import {
  MOCK_DEFAULT_DATASET_SUMMARY,
} from './domainRecommendationMock'

export const MOCK_FALLBACK_DOMAIN_LABELS = [
  MOCK_DEFAULT_DATASET_SUMMARY.description.slice(0, 80) + '…',
  '의료(임상) · 이상반응 분류 시나리오',
]

const K1: ExternalKnowledgeItem = {
  id: 'kn-ich-e2a',
  title: 'ICH E2A: Clinical Safety Data Management (개발 중 안전성 보고)',
  source: 'ICH / 규제 가이드라인 요약',
  summary:
    '임상시험 중 유해사건 수집·코딩·보고 흐름을 정의합니다. 이상반응 플래그와 방문 단위 구조를 둔 테이블과 용어 체계가 맞닿는 부분이 많습니다.',
  kind: 'guideline',
  matchedKeywords: ['임상', '이상반응', '유해사건'],
}

const K2: ExternalKnowledgeItem = {
  id: 'kn-fda-ae',
  title: 'FDA Adverse Event Reporting System (FAERS) 개요',
  source: '공개 지식베이스',
  summary:
    '자발적 이상사례 보고의 편향·중복 이슈와 MedDRA 코딩을 다룹니다. 희소 라벨·불균형 분류 모델의 평가 관점 참고용입니다.',
  kind: 'wiki',
  matchedKeywords: ['MedDRA', '희소 라벨', '불균형'],
}

const K3: ExternalKnowledgeItem = {
  id: 'kn-lab-ref',
  title: '임상화학 검사 참고구간(Reference Interval) 해석 가이드',
  source: '진단검사 학회 자료 요약',
  summary:
    'ALT·크레아티닌 등 연속형 실험실 지표의 이상치·단위 변환·로그 변환을 논의합니다. 회귀·분류 전처리 근거로 활용할 수 있습니다.',
  kind: 'standard',
  matchedKeywords: ['실험실', 'ALT', '크레아티닌'],
}

const K4: ExternalKnowledgeItem = {
  id: 'kn-multi-site',
  title: '다기관 임상시험에서의 사이트 편향과 보정 전략',
  source: '논문 서베이 요약',
  summary:
    'site_code 같은 계층 변수와 라벨 분포 차이를 다룹니다. 메타데이터 열이 있을 때 일반화 평가 설계에 참고합니다.',
  kind: 'paper',
  matchedKeywords: ['다기관', '사이트', '편향'],
}

const K5: ExternalKnowledgeItem = {
  id: 'kn-missing-long',
  title: '반복 측정 데이터의 결측과 LOCF·보간의 한계',
  source: '통계 가이드',
  summary:
    '방문 시계열에서 결측 대치가 라벨 누수를 일으킬 수 있는 지점을 정리합니다. 결측 처리 옵션(평균·중앙값·보간)과 연계해 검토할 수 있습니다.',
  kind: 'guideline',
  matchedKeywords: ['결측', '방문', '시계열'],
}

const K6: ExternalKnowledgeItem = {
  id: 'kn-imbalance-cls',
  title: '불균형 분류에서의 기준선 모델과 임계값 조정',
  source: 'ML 베스트프랙티스 노트',
  summary:
    '소수 클래스 F1·PR-AUC 중심 평가, class weight, threshold tuning을 요약합니다. 현재 태스크 유형과 직접 연결됩니다.',
  kind: 'paper',
  matchedKeywords: ['불균형', '분류', 'F1'],
}

const D1: ExternalDatasetItem = {
  id: 'ds-mimic-demo',
  name: 'MIMIC-III Demo (구조 참고)',
  provider: 'PhysioNet / 목업 인용',
  description:
    'ICU 바이탈·진단코드·실험실값이 결합된 스키마를 단순화한 데모 서브셋으로, 컬럼 역할 매핑을 떠올리게 합니다.',
  rowsHint: '~100행 데모',
  modality: '테이블(환자·입원 단위)',
  licenseHint: '실사용 시 PhysioNet credential 필요',
  matchedKeywords: ['바이탈', '실험실', 'ICD'],
}

const D2: ExternalDatasetItem = {
  id: 'ds-synthea-sample',
  name: 'Synthea 기반 합성 임상 코호트 (샘플)',
  provider: '합성 데이터 생성기 출력 예시',
  description:
    '합성 환자 궤적에서 방문·처방·검사가 연결됩니다. 외부 데이터와 스키마 정합을 연습하기 위한 참고용입니다.',
  rowsHint: '약 5k~50k 행 규모(예시)',
  modality: '세로형 방문 로그',
  licenseHint: 'Apache 2.0 계열(도구별 상이)',
  matchedKeywords: ['합성', '코호트', '방문'],
}

const D3: ExternalDatasetItem = {
  id: 'ds-ae-benchmark',
  name: '약물-이상반응 페어 벤치마크(공개 요약)',
  provider: '문헌 정리 세트',
  description:
    '약물 ID와 이상반응 용어의 페어를 다룬 벤치마크를 요약한 메타데이터입니다. 이진 안전 라벨 모델의 용어 정렬에 활용합니다.',
  rowsHint: '페어 수만 단위(메타)',
  modality: '관계 테이블',
  licenseHint: '출처별 상이 · 재배포 전 확인',
  matchedKeywords: ['이상반응', '약물', '페어'],
}

const D4: ExternalDatasetItem = {
  id: 'ds-lab-reference',
  name: '검사항목별 참고구간 테이블 (공개 캐탈로그)',
  provider: '진단장비·LOINC 매핑 자료',
  description:
    '검사 코드 단위로 참고 상·하한과 단위를 제공합니다. 실험실 컬럼 단위 변환·클리핑 규칙을 맞출 때 참고합니다.',
  rowsHint: '수백~수천 행',
  modality: '코드북형',
  licenseHint: 'CC BY / 상업용 제한 가능',
  matchedKeywords: ['LOINC', '단위', '참고구간'],
}

const D5: ExternalDatasetItem = {
  id: 'ds-readmissions',
  name: '재입원 예측 공개 데이터셋(유사 사례)',
  provider: 'UCI / Kaggle 미러',
  description:
    '입원·퇴원 요약과 재입원 라벨을 포함합니다. 희소 이진 라벨과 다기관 변수가 없을 때도 불균형 분류 패턴 비교에 쓸 수 있습니다.',
  rowsHint: '약 10만 행 전후',
  modality: '퇴원 요약 피처 + 라벨',
  licenseHint: '비상업·인용 조건 확인',
  matchedKeywords: ['재입원', '불균형', '분류'],
}

/** 초기 스트림: 지식·데이터셋 교차로 등장 */
export const MOCK_STREAM_TIMELINE: StreamEvent[] = [
  { stream: 'knowledge', item: K1 },
  { stream: 'dataset', item: D1 },
  { stream: 'knowledge', item: K2 },
  { stream: 'dataset', item: D2 },
  { stream: 'knowledge', item: K3 },
  { stream: 'dataset', item: D3 },
  { stream: 'knowledge', item: K4 },
  { stream: 'dataset', item: D4 },
  { stream: 'knowledge', item: K5 },
  { stream: 'dataset', item: D5 },
  { stream: 'knowledge', item: K6 },
]

const bonusKnowledge = (suffix: number): ExternalKnowledgeItem => ({
  id: `kn-bonus-${suffix}`,
  title: `추가 검색: 임상 메모 NLP 사전 학습 체크포인트 목록 (${suffix})`,
  source: '모델 허브 메타데이터(목업)',
  summary:
    '최근 공개된 임상 텍스트 기반 사전학습 모델 카드들을 스캔한 결과입니다. 설명문이 짧은 경우 텍스트 확장 파이프라인 참고용입니다.',
  kind: 'wiki',
  matchedKeywords: ['NLP', '사전학습', '임상텍스트'],
})

const bonusDataset = (suffix: number): ExternalDatasetItem => ({
  id: `ds-bonus-${suffix}`,
  name: `추가 검색: 공개 실험실 패널 데이터 (${suffix})`,
  provider: '데이터 마켓플레이스(목업)',
  description:
    '동일 검사 패널을 다른 인구집단에서 수집한 외부 테이블입니다. 분포 시프트 검정·도메인 적응 실험에 쓸 수 있습니다.',
  rowsHint: '가변',
  modality: '테이블',
  licenseHint: '목업 · 실제 계약 필요',
  matchedKeywords: ['분포시프트', '실험실', '외부검증'],
})

/** 타임라인 이후 주기적으로 섞어 넣을 이벤트 */
export function mockBonusEvent(sequenceIndex: number): StreamEvent {
  const n = sequenceIndex % 4
  if (n === 0 || n === 2) {
    return { stream: 'knowledge', item: bonusKnowledge(sequenceIndex) }
  }
  return { stream: 'dataset', item: bonusDataset(sequenceIndex) }
}
