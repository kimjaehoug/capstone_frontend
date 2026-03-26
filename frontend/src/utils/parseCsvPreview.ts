import Papa from 'papaparse'
import type { ParsedDatasetMeta } from '../types/dataInput'

/**
 * 클라이언트 측 CSV 파싱으로 행/열 수·컬럼명을 채움.
 * 대용량 파일은 서버 스트리밍/백그라운드 잡으로 대체하는 것이 좋음.
 */
export function parseCsvFile(file: File): Promise<ParsedDatasetMeta> {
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
          fileName: file.name,
          rowCount: rows.length,
          colCount: fields.length,
          columns: fields,
        })
      },
      error: (err) => reject(err),
    })
  })
}
