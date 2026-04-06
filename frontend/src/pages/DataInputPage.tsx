import { useCallback, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { DatasetSummaryCard } from '../components/data-input/DatasetSummaryCard'
import { FileUploadCard } from '../components/data-input/FileUploadCard'
import { ProjectIntroCard } from '../components/data-input/ProjectIntroCard'
import { TaskConfigCard } from '../components/data-input/TaskConfigCard'
import { StepHeader } from '../components/domain-recommendation/StepHeader'
import { SiteFooter } from '../components/layout/SiteFooter'
import { getDemoCsvFile, getMockPrepareState, MOCK_PROTOTYPE_DESCRIPTION } from '../data/mockPrototype'
import type { DatasetPrepareLocationState } from '../types/prepare'
import type { ParsedDatasetMeta, TaskType } from '../types/dataInput'
import { parseCsvFile } from '../utils/parseCsvPreview'
import { parseCsvFull } from '../utils/parseCsvFull'

export function DataInputPage() {
  const navigate = useNavigate()
  const [file, setFile] = useState<File | null>(null)
  const [parsed, setParsed] = useState<ParsedDatasetMeta | null>(null)
  const [parseError, setParseError] = useState<string | null>(null)
  const [isParsing, setIsParsing] = useState(false)
  const [nextLoading, setNextLoading] = useState(false)

  const [targetColumns, setTargetColumns] = useState<string[]>([])
  const [taskType, setTaskType] = useState<TaskType>('classification')
  const [description, setDescription] = useState('')

  const resetFileState = useCallback(() => {
    setFile(null)
    setParsed(null)
    setParseError(null)
    setIsParsing(false)
    setTargetColumns([])
  }, [])

  const handleFileSelected = useCallback(async (next: File) => {
    setFile(next)
    setParsed(null)
    setParseError(null)
    setTargetColumns([])
    setIsParsing(true)
    try {
      const meta = await parseCsvFile(next)
      setParsed(meta)
      if (meta.columns.length > 0) {
        setTargetColumns([meta.columns[0]!])
      }
    } catch {
      setParseError('CSV를 읽는 데 실패했습니다. 인코딩·구분자·빈 파일 여부를 확인해 주세요.')
    } finally {
      setIsParsing(false)
    }
  }, [])

  const configDisabled = !parsed || isParsing || !!parseError

  const canStart =
    Boolean(file && parsed && !parseError && !isParsing && targetColumns.length > 0)

  const loadPrototypeIntoForm = useCallback(async () => {
    const demoFile = getDemoCsvFile()
    setFile(demoFile)
    setParsed(null)
    setParseError(null)
    setTargetColumns([])
    setIsParsing(true)
    try {
      const meta = await parseCsvFile(demoFile)
      setParsed(meta)
      setTargetColumns(['churn'])
      setTaskType('classification')
      setDescription(MOCK_PROTOTYPE_DESCRIPTION)
    } catch {
      setParseError('데모 CSV를 읽는 데 실패했습니다.')
    } finally {
      setIsParsing(false)
    }
  }, [])

  const goPrototypePrepareOnly = useCallback(() => {
    navigate('/prepare', { state: getMockPrepareState() })
  }, [navigate])

  const handleGoPrepare = useCallback(async () => {
    if (!canStart || !parsed || !file) return
    setNextLoading(true)
    try {
      const { meta, rows } = await parseCsvFull(file)
      const payload: DatasetPrepareLocationState = {
        fileName: meta.fileName,
        rowCount: meta.rowCount,
        colCount: meta.colCount,
        columns: meta.columns,
        rows,
        targetColumns,
        taskType,
        description: description.trim(),
      }
      navigate('/prepare', { state: payload })
    } catch {
      alert('전체 데이터를 읽는 데 실패했습니다. 파일 크기·형식을 확인해 주세요.')
    } finally {
      setNextLoading(false)
    }
  }, [canStart, parsed, file, targetColumns, taskType, description, navigate])

  return (
    <div className="min-h-dvh bg-[#fafafa] font-sans text-[#1a1a1a]">
  <StepHeader
    activeStepIndex={0}
    title="데이터 입력"
    description={
      <span className="block" w-full max-w-none>
        <span className="inline md:whitespace-nowrap">
          CSV 업로드와 타깃·태스크 정의를 진행하고, 다음 화면에서 결측·불균형을 점검합니다. {" "}
        <Link
          to="/"
          className="group inline-flex items-center gap-0.5 font-medium text-[#7f2eff] hover:text-[#6a21d9] transition-colors"
        >
          프로젝트 소개
          <svg 
            className="size-3.5 translate-y-[0.5px] transition-transform group-hover:translate-x-0.5" 
            fill="none" viewBox="0 0 24 24" stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Link>
        {" "}에서 전체 맥락을 확인할 수 있습니다.
        </span>
      </span>
    }
  />

      <main className="relative z-10 mt-0 px-4 pb-20 sm:px-6 md:px-8">
        <div
          className="mx-auto mb-6 max-w-[1120px] rounded-[20px] border border-black/10 bg-white p-4 shadow-[0_8px_24px_rgba(0,0,0,0.06)] md:p-5"
        >
          <p className="text-sm font-semibold text-[#111]">프로토타입 · 목업 보기</p>
          <p className="mt-1 text-xs leading-relaxed text-[#4b5563]">
            데이터가 없을 때 샘플 CSV로 입력 단계를 채우거나, 점검 화면만 바로 열 수 있습니다.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void loadPrototypeIntoForm()}
              disabled={isParsing || nextLoading}
              className="rounded-[40px] border border-black bg-black px-4 py-2 text-xs font-medium text-white transition hover:bg-[#1f1f1f] disabled:opacity-50"
            >
              목업 CSV로 폼 채우기
            </button>
            <button
              type="button"
              onClick={goPrototypePrepareOnly}
              disabled={nextLoading}
              className="rounded-[40px] border border-black/20 bg-white px-4 py-2 text-xs font-medium text-[#111] transition hover:bg-black/[0.03] disabled:opacity-50"
            >
              점검 화면만 바로 열기
            </button>
          </div>
        </div>

        <div className="mx-auto max-w-[1120px] rounded-[20px] border border-black/10 bg-white p-6 shadow-[0_10px_36px_rgba(0,0,0,0.08)] md:p-10">
          <div className="flex flex-col gap-10">
            <ProjectIntroCard />

            <FileUploadCard
              file={file}
              parsed={parsed}
              parseError={parseError}
              isParsing={isParsing}
              onFileSelected={handleFileSelected}
              onClear={resetFileState}
            />

            <TaskConfigCard
              columns={parsed?.columns ?? []}
              targetColumns={targetColumns}
              onTargetColumnsChange={setTargetColumns}
              taskType={taskType}
              onTaskTypeChange={setTaskType}
              description={description}
              onDescriptionChange={setDescription}
              disabled={configDisabled}
            />

            <DatasetSummaryCard
              fileName={parsed?.fileName ?? file?.name ?? null}
              targetColumns={targetColumns}
              taskType={taskType}
              description={description}
              canStart={canStart}
              onAnalyze={handleGoPrepare}
              nextLoading={nextLoading}
            />
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}
