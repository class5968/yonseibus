import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { updatePWA } from './utils/updatePWA'

// PWA 업데이트 체크 - 초기 실행
updatePWA().catch(error => {
  console.error('PWA 초기화 중 오류:', error)
})

// PWA 업데이트 체크 - 10분마다 실행
setInterval(() => {
  updatePWA().catch(error => {
    console.error('PWA 업데이트 체크 중 오류:', error)
  })
}, 10 * 60 * 1000) // 10분 = 600,000ms

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
)
