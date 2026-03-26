import type { DomainDatasetSummary } from '../types/domainRecommendation'
import type {
  ExternalDatasetItem,
  ExternalKnowledgeItem,
  SimilarityOpinion,
} from '../types/externalDiscovery'

function stableHash(s: string) {
  let h = 0
  for (let i = 0; i < s.length; i++) {
    h = (Math.imul(31, h) + s.charCodeAt(i)) | 0
  }
  return Math.abs(h)
}

function normalizeForMatch(s: string) {
  return s.toLowerCase().replace(/\s+/g, ' ').trim()
}

/** 사용자 데이터 설명 + 메타데이터(열)·도메인 선택을 하나의 텍스트로 합침 */
export function buildUserContextText(
  summary: DomainDatasetSummary,
  domainLabels: string[],
): string {
  return [
    summary.description,
    `메타 컬럼: ${summary.metaColumns.join(', ')}`,
    `타깃 컬럼: ${summary.targetColumns.join(', ')}`,
    `태스크: ${summary.taskType}`,
    `선택 도메인: ${domainLabels.join(' | ')}`,
  ].join('\n')
}

function tokenize(blob: string) {
  return blob
    .split(/[\s,.;:/|[\]()'"·\-–]+/)
    .map((w) => w.trim().toLowerCase())
    .filter((w) => w.length >= 2)
}

function computeMockSimilarityScore(
  userContext: string,
  itemBlob: string,
  itemKeywords: string[],
  itemId: string,
): number {
  const u = normalizeForMatch(userContext)
  let pts = 36
  for (const kw of itemKeywords) {
    const k = kw.trim().toLowerCase()
    if (k.length >= 2 && u.includes(k)) pts += 12
  }
  const seen = new Set<string>()
  for (const t of tokenize(itemBlob)) {
    if (seen.has(t)) continue
    seen.add(t)
    if (u.includes(t)) pts += 2.5
  }
  pts += (stableHash(itemId + u.slice(0, 160)) % 20) + (stableHash(itemBlob.slice(0, 80)) % 12)
  return Math.min(97, Math.max(28, Math.round(pts)))
}

const OPINIONS_KNOWLEDGE = {
  high: [
    '설명문·메타에 있는 용어와 문서 요지가 잘 맞물립니다. 배경·규제 맥락을 잡기에 우선 볼 만한 후보입니다.',
    '키워드 겹침이 두드러져, 업로드 데이터를 해석할 때 참고 가치가 높아 보입니다.',
    '사용자 설명과 제목·요약의 방향이 비슷합니다. 세부 절만 골라 인용하는 전략이 좋겠습니다.',
  ],
  mid: [
    '직접적인 단어 일치는 한정적이지만, 같은 대분야 안에서 개념을 넓히는 데는 도움이 될 수 있습니다.',
    '메타 컬럼과는 거리가 있으나, 태스크 유형 관점에서 읽을 거리가 있습니다.',
    '부분적으로만 겹칩니다. 핵심 문단만 스캔해 쓰는 정도를 권합니다.',
  ],
  low: [
    '현재 설명·메타와 텍스트 유사도는 낮은 편입니다. 아이디어 확장·서베 단계에서만 참고하세요.',
    '검색 우연 일치에 가깝습니다. 파이프라인 입력으로 쓰기 전에 범위를 좁혀 검토하는 편이 안전합니다.',
  ],
} as const

const OPINIONS_DATASET = {
  high: [
    '설명문에 나온 피처·라벨 성격과 이 데이터셋의 모달리티·용도가 가깝습니다. 외부 검증 후보로 우선 고려해 볼 만합니다.',
    '메타·타깃 열 이름과 연관 키워드가 잘 겹칩니다. 스키마 매핑을 설계하기 좋은 후보로 보입니다.',
  ],
  mid: [
    '일부 키워드만 맞고 스키마는 다를 수 있습니다. 컬럼 매핑 비용을 감안해 선택하세요.',
    '같은 도메인군이라 참고는 되나, 단위·코딩 체계를 맞추는 작업이 필요해 보입니다.',
  ],
  low: [
    '업로드 맥락과 거리가 있어 추천도는 낮게 나왔습니다. 벤치마크 아이디어용으로만 보는 편이 좋겠습니다.',
    '유사도 신호가 약합니다. 실제 병합 전에는 샘플링·EDA로 재확인이 필요합니다.',
  ],
} as const

function pickOpinionText(
  stream: 'knowledge' | 'dataset',
  score: number,
  salt: number,
): string {
  const tier = score >= 72 ? 'high' : score >= 52 ? 'mid' : 'low'
  const pool = stream === 'knowledge' ? OPINIONS_KNOWLEDGE[tier] : OPINIONS_DATASET[tier]
  return pool[salt % pool.length]
}

export function getMockSimilarityOpinionForKnowledge(
  item: ExternalKnowledgeItem,
  userContextText: string,
): SimilarityOpinion {
  const itemBlob = [item.title, item.summary, item.source, ...item.matchedKeywords].join(' ')
  const score = computeMockSimilarityScore(
    userContextText,
    itemBlob,
    item.matchedKeywords,
    item.id,
  )
  const salt = stableHash(`${item.id}|${userContextText.slice(0, 100)}`)
  const opinion = pickOpinionText('knowledge', score, salt)
  return { recommendationScore: score, opinion }
}

export function getMockSimilarityOpinionForDataset(
  item: ExternalDatasetItem,
  userContextText: string,
): SimilarityOpinion {
  const itemBlob = [item.name, item.description, item.modality, ...item.matchedKeywords].join(' ')
  const score = computeMockSimilarityScore(
    userContextText,
    itemBlob,
    item.matchedKeywords,
    item.id,
  )
  const salt = stableHash(`${item.id}|${userContextText.slice(0, 100)}`)
  const opinion = pickOpinionText('dataset', score, salt)
  return { recommendationScore: score, opinion }
}

export function recommendationScoreBadgeClass(score: number) {
  if (score >= 72) return 'border-emerald-200 bg-emerald-50 text-emerald-900'
  if (score >= 52) return 'border-amber-200 bg-amber-50 text-amber-900'
  return 'border-slate-200 bg-slate-100 text-slate-700'
}
