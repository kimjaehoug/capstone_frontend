import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/** 라우트(또는 동일 경로의 새 네비게이션)마다 뷰포트를 맨 위로 스크롤 */
export function ScrollToTop() {
  const { pathname, search, key } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname, search, key])

  return null
}
