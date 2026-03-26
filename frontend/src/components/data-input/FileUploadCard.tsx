import { useCallback, useRef, useState } from 'react'
import type { ParsedDatasetMeta } from '../../types/dataInput'

type FileUploadCardProps = {
  file: File | null
  parsed: ParsedDatasetMeta | null
  parseError: string | null
  isParsing: boolean
  onFileSelected: (file: File) => void
  onClear: () => void
}

export function FileUploadCard({
  file,
  parsed,
  parseError,
  isParsing,
  onFileSelected,
  onClear,
}: FileUploadCardProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)

  const pickFile = useCallback(() => inputRef.current?.click(), [])

  const handleFiles = useCallback(
    (list: FileList | null) => {
      const f = list?.[0]
      if (!f) return
      if (!f.name.toLowerCase().endsWith('.csv')) {
        return
      }
      onFileSelected(f)
    },
    [onFileSelected],
  )

  return (
    <section
      className="rounded-[20px] border border-[#eeeeee] bg-white p-6 shadow-[0_2px_12px_rgba(0,0,0,0.05)] md:p-8"
      aria-labelledby="upload-heading"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2
            id="upload-heading"
            className="font-display text-lg font-semibold tracking-tight text-slate-900"
          >
            1. 데이터셋 업로드
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            표형 데이터(CSV)를 업로드합니다. 드래그 앤 드롭 또는 파일 선택을 사용할 수 있습니다.
          </p>
        </div>
        <span className="rounded-full border border-[#e3caff] bg-[#f6f0ff] px-2.5 py-0.5 text-xs font-medium text-[#5a1fb8]">
          CSV
        </span>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept=".csv,text/csv"
        className="sr-only"
        onChange={(e) => handleFiles(e.target.files)}
      />

      <div
        role="button"
        tabIndex={0}
        onClick={pickFile}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            pickFile()
          }
        }}
        onDragEnter={(e) => {
          e.preventDefault()
          setIsDragging(true)
        }}
        onDragOver={(e) => {
          e.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={(e) => {
          e.preventDefault()
          setIsDragging(false)
        }}
        onDrop={(e) => {
          e.preventDefault()
          setIsDragging(false)
          handleFiles(e.dataTransfer.files)
        }}
        className={[
          'mt-6 flex min-h-[160px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors',
          isDragging
            ? 'border-slate-500 bg-slate-100 ring-2 ring-slate-300'
            : 'border-[#e0e0e0] bg-[#fafafa] hover:border-slate-400 hover:bg-[#fafafa]',
        ].join(' ')}
      >
        {isParsing ? (
          <p className="text-sm font-medium text-slate-700">CSV 분석 중…</p>
        ) : file ? (
          <div className="space-y-1">
            <p className="text-sm font-semibold text-slate-900">{file.name}</p>
            <p className="text-xs text-slate-500">다른 파일로 바꾸려면 이 영역을 클릭하세요.</p>
          </div>
        ) : (
          <>
            <p className="text-sm font-medium text-slate-800">
              파일을 끌어다 놓거나{' '}
              <span className="text-slate-700 underline decoration-slate-400/70 underline-offset-2">
                클릭하여 선택
              </span>
            </p>
            <p className="mt-2 text-xs text-slate-500">최대 크기는 브라우저 메모리 한도에 따릅니다.</p>
          </>
        )}
      </div>

      {parseError && (
        <p className="mt-3 text-sm text-red-600" role="alert">
          {parseError}
        </p>
      )}

      {parsed && !parseError && (
        <dl className="mt-6 grid gap-4 rounded-xl border border-[#eeeeee] bg-[#fafafa] p-4 sm:grid-cols-3">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">파일명</dt>
            <dd className="mt-1 font-mono text-sm text-slate-900">{parsed.fileName}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">행 수</dt>
            <dd className="mt-1 font-mono text-sm tabular-nums text-slate-900">
              {parsed.rowCount.toLocaleString()}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">열 수</dt>
            <dd className="mt-1 font-mono text-sm tabular-nums text-slate-900">
              {parsed.colCount.toLocaleString()}
            </dd>
          </div>
        </dl>
      )}

      {file && (
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onClear()
            }}
            className="text-sm font-medium text-slate-500 underline-offset-2 hover:text-slate-800 hover:underline"
          >
            업로드 초기화
          </button>
        </div>
      )}
    </section>
  )
}
