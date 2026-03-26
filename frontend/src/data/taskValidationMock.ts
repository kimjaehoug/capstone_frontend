import { MOCK_FALLBACK_DOMAIN_LABELS } from './externalDiscoveryMock'
import type { ConsistencyReviewLocationState } from '../types/consistencyReview'
import type {
  DomainDatasetSummary,
  DomainRecommendationLocationState,
} from '../types/domainRecommendation'
import type { ExternalDiscoveryLocationState } from '../types/externalDiscovery'
import type { DatasetPrepareLocationState } from '../types/prepare'
import type { SyntheticDatasetSummary, SyntheticGenerationLocationState } from '../types/syntheticGeneration'
import type { LearningCurveBundle, ProcedureIssue, TaskComparisonResult } from '../types/taskValidation'

function hashSeed(parts: string[]) {
  let h = 0
  const s = parts.join('|')
  for (let i = 0; i < s.length; i++) {
    h = (Math.imul(31, h) + s.charCodeAt(i)) | 0
  }
  return Math.abs(h)
}

type ProcedureIssueRunContext = {
  datasetSummary: DomainDatasetSummary
  synthetic: SyntheticDatasetSummary
  includedDatasetIds: string[]
  includedKnowledgeIds: string[]
  reviewedDatasetCount: number
  reviewedKnowledgeCount: number
  domainLabels: string[]
  prepareState?: DatasetPrepareLocationState
  consistencyReview?: ConsistencyReviewLocationState
}

function effectiveDomainLabels(ctx: ProcedureIssueRunContext): string[] {
  return ctx.domainLabels.length > 0 ? ctx.domainLabels : [...MOCK_FALLBACK_DOMAIN_LABELS]
}

function discoveryNavState(ctx: ProcedureIssueRunContext): ExternalDiscoveryLocationState {
  return {
    datasetSummary: ctx.datasetSummary,
    selectedDomainLabels: effectiveDomainLabels(ctx),
    prepareState: ctx.prepareState,
  }
}

function domainRecommendationState(ctx: ProcedureIssueRunContext): DomainRecommendationLocationState {
  return { datasetSummary: ctx.datasetSummary, prepareState: ctx.prepareState }
}

function syntheticRetryState(ctx: ProcedureIssueRunContext): SyntheticGenerationLocationState {
  return {
    datasetSummary: ctx.datasetSummary,
    domainLabels: effectiveDomainLabels(ctx),
    includedDatasetIds: [...ctx.includedDatasetIds],
    includedKnowledgeIds: [...ctx.includedKnowledgeIds],
    reviewedDatasetCount: ctx.reviewedDatasetCount,
    reviewedKnowledgeCount: ctx.reviewedKnowledgeCount,
    prepareState: ctx.prepareState,
    consistencyReview: ctx.consistencyReview,
  }
}

function buildMockLearningCurve(seed: number, epochs = 22): LearningCurveBundle {
  const bt: number[] = []
  const bv: number[] = []
  const at: number[] = []
  const av: number[] = []
  for (let i = 0; i < epochs; i++) {
    const t = epochs <= 1 ? 0 : i / (epochs - 1)
    const noise = Math.sin(seed * 0.07 + i * 0.35) * 0.028
    bt.push(2.85 * Math.exp(-2.15 * t) + 0.24 + noise)
    bv.push(2.95 * Math.exp(-1.55 * t) + 0.52 - 0.12 * t + noise * 0.75)
    at.push(2.78 * Math.exp(-2.28 * t) + 0.21 + noise * 0.9)
    av.push(2.88 * Math.exp(-1.72 * t) + 0.46 - 0.16 * t + noise * 0.72)
  }
  return {
    epochs: Array.from({ length: epochs }, (_, i) => i + 1),
    baseline: { trainLoss: bt, valLoss: bv },
    augmented: { trainLoss: at, valLoss: av },
  }
}

function generalizationClassification(seed: number): TaskComparisonResult['generalizationMetrics'] {
  const gGapB = 0.082 + (seed % 5) / 1000
  const gGapA = gGapB - 0.019 - (seed % 3) / 1000
  const eceB = 0.041 + (seed % 7) / 1000
  const eceA = eceB - 0.008 - (seed % 2) / 1000
  const oodB = 0.674 + (seed % 11) / 100
  const oodA = oodB + 0.056 + (seed % 5) / 200

  return [
    {
      label: '학습–검증 성능 격차 (↓)',
      baselineValue: gGapB.toFixed(3),
      augmentedValue: gGapA.toFixed(3),
      note: '낮을수록 검증에 가깝게 맞춰진 것으로 해석(목업).',
      chart: { baseline: gGapB, augmented: gGapA, scaleMax: 0.12, format: 'decimal' },
    },
    {
      label: '보정 오차 ECE (↓)',
      baselineValue: eceB.toFixed(3),
      augmentedValue: eceA.toFixed(3),
      note: '확률 보정 품질(목업).',
      chart: { baseline: eceB, augmented: eceA, scaleMax: 0.08, format: 'decimal' },
    },
    {
      label: '분포 이동 견고성 점수 (↑)',
      baselineValue: oodB.toFixed(3),
      augmentedValue: oodA.toFixed(3),
      note: '약한 분포 이동 가정 하 OOD 성능 유지 목업.',
      chart: { baseline: oodB, augmented: oodA, scaleMax: 1, format: 'decimal' },
    },
  ]
}

function generalizationAnomaly(seed: number): TaskComparisonResult['generalizationMetrics'] {
  const gGapB = 0.091 + (seed % 6) / 1000
  const gGapA = gGapB - 0.022
  const calB = 0.055 + (seed % 8) / 1000
  const calA = calB - 0.009
  const oodB = 0.582 + (seed % 10) / 100
  const oodA = oodB + 0.048

  return [
    {
      label: '학습–검증 손실 격차 (↓)',
      baselineValue: gGapB.toFixed(3),
      augmentedValue: gGapA.toFixed(3),
      chart: { baseline: gGapB, augmented: gGapA, scaleMax: 0.14, format: 'decimal' },
    },
    {
      label: '상위 분위 보정 오차 (↓)',
      baselineValue: calB.toFixed(3),
      augmentedValue: calA.toFixed(3),
      chart: { baseline: calB, augmented: calA, scaleMax: 0.1, format: 'decimal' },
    },
    {
      label: '시나리오 OOD AP 유지율 (↑)',
      baselineValue: oodB.toFixed(3),
      augmentedValue: oodA.toFixed(3),
      chart: { baseline: oodB, augmented: oodA, scaleMax: 1, format: 'decimal' },
    },
  ]
}

function generalizationRegression(seed: number): TaskComparisonResult['generalizationMetrics'] {
  const gapB = 0.31 + (seed % 8) / 100
  const gapA = gapB - 0.05 - (seed % 4) / 100
  const genB = 0.612 + (seed % 9) / 1000
  const genA = genB + 0.024
  const tailB = 0.48 + (seed % 7) / 100
  const tailA = tailB - 0.06

  return [
    {
      label: '학습–검증 RMSE 격차 (↓)',
      baselineValue: gapB.toFixed(3),
      augmentedValue: gapA.toFixed(3),
      chart: { baseline: gapB, augmented: gapA, scaleMax: 0.45, format: 'decimal' },
    },
    {
      label: '검증 일반화 지수 (↑)',
      baselineValue: genB.toFixed(3),
      augmentedValue: genA.toFixed(3),
      chart: { baseline: genB, augmented: genA, scaleMax: 1, format: 'decimal' },
    },
    {
      label: '극단 구간 상대 오차 (↓)',
      baselineValue: tailB.toFixed(3),
      augmentedValue: tailA.toFixed(3),
      chart: { baseline: tailB, augmented: tailA, scaleMax: 0.65, format: 'decimal' },
    },
  ]
}

export function buildMockTaskComparison(
  summary: DomainDatasetSummary,
  syntheticFileName: string,
  runNonce = 0,
): TaskComparisonResult {
  const seed = hashSeed([summary.fileName, summary.taskType, syntheticFileName, String(runNonce)])
  const t = summary.taskType
  const learningCurve = buildMockLearningCurve(seed)

  if (t === 'classification') {
    const baseAcc = 0.812 + (seed % 12) / 1000
    const augAcc = baseAcc + (seed % 8) / 1000 + 0.006
    const baseF1 = 0.441 + (seed % 15) / 1000
    const augF1 = baseF1 + (seed % 20) / 1000 + 0.028
    const basePr = 0.382 + (seed % 18) / 1000
    const augPr = basePr + (seed % 14) / 1000 + 0.035

    return {
      taskLabel: '분류 (소수 클래스 중심)',
      learningCurve,
      generalizationMetrics: generalizationClassification(seed),
      metrics: [
        {
          label: '검증 정확도',
          baselineValue: `${(baseAcc * 100).toFixed(1)}%`,
          augmentedValue: `${(augAcc * 100).toFixed(1)}%`,
          note: '전체 정확도는 소수 클래스 개선을 잘 반영하지 못할 수 있습니다.',
          chart: {
            baseline: baseAcc * 100,
            augmented: augAcc * 100,
            scaleMax: 100,
            format: 'percent',
          },
        },
        {
          label: '소수 클래스 macro-F1',
          baselineValue: baseF1.toFixed(3),
          augmentedValue: augF1.toFixed(3),
          note: '합성 보강이 F1에 더 직접적으로 영향을 준다고 가정한 목업입니다.',
          chart: { baseline: baseF1, augmented: augF1, scaleMax: 1, format: 'decimal' },
        },
        {
          label: '소수 클래스 PR-AUC',
          baselineValue: basePr.toFixed(3),
          augmentedValue: augPr.toFixed(3),
          chart: { baseline: basePr, augmented: augPr, scaleMax: 1, format: 'decimal' },
        },
      ],
      summaryLines: [
        '**이번 실행**에서 베이스라인(원본만)은 다수 클래스 쪽으로 점수가 잘 나오는 패턴으로 요약됩니다.',
        '**원본+합성** 트랙은 소수 클래스 macro-F1·PR-AUC에서 베이스라인 대비 개선 폭이 보이는 형태로 목업되었습니다.',
        '학습 곡선·일반화 지표를 함께 보면 과적합 완화와 보정·OOD 측면에서 보강이 유리한지 감을 잡을 수 있습니다.',
        '차이가 작다면 앞 단계에서 포함·제외한 외부 소스나 합성 혼합 설정을 바꾼 뒤 같은 평가를 반복해 보세요.',
      ],
    }
  }

  if (t === 'anomaly') {
    const baseAp = 0.624 + (seed % 20) / 1000
    const augAp = baseAp + (seed % 15) / 1000 + 0.031
    const baseF1 = 0.398 + (seed % 17) / 1000
    const augF1 = baseF1 + (seed % 12) / 1000 + 0.041

    return {
      taskLabel: '이상탐지',
      learningCurve,
      generalizationMetrics: generalizationAnomaly(seed),
      metrics: [
        {
          label: 'Average Precision (라벨 기준)',
          baselineValue: baseAp.toFixed(3),
          augmentedValue: augAp.toFixed(3),
          chart: { baseline: baseAp, augmented: augAp, scaleMax: 1, format: 'decimal' },
        },
        {
          label: 'F1 @ 상위 5% 점수',
          baselineValue: baseF1.toFixed(3),
          augmentedValue: augF1.toFixed(3),
          note: '극소수 이상에 민감한 구간입니다.',
          chart: { baseline: baseF1, augmented: augF1, scaleMax: 1, format: 'decimal' },
        },
      ],
      summaryLines: [
        '**이번 실행** 베이스라인은 정상 샘플이 많은 분포 속에서 순위 기반 지표가 다소 둔탁하게 나온 것으로 목업되었습니다.',
        '합성 보강 트랙은 상위 점수 구간의 F1·AP가 함께 움직이는 형태로 표시됩니다.',
        '학습 곡선에서 검증 손실이 베이스라인보다 안정적으로 수렴하는지 비교해 보세요.',
      ],
    }
  }

  const baseRmse = 1.42 + (seed % 25) / 100
  const augRmse = baseRmse - (seed % 8) / 100 - 0.06
  const baseR2 = 0.668 + (seed % 12) / 1000
  const augR2 = baseR2 + (seed % 10) / 1000 + 0.018

  return {
    taskLabel: '회귀',
    learningCurve,
    generalizationMetrics: generalizationRegression(seed),
    metrics: [
      {
        label: '검증 RMSE',
        baselineValue: baseRmse.toFixed(3),
        augmentedValue: augRmse.toFixed(3),
      },
      {
        label: '검증 R²',
        baselineValue: baseR2.toFixed(3),
        augmentedValue: augR2.toFixed(3),
        note: '극단 구간 오차가 줄었다고 가정한 목업입니다.',
        chart: { baseline: baseR2, augmented: augR2, scaleMax: 1, format: 'decimal' },
      },
    ],
    summaryLines: [
      '**이번 실행**에서 RMSE는 보강 트랙이 소폭 낮아진 것으로 표시됩니다(낮을수록 유리).',
      'R²·일반화 지표·학습 곡선을 함께 보면 극단 구간과 전체 설명력의 균형을 점검할 수 있습니다.',
    ],
  }
}

/** 이번 세션에서 사용자가 거친 선택·입력을 바탕으로, 되돌아가 수정할 수 있는 점검만 담습니다. */
export function buildMockProcedureIssues(ctx: ProcedureIssueRunContext): ProcedureIssue[] {
  const desc = ctx.datasetSummary.description.trim()
  const revD = ctx.reviewedDatasetCount
  const revK = ctx.reviewedKnowledgeCount
  const nDs = ctx.includedDatasetIds.length
  const nKn = ctx.includedKnowledgeIds.length
  const labelSim = ctx.synthetic.sampleSimilarity.labelDistributionSimilarity
  const marginalSim = ctx.synthetic.sampleSimilarity.marginalSimilarity

  const issues: ProcedureIssue[] = []

  if (desc.length < 90) {
    issues.push({
      pipelineStep: '데이터 입력 · 도메인 추천',
      severity: 'medium',
      title: '이번에 남긴 업로드 설명이 짧아, 추천·탐색 맥락이 약했을 수 있음',
      detail: `현재 설명문은 약 ${desc.length}자입니다. 도메인 추천·외부 탐색 단계에서 쿼리가 타깃 의도·배제 조건을 충분히 담지 못했을 가능성이 있습니다.`,
      suggestion:
        '데이터 입력에서 설명·타깃·제외 열·측정 시점을 구체히 보강한 뒤, 도메인 추천부터 다시 진행해 보세요.',
      fix: {
        buttonLabel: '데이터 입력에서 수정',
        to: '/input',
      },
    })
  }

  issues.push({
    pipelineStep: '지식 탐색 · 정합성 검토',
    severity: nDs > 0 ? 'high' : 'low',
    title: `이번에 데이터셋 ${revD}건을 검토했고, 다음 단계 포함으로 표시한 것은 ${nDs}건`,
    detail:
      nDs > 0
        ? `포함으로 체크한 ${nDs}건이 합성·평가 경로에 실제로 반영되었다고 가정합니다. 검토에서 정합으로 본 항목이라도 열 의미·코드북이 어긋나 있었다면 이번 지표에 잔여 오류가 남을 수 있습니다.`
        : '검토만 하고 포함 표시를 하지 않았다면, 합성 입력은 원본과 선택한 지식 중심입니다. 보완 폭이 제한적일 수 있습니다.',
    suggestion:
      nDs > 0
        ? '의심되는 외부 데이터셋의 포함을 해제하거나 정합성 검토에서 비정합이었던 항목을 확실히 제외한 뒤 합성을 다시 돌려 보세요.'
        : '목적에 맞는 데이터셋을 탐색·검토한 뒤 포함 표시를 하는 시나리오와 비교해 보세요.',
    fix: {
      buttonLabel: '지식·데이터셋 탐색으로',
      to: '/external-discovery',
      state: discoveryNavState(ctx),
    },
  })

  issues.push({
    pipelineStep: '지식 탐색 · 정합성 검토',
    severity: revK > 0 && nKn < revK ? 'medium' : nKn > 0 ? 'low' : 'medium',
    title: `이번에 지식 ${revK}건을 검토했고, 파이프라인 포함으로 표시한 것은 ${nKn}건`,
    detail:
      revK > 0 && nKn < revK
        ? `검토 대비 포함이 적습니다. 제외한 문서가 합성 조건·검증 관점에서 빠져 있을 수 있습니다.`
        : nKn > 0
          ? `포함한 ${nKn}건이 근거로 쓰였다고 가정합니다. 데이터 유사성이 낮았던 문서가 섞이지 않았는지 정합성 검토 화면에서 다시 짚어 보세요.`
          : '지식을 포함 표시하지 않았다면, 규칙·개념 설명이 합성·평가에 거의 반영되지 않은 진행입니다.',
    suggestion:
      revK > 0 && nKn < revK
        ? '포함할 지식을 늘리거나, 제외 사유를 메모한 뒤 필요하면 지식 탐색부터 후보를 다시 고릅니다.'
        : '지식 구성을 바꾼 뒤 동일 평가로 차이를 확인하세요.',
    fix: {
      buttonLabel: '지식·데이터셋 탐색으로',
      to: '/external-discovery',
      state: discoveryNavState(ctx),
    },
  })

  const synthStep =
    labelSim < 76
      ? {
          severity: 'medium' as const,
          title: `합성 직전 단계에서 라벨 분포 정렬 목업이 ${labelSim}%로 다소 낮음`,
          detail:
            '이번에 생성에 들어간 설정 기준으로는 타깃 비율이 원본과 충분히 맞지 않았을 수 있습니다. 방금 본 평가에서 소수 클래스 개선이 제한적일 수 있는 원인 후보입니다.',
          suggestion:
            '외부 소스 가중치·소수 클래스 비율·혼합 정책을 조정하고 합성 데이터 재생성 후, 같은 평가 레이어로 다시 비교하세요.',
        }
      : marginalSim < 72
        ? {
            severity: 'medium' as const,
            title: `합성 직전 단계에서 주변부(마진) 유사성 목업이 ${marginalSim}% 수준`,
            detail:
              '수치 피처 분포가 원본과 어긋난 채 생성되었을 가능성이 있습니다. 이번 결과에서 베이스라인과 보강의 차이가 기대보다 작거나 불안정해 보이면 이 경로를 의심할 수 있습니다.',
            suggestion:
              '구조·의미 정합이 확실한 데이터만 남기거나 합성 옵션을 바꾼 뒤 재생성·재평가하세요.',
          }
        : {
            severity: 'low' as const,
            title: '표본 유사성 목업은 무난하나, 이번 평가에서 개선 폭이 작을 수 있음',
            detail:
              '마진·라벨 지표가 크게 나쁘지 않아도 과업 경계에 따라 베이스라인과 보강의 격차가 작게 나올 수 있습니다.',
            suggestion:
              '「평가 다시 실행」으로 변동을 본 뒤, 여전히 차이가 작으면 합성 혼합 비율·포함 자산을 바꿔 재시도하세요.',
          }

  issues.push({
    pipelineStep: '합성 데이터 생성',
    ...synthStep,
    fix: {
      buttonLabel: '합성 재생성으로',
      to: '/synthetic-generation',
      state: syntheticRetryState(ctx),
    },
  })

  if (ctx.domainLabels.length <= 1 && desc.length >= 90) {
    issues.push({
      pipelineStep: '데이터 입력 · 도메인 추천',
      severity: 'low',
      title: '선택한 도메인 서술이 1개뿐이라 이번 탐색 쿼리가 단선적이었을 수 있음',
      detail:
        '도메인 라벨이 적으면 외부 후보가 한 방향으로만 모였을 수 있습니다. 이번 탐색·검토 결과가 편향되었는지 점검할 가치가 있습니다.',
      suggestion: '도메인을 보강하거나 수동 서술을 추가한 뒤 지식 탐색부터 다시 진행해 보세요.',
      fix: {
        buttonLabel: '도메인 추천에서 수정',
        to: '/domain-recommendation',
        state: domainRecommendationState(ctx),
      },
    })
  }

  return issues
}
