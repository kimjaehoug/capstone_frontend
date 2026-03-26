import type { TaskType } from '../types/dataInput'
import type {
  ClassImbalanceStat,
  ColumnMissingStat,
  NumericTargetStat,
} from '../types/prepare'

export function isCellMissing(v: unknown): boolean {
  if (v == null) return true
  if (typeof v === 'string' && v.trim() === '') return true
  return false
}

export function computeMissingStats(
  rows: Record<string, unknown>[],
  columns: string[],
): ColumnMissingStat[] {
  const n = rows.length
  if (n === 0) {
    return columns.map((column) => ({
      column,
      missingCount: 0,
      totalRows: 0,
      missingRate: 0,
    }))
  }
  return columns.map((column) => {
    let missing = 0
    for (const row of rows) {
      if (isCellMissing(row[column])) missing += 1
    }
    return {
      column,
      missingCount: missing,
      totalRows: n,
      missingRate: missing / n,
    }
  })
}

function stringifyLabel(v: unknown): string {
  if (v == null || (typeof v === 'string' && v.trim() === '')) return '(결측)'
  return String(v).trim()
}

/** 분류·이상탐지용: 저카디널리티 열의 클래스 분포 */
export function computeClassImbalance(
  rows: Record<string, unknown>[],
  column: string,
  maxDistinct = 50,
): ClassImbalanceStat | null {
  const counts = new Map<string, number>()
  for (const row of rows) {
    const key = stringifyLabel(row[column])
    if (key === '(결측)') continue
    counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  const distinctCount = counts.size
  if (distinctCount === 0) {
    return {
      column,
      valueCounts: [],
      distinctCount: 0,
      minorityRatio: 0,
      majorityRatio: 0,
      imbalanceRatio: null,
      isHighlyImbalanced: false,
    }
  }
  if (distinctCount > maxDistinct) return null

  const total = [...counts.values()].reduce((a, b) => a + b, 0)
  if (total === 0) {
    return {
      column,
      valueCounts: [],
      distinctCount,
      minorityRatio: 0,
      majorityRatio: 0,
      imbalanceRatio: null,
      isHighlyImbalanced: false,
    }
  }

  const valueCounts = [...counts.entries()]
    .map(([value, count]) => ({
      value,
      count,
      ratio: count / total,
    }))
    .sort((a, b) => b.count - a.count)

  const minCount = Math.min(...valueCounts.map((x) => x.count))
  const maxCount = Math.max(...valueCounts.map((x) => x.count))
  const minorityRatio = minCount / total
  const majorityRatio = maxCount / total
  const imbalanceRatio = minCount > 0 ? maxCount / minCount : null
  const isHighlyImbalanced =
    imbalanceRatio != null && (imbalanceRatio >= 5 || minorityRatio <= 0.05)

  return {
    column,
    valueCounts,
    distinctCount,
    minorityRatio,
    majorityRatio,
    imbalanceRatio,
    isHighlyImbalanced,
  }
}

function toNumber(v: unknown): number | null {
  if (v == null) return null
  if (typeof v === 'number' && !Number.isNaN(v)) return v
  if (typeof v === 'string') {
    const t = v.trim()
    if (t === '') return null
    const x = Number(t)
    return Number.isFinite(x) ? x : null
  }
  return null
}

export function computeNumericTargetStats(
  rows: Record<string, unknown>[],
  column: string,
): NumericTargetStat | null {
  const vals: number[] = []
  for (const row of rows) {
    const x = toNumber(row[column])
    if (x != null) vals.push(x)
  }
  const count = vals.length
  if (count === 0) return null
  const min = Math.min(...vals)
  const max = Math.max(...vals)
  const mean = vals.reduce((a, b) => a + b, 0) / count
  const variance = vals.reduce((s, v) => s + (v - mean) ** 2, 0) / count
  const std = Math.sqrt(variance)
  return { column, count, min, max, mean, std }
}

export function shouldShowClassImbalance(taskType: TaskType): boolean {
  return taskType === 'classification' || taskType === 'anomaly'
}
