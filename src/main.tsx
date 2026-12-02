import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Analytics } from '@vercel/analytics/react'
import { App } from './app/App'
import { ErrorBoundary } from './app/ErrorBoundary'
import { StorageGate } from './app/StorageGate'
import './app/global.css'
import './app/parts.css'
import { applyTheme, loadTheme } from './app/theme'

// 고른 색 조합을 그리기 전에 먼저 입힌다
applyTheme(loadTheme())

// 휴대폰 화면 높이를 직접 재어 CSS에 넘긴다. 이름 입력 때 올라온 자판에 줄어든 100dvh가
// 그대로 남는 브라우저가 있어, 지도가 작아지고 아래 조작판만 텅 비게 커지던 문제를 막는다
// 홈 화면 앱 + 크롬 글자 크기 확대(배율이 기기보다 큼)에서, 창 높이가 위아래 시스템 막대까지 포함하고
// 막대 높이(safe-area)는 0으로 오는 휴대폰이 있다 (2026-12-03 사용자 갤럭시: 창 828 > 화면 800, 막대 0/0).
// 이때만 막대 자리를 어림해 비우고, 게임 전체를 그 사이 상자(#root)에 담는다 (global.css html.bar-fix)
const BAR_BOTTOM_GUESS = 48 // 세 단추 탐색 막대가 캡처에서 약 48이었다
const safeAreaZero = () => {
  const probe = document.createElement('div')
  probe.style.cssText = 'position:fixed;visibility:hidden;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)'
  document.body.appendChild(probe)
  const cs = getComputedStyle(probe)
  const zero = !parseFloat(cs.paddingTop) && !parseFloat(cs.paddingBottom)
  probe.remove()
  return zero
}
const setAppHeight = () => {
  const root = document.documentElement
  const standalone = window.matchMedia?.('(display-mode: standalone)').matches
  const over = window.innerHeight - screen.height
  const fix = !!standalone && over > 4 && !!document.body && safeAreaZero()
  const top = fix ? Math.min(Math.max(over, 20), 48) : 0
  const bottom = fix ? BAR_BOTTOM_GUESS : 0
  root.classList.toggle('bar-fix', fix)
  root.style.setProperty('--bar-top', `${top}px`)
  root.style.setProperty('--bar-bottom', `${bottom}px`)
  root.style.setProperty('--app-h', `${window.innerHeight - top - bottom}px`)
}
setAppHeight()
window.addEventListener('resize', setAppHeight)
window.addEventListener('orientationchange', () => setTimeout(setAppHeight, 300))
window.addEventListener('focusout', () => setTimeout(setAppHeight, 300))

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StorageGate>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </StorageGate>
    {/* Vercel 대시보드의 방문 통계. 쿠키·개인정보 없이 페이지 조회만 센다 */}
    <Analytics />
  </StrictMode>,
)
