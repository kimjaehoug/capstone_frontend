import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getMockPrepareState } from '../data/mockPrototype'
import { SiteFooter } from '../components/layout/SiteFooter'
import { PROJECT } from '../content/project'
import heroVideoUrl from '../../video/nicere.mov?url'

export function ProjectIntroPage() {
  const navigate = useNavigate()
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [fadeForLoop, setFadeForLoop] = useState(false)
  const frameCbHandleRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {}
  }, [])

  const handleLoadedMetadata = useCallback(() => {
    const el = videoRef.current
    if (!el) return
    el.playbackRate = 0.7
  }, [])

  const updateFade = useCallback(() => {
    const el = videoRef.current
    if (!el || !Number.isFinite(el.duration) || el.duration <= 0) return
    const remaining = el.duration - el.currentTime
    setFadeForLoop(remaining < 0.18)
  }, [])

  useEffect(() => {
    const el = videoRef.current
    if (!el) return

    const anyVideo = el as HTMLVideoElement & {
      requestVideoFrameCallback?: (cb: () => void) => number
      cancelVideoFrameCallback?: (handle: number) => void
    }

    if (typeof anyVideo.requestVideoFrameCallback !== 'function') return

    const tick = () => {
      updateFade()
      frameCbHandleRef.current = anyVideo.requestVideoFrameCallback!(tick)
    }

    frameCbHandleRef.current = anyVideo.requestVideoFrameCallback(tick)
    return () => {
      if (frameCbHandleRef.current != null && typeof anyVideo.cancelVideoFrameCallback === 'function') {
        anyVideo.cancelVideoFrameCallback(frameCbHandleRef.current)
      }
    }
  }, [updateFade])

  return (
    <div className="min-h-dvh bg-black font-sans text-[#1a1a1a]">
      {/* 1. Hero 섹션 */}
      <section className="relative overflow-hidden bg-black">
        <div className="pointer-events-none absolute inset-0 z-0">
          <video
            ref={videoRef}
            className="h-full w-full object-cover object-center"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden
            onTimeUpdate={updateFade}
            onLoadedMetadata={handleLoadedMetadata}
          >
            <source src={heroVideoUrl} />
            <source src="/video/nicere.mp4" type="video/mp4" />
          </video>
          <div
            className={[
              'absolute inset-0 bg-black/45 transition-opacity duration-300',
              fadeForLoop ? 'opacity-75' : 'opacity-45',
            ].join(' ')}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/40 to-black/80" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-b from-transparent via-transparent to-[#fafafa]" />
        </div>

        <div className="relative z-10 mx-auto flex min-h-[calc(100dvh-4rem)] w-full max-w-[1240px] flex-col items-center justify-center px-4 py-24 text-center sm:px-[6%] md:px-[8.3333333333%] md:py-32">
          <p className="rounded-full border border-white/20 bg-black/30 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.14em] text-white/95 backdrop-blur-sm md:text-sm">
            {PROJECT.tagline}
          </p>

          <h1 className="font-display mt-8 flex max-w-[1100px] flex-col items-center gap-2 text-white">
            <span className="text-[clamp(1.875rem,5.5vw,3.75rem)] font-light leading-none tracking-tight">
              {PROJECT.heroUpper}
            </span>
            <span className="text-[clamp(1.875rem,5.5vw,3.75rem)] font-[550] leading-none tracking-tight">
              {PROJECT.heroLower}
            </span>
          </h1>

          <p className="mt-8 max-w-2xl text-balance text-lg font-light leading-relaxed text-gray-300 sm:text-xl">
            {PROJECT.title}
          </p>

          <div className="mt-14 flex flex-col items-center gap-4 sm:mt-16">
            <Link
              to="/input"
              className="inline-flex items-center justify-center rounded-[56px] bg-white px-10 py-3 text-center text-base font-normal leading-none text-black transition hover:bg-white/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              데이터 입력
            </Link>
            <button
              type="button"
              onClick={() => navigate('/prepare', { state: getMockPrepareState() })}
              className="inline-flex items-center justify-center rounded-[56px] border border-white/40 bg-white/5 px-10 py-3 text-center text-base font-normal leading-none text-white backdrop-blur-sm transition hover:border-white/60 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              프로토타입 데모 (점검 화면만)
            </button>
            <p className="max-w-md text-xs font-light text-[#888]">
              실제 CSV 없이 목업 데이터로 결측·불균형·메타 선택 UI를 바로 봅니다.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-[#fafafa] py-16 md:py-24">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-[6%] lg:px-[4%] xl:px-[5%]">
          <header className="mx-auto mb-24 max-w-5xl text-center md:mb-32">
            <h2 className="font-display text-3xl font-[550] tracking-tight text-[#1a1a1a] md:text-4xl md:leading-tight">
              파이프라인 개요
            </h2>
            <p className="mt-4 text-base font-medium leading-relaxed text-[#757575] md:text-lg">
              수집·정제·정의에 이어 보완까지 이어지는 흐름 속에서, 희소 구간을 정밀하게 다루는 단계를
              정리했습니다.
            </p>
          </header>

          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {PROJECT.pipelineSteps.map((s, idx) => (
              <li
                key={s.title}
                className="group flex min-h-full flex-col rounded-[20px] border border-[#eeeeee] bg-white p-7 shadow-[0_2px_12px_rgba(0,0,0,0.05)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#7f2eff]/30 hover:shadow-[0_12px_32px_rgba(127,46,255,0.08)] md:p-8"
              >
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7f2eff]">
                  Step 0{idx + 1}
                </span>
                <p className="font-display mt-3 text-lg font-[550] leading-snug text-[#1a1a1a] transition-colors duration-300 group-hover:text-[#7f2eff] md:text-xl">
                  {s.title}
                </p>
                <p className="mt-3 flex-1 text-sm font-light leading-relaxed text-[#545454] md:text-[15px] md:leading-6">
                  {s.body}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-white py-16 md:py-24">
        <div className="mx-auto max-w-[800px] px-4 sm:px-8 md:px-10 lg:max-w-[1240px]">

          <div className="mb-32 md:mb-48">
            <h2 className="font-display text-center text-3xl font-[550] tracking-tight text-[#1a1a1a] md:text-4xl">
              배경
            </h2>
            <div className="mt-10 space-y-5 text-center text-base font-light leading-[1.8] text-[#424242] md:text-[17px]">
              {PROJECT.background.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>

          <div className="mb-16 md:mb-24">
            <h2 className="font-display text-center text-3xl font-[550] tracking-tight text-[#1a1a1a] md:text-4xl">
              접근 방향
            </h2>
            
            <div className="mx-auto mt-12 max-w-[1050px] space-y-10 px-6 sm:px-12 md:px-20">
              {PROJECT.approach.map((item, i) => (
                <div key={i} className="group flex items-start gap-x-5 md:gap-x-8">
                  <span className="font-display shrink-0 mt-1 text-lg font-bold text-gray-300 transition-colors group-hover:text-[#7f2eff] md:text-xl">
                    0{i + 1}
                  </span>
                  <p className="flex-1 text-left text-base font-light leading-[1.8] text-[#424242] md:text-lg">
                    {item}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[20px] border border-[#e8d9ff] bg-[#faf8ff] p-8 transition-all duration-300 hover:border-[#7f2eff]/40 hover:shadow-[0_8px_24px_rgba(127,46,255,0.06)] md:p-10">
            <h2 className="font-display text-xl font-[550] text-[#1a1a1a] md:text-2xl">
              워크벤치 범위
            </h2>
            <p className="mt-4 text-base font-light leading-relaxed text-[#545454] md:text-[17px]">
              {PROJECT.workbenchNote}
            </p>
          </div>

        </div>
      </section>

      <SiteFooter />
    </div>
  )
}