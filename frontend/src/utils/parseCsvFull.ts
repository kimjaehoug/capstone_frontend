import Papa from 'papaparse'
import type { ParsedDatasetMeta } from '../types/dataInput'

/** 헤더 기준 전체 행을 메모리에 적재 — 대용량은 추후 서버 처리 권장 */
export function parseCsvFull(file: File): Promise<{
  meta: ParsedDatasetMeta
  rows: Record<string, unknown>[]
}> {
  return new Promise((resolve, reject) => {
    Papa.parse<Record<string, unknown>>(file, {
      header: true,
      skipEmptyLines: 'greedy',
      complete: (results) => {
        const fields = results.meta.fields?.filter(Boolean) ?? []
        const rows = results.data.filter((row) =>
          Object.values(row).some((v) => v !== '' && v != null),
        )
        resolve({
          meta: {
            fileName: file.name,
            rowCount: rows.length,
            colCount: fields.length,
            columns: fields,
          },
          rows,
        })
      },
      error: (err) => reject(err),
    })
  })
}
