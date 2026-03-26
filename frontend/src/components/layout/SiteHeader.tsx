import { useEffect, useMemo, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { PROJECT } from '../../content/project'

/** 헤더 높이 64px — 본문 `pt-16`과 맞춤 */
export const SITE_HEADER_OFFSET_CLASS = 'pt-16'

const navLink =
  'inline-flex items-center rounded-[40px] px-5 py-2 text-sm font-medium transition sm:px-6'

export function SiteHeader() {
  const location = useLocation()
  const [scrolledPastHero, setScrolledPastHero] = useState(false)

  const isHome = location.pathname === '/'

  useEffect(() => {
    if (!isHome) {
      setScrolledPastHero(true)
      return
    }

    const onScroll = () => {
      setScrolledPastHero(window.scrollY > 120)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [isHome])

  const theme = useMemo(() => {
    if (!isHome) return 'light' as const
    return scrolledPastHero ? ('light' as const) : ('dark' as const)
  }, [isHome, scrolledPastHero])

  const headerClass =
    theme === 'dark'
      ? 'fixed top-0 left-0 z-[1000] flex h-16 w-full items-center border-b border-white/[0.06] bg-black transition-colors duration-500'
      : 'fixed top-0 left-0 z-[1000] flex h-16 w-full items-center border-b border-black/10 bg-white/90 backdrop-blur-md transition-colors duration-500'

  const linkBaseFocus =
    theme === 'dark'
      ? 'focus-visible:ring-offset-black'
      : 'focus-visible:ring-offset-white'

  const logoFg = theme === 'dark' ? '#ffffff' : '#0b0b0b'
  const logoGrid = theme === 'dark' ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.14)'
  const logoBg = theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)'
  const logoStroke = theme === 'dark' ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.18)'

  return (
    <header
      className={headerClass}
      role="banner"
    >
      <div className="mx-auto flex h-full w-full max-w-[1240px] items-center justify-between gap-4 px-4 sm:px-[6%] md:px-[8.3333333333%]">
        <NavLink
          to="/"
          className={`flex min-w-0 items-center gap-2.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-current focus-visible:ring-offset-2 ${linkBaseFocus}`}
        >
          <span className="flex size-8 shrink-0 items-center justify-center" aria-hidden>
            <svg
              viewBox="0 0 32 32"
              className="size-8"
              role="img"
              aria-hidden
            >
              <defs>
                <filter id="soft" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="0.4" />
                </filter>
              </defs>
              <rect x="3" y="3" width="26" height="26" rx="7" fill={logoBg} />
              <rect x="3.75" y="3.75" width="24.5" height="24.5" rx="6.25" fill="none" stroke={logoStroke} />

              {/* engineering-style: nodes + traces + grid */}
              <g stroke={logoGrid} strokeWidth="0.6" opacity="0.95">
                <path d="M8 10.5h16" />
                <path d="M8 21.5h16" />
                <path d="M11.5 8v16" />
                <path d="M20.5 8v16" />
              </g>
              <g stroke={logoFg} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9.2 19.8V12.6h6.1" />
                <path d="M22.8 12.2v7.2h-6.1" />
                <path d="M15.3 12.6l-2.1 2.1" />
                <path d="M16.7 19.4l2.1-2.1" />
              </g>
              <g fill={logoFg} filter="url(#soft)">
                <circle cx="9.2" cy="12.6" r="1.5" />
                <circle cx="15.3" cy="12.6" r="1.5" />
                <circle cx="22.8" cy="12.2" r="1.5" />
                <circle cx="16.7" cy="19.4" r="1.5" />
              </g>
            </svg>
          </span>
          <span
            className={`truncate text-sm font-medium tracking-tight md:text-[15px] ${theme === 'dark' ? 'text-white' : 'text-black'}`}
          >
            {PROJECT.brand.shortName}
          </span>
        </NavLink>

        <nav className="flex shrink-0 items-center gap-2" aria-label="주요 메뉴">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `${navLink} ${
                theme === 'dark'
                  ? isActive
                    ? 'bg-white text-black'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                  : isActive
                    ? 'bg-black text-white'
                    : 'text-black/70 hover:bg-black/5 hover:text-black'
              }`
            }
          >
            <span className="sm:hidden">소개</span>
            <span className="hidden sm:inline">프로젝트 소개</span>
          </NavLink>
          <NavLink
            to="/input"
            className={({ isActive }) =>
              `${navLink} ${
                theme === 'dark'
                  ? isActive
                    ? 'bg-white text-black'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                  : isActive
                    ? 'bg-black text-white'
                    : 'text-black/70 hover:bg-black/5 hover:text-black'
              }`
            }
          >
            <span className="sm:hidden">입력</span>
            <span className="hidden sm:inline">데이터 입력</span>
          </NavLink>
        </nav>
      </div>
    </header>
  )
}
