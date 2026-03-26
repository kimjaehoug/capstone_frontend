import type { DomainDatasetSummary } from '../types/domainRecommendation'
import type { DatasetPrepareLocationState } from '../types/prepare'

export function buildDomainDatasetSummary(
  state: DatasetPrepareLocationState,
  metadataColumns: string[],
): DomainDatasetSummary {
  const meta = new Set(metadataColumns)
  const targets = new Set(state.targetColumns)
  const featureColumnCount = state.columns.filter(
    (c) => !meta.has(c) && !targets.has(c),
  ).length
  return {
    fileName: state.fileName,
    rowCount: state.rowCount,
    colCount: state.colCount,
    taskType: state.taskType,
    metaColumns: [...metadataColumns],
    featureColumnCount,
    targetColumns: [...state.targetColumns],
    description: state.description,
  }
}
