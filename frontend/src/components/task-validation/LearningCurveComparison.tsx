import type { LearningCurveBundle } from '../../types/taskValidation'

type LearningCurveComparisonProps = {
  curve: LearningCurveBundle
}

function buildPath(
  xs: number[],
  ys: number[],
  xScale: (i: number) => number,
  yScale: (v: number) => number,
): string {
  if (xs.length === 0) return ''
  return xs
    .map((_, i) => `${i === 0 ? 'M' : 'L'} ${xScale(i).toFixed(1)} ${yScale(ys[i]!).toFixed(1)}`)
    .join(' ')
}

export function LearningCurveComparison({ curve }: LearningCurveComparisonProps) {
  const W = 520
  const H = 200
  const padL = 44
  const padR = 12
  const padT = 16
  const padB = 28

  const epochs = curve.epochs.length
  const bTrain = curve.baseline.trainLoss
  const bVal = curve.baseline.valLoss
  const aTrain = curve.augmented.trainLoss
  const aVal = curve.augmented.valLoss

  const all = [...bTrain, ...bVal, ...aTrain, ...aVal]
  const minY = Math.min(...all) * 0.92
  const maxY = Math.max(...all) * 1.06
  const rangeY = maxY - minY || 1

  const innerW = W - padL - padR
  const innerH = H - padT - padB

  const xScale = (i: number) => padL + (epochs <= 1 ? 0 : (i / (epochs - 1)) * innerW)
  const yScale = (v: number) => padT + (1 - (v - minY) / rangeY) * innerH

  const idx = curve.epochs.map((_, i) => i)
  const pathBTrain = buildPath(idx, bTrain, xScale, yScale)
  const pathBVal = buildPath(idx, bVal, xScale, yScale)
  const pathATrain = buildPath(idx, aTrain, xScale, yScale)
  const pathAVal = buildPath(idx, aVal, xScale, yScale)

  return (
    <div className="mt-8">
      <h3 className="text-sm font-semibold text-slate-900">학습 곡선 (손실)</h3>
      <p className="mt-1 text-xs text-slate-600">
        에폭별 학습·검증 손실(목업). 실선=학습, 점선=검증. 왼쪽 색은 베이스라인, 오른쪽 계열은 보강
        트랙입니다.
      </p>
      <div className="mt-3 overflow-x-auto rounded-lg border border-slate-100 bg-slate-50/50 p-3">
        <svg
          width={W}
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          className="mx-auto max-w-full text-slate-700"
          role="img"
          aria-label="베이스라인과 보강 트랙의 학습 곡선 비교"
        >
          <text x={padL} y={12} className="fill-slate-700" fontSize="10" fontWeight="600">
            손실
          </text>
          <line
            x1={padL}
            y1={padT}
            x2={padL}
            y2={H - padB}
            stroke="currentColor"
            strokeOpacity={0.25}
          />
          <line
            x1={padL}
            y1={H - padB}
            x2={W - padR}
            y2={H - padB}
            stroke="currentColor"
            strokeOpacity={0.25}
          />
          <text
            x={padL}
            y={H - 6}
            className="fill-slate-500"
            fontSize="10"
          >
            에폭 1
          </text>
          <text
            x={W - padR - 36}
            y={H - 6}
            className="fill-slate-500"
            fontSize="10"
            textAnchor="end"
          >
            에폭 {epochs}
          </text>
          <text
            x={4}
            y={padT + 4}
            className="fill-slate-400"
            fontSize="9"
          >
            {maxY.toFixed(2)}
          </text>
          <text
            x={4}
            y={H - padB}
            className="fill-slate-400"
            fontSize="9"
          >
            {minY.toFixed(2)}
          </text>

          <path
            d={pathBTrain}
            fill="none"
            stroke="#64748b"
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <path
            d={pathBVal}
            fill="none"
            stroke="#94a3b8"
            strokeWidth={2}
            strokeDasharray="5 4"
            strokeLinejoin="round"
          />
          <path
            d={pathATrain}
            fill="none"
            stroke="#4338ca"
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <path
            d={pathAVal}
            fill="none"
            stroke="#6366f1"
            strokeWidth={2}
            strokeDasharray="4 3"
            strokeLinejoin="round"
          />
        </svg>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-4 bg-slate-500" />
            베이스 학습
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-4 border-t-2 border-dashed border-slate-400" />
            베이스 검증
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-4 bg-indigo-800" />
            보강 학습
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-4 border-t-2 border-dashed border-indigo-500" />
            보강 검증
          </span>
        </div>
      </div>
    </div>
  )
}
