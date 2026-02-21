import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { BusInfoModal } from '../components/BusInfoModal'
import { PrivacyModal } from '../components/PrivacyModal'
import { getDeployID } from '../utils/updatePWA';

interface NextBusInfo {
  minutesUntil: number | null
  time: string | null
}

function Home() {
  const [nextBus30, setNextBus30] = useState<NextBusInfo>({ minutesUntil: null, time: null })
  const [nextBus34, setNextBus34] = useState<NextBusInfo>({ minutesUntil: null, time: null })
  const [nextBus341, setNextBus341] = useState<NextBusInfo>({ minutesUntil: null, time: null })
  const [selectedBus, setSelectedBus] = useState<string | null>(null)
  const [showPrivacy, setShowPrivacy] = useState(false)
  const [isPWA, setIsPWA] = useState(false)
  const [devMode, setDevMode] = useState(false)
  const [logoClickCount, setLogoClickCount] = useState(0)

  const handleLogoClick = () => {
    const newCount = logoClickCount + 1
    setLogoClickCount(newCount)
    
    if (newCount >= 3) {
      setDevMode(!devMode)
      alert('개발자 모드가 토글되었습니다!')
      setLogoClickCount(0)
    }
  }

  const handleResetPWA = async () => {
    if (!confirm('PWA Service Worker를 초기화하고 새로고침하시겠습니까?')) {
      return
    }

    try {
      // 모든 서비스 워커 제거
      if ('serviceWorker' in navigator && navigator.serviceWorker) {
        const registrations = await navigator.serviceWorker.getRegistrations()
        for (let registration of registrations) {
          await registration.unregister()
        }
      }

      // 모든 캐시 삭제
      if ('caches' in window) {
        const cacheNames = await caches.keys()
        await Promise.all(cacheNames.map(name => caches.delete(name)))
      }

      // localStorage 초기화
      localStorage.clear()

      alert('PWA가 초기화되었습니다. 페이지를 새로고침합니다.')
      window.location.reload()
    } catch (error) {
      console.error('PWA 초기화 중 오류:', error)
      alert('PWA 초기화 중 오류가 발생했습니다.')
    }
  }

  // useEffect(() => {
  //   // Safe area 값 확인
  //   const safeAreaTop = getComputedStyle(document.documentElement).getPropertyValue('--safe-area-inset-top') || 
  //                       getComputedStyle(document.documentElement).getPropertyValue('env(safe-area-inset-top)') ||
  //                       '0px'
  //   const safeAreaBottom = getComputedStyle(document.documentElement).getPropertyValue('--safe-area-inset-bottom') || 
  //                          getComputedStyle(document.documentElement).getPropertyValue('env(safe-area-inset-bottom)') ||
  //                          '0px'
  //   console.log(`Safe Area Insets:\nTop: ${safeAreaTop}\nBottom: ${safeAreaBottom}`)
  //   alert(`Safe Area Insets:\nTop: ${safeAreaTop}\nBottom: ${safeAreaBottom}`)
  // }, [])

  useEffect(() => {
    // Home 페이지에서 스크롤 완전 차단
    const preventScroll = (e: TouchEvent) => {
      e.preventDefault()
    }
    document.addEventListener('touchmove', preventScroll, { passive: false })

    // PWA 모드 감지
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches
    setIsPWA(isStandalone)

    // PWA에서 왼쪽 모서리 스와이프로 인한 history.back 방지
    if (isStandalone) {
      let startX = 0
      let startY = 0

      const handleTouchStart = (e: TouchEvent) => {
        startX = e.touches[0].clientX
        startY = e.touches[0].clientY
      }

      const handleTouchMove = (e: TouchEvent) => {
        const deltaX = e.touches[0].clientX - startX
        const deltaY = Math.abs(e.touches[0].clientY - startY)

        // 왼쪽 모서리(30px 이내)에서 시작한 오른쪽 스와이프 방지
        if (startX < 30 && deltaX > 0 && deltaX > deltaY) {
          e.preventDefault()
        }
      }

      document.addEventListener('touchstart', handleTouchStart, { passive: true })
      document.addEventListener('touchmove', handleTouchMove, { passive: false })

      return () => {
        document.removeEventListener('touchstart', handleTouchStart)
        document.removeEventListener('touchmove', handleTouchMove)
        document.removeEventListener('touchmove', preventScroll)
      }
    }

    return () => {
      document.removeEventListener('touchmove', preventScroll)
    }
  }, [])

  const calculateNextBus = (schedule: string[]): NextBusInfo => {
    const now = new Date()
    const currentMinutes = now.getHours() * 60 + now.getMinutes()

    for (const timeStr of schedule) {
      // "08:15(상)" 같은 형식에서 시간만 추출
      const cleanTime = timeStr.match(/\d{2}:\d{2}/)
      if (!cleanTime) continue

      const [hour, minute] = cleanTime[0].split(':').map(Number)
      const busMinutes = hour * 60 + minute

      if (busMinutes > currentMinutes) {
        const minutesUntil = busMinutes - currentMinutes
        return { minutesUntil, time: cleanTime[0] }
      }
    }

    return { minutesUntil: null, time: null }
  }

  useEffect(() => {
    const updateBusTimes = async () => {
      try {
        const now = new Date()
        const isWeekend = now.getDay() === 0 || now.getDay() === 6

        // 30번 버스
        const res30 = await fetch('/resources/timetables/30.json')
        const data30 = await res30.json()
        const schedule30 = isWeekend ? data30.schedule.weekend : data30.schedule.weekday
        setNextBus30(calculateNextBus(schedule30))

        // 34번 버스
        const res34 = await fetch('/resources/timetables/34.json')
        const data34 = await res34.json()
        const schedule34 = isWeekend ? data34.schedule.weekend : data34.schedule.weekday
        setNextBus34(calculateNextBus(schedule34))

        // 34-1번 버스
        const res341 = await fetch('/resources/timetables/34-1.json')
        const data341 = await res341.json()
        const schedule341 = isWeekend ? data341.schedule.weekend : data341.schedule.weekday
        setNextBus341(calculateNextBus(schedule341))
      } catch (error) {
        console.error('Failed to load timetables:', error)
      }
    }

    updateBusTimes()
    const interval = setInterval(updateBusTimes, 60000) // 1분마다 업데이트

    return () => clearInterval(interval)
  }, [])

  return (
    <div className={`flex flex-col justify-end items-center relative overflow-hidden ${isPWA ? 'h-[calc(100vh-env(safe-area-inset-bottom))]' : 'react-webkit'}`}>
      {/* 배경 이미지 */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: 'url(/resources/images/index-background.png)',
        }}
      />

      {/* 어두운 그라데이션 오버레이 */}
      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(180deg, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0.32) 100%)'
        }}
      />

      {/* 컨텐츠 */}
      <div className={`relative z-10 w-full flex flex-col justify-end items-center ${isPWA ? 'h-[calc(100vh-env(safe-area-inset-bottom))]' : 'react-webkit'}`}>
        {/* 헤더 */}
        <div className="flex-1 flex items-start justify-start w-full max-w-[480px] p-4">
          <div className="flex items-center gap-2" onClick={handleLogoClick}>
            <div className="w-8 h-8 rounded-sm overflow-hidden shadow-sm cursor-pointer">
              <img
                src="/resources/images/logo.png"
                alt="logo"
                className="w-full h-full object-cover"
              />
            </div>
            <h1 className="text-xl font-semibold text-[#D1D1D6] cursor-pointer">
              YONSEIBUS
            </h1>
          </div>
        </div>

        {/* 개인정보처리방침 링크 */}
        <div className="w-full max-w-[480px] h-10 flex items-center justify-center gap-4">
          {isPWA ? (
            <button
              onClick={() => setShowPrivacy(true)}
              className="text-xs font-semibold text-white/64 hover:text-white/80 transition-colors"
            >
              개인정보처리방침
            </button>
          ) : (
            <Link
              to="/privacy"
              className="text-xs font-semibold text-white/64 hover:text-white/80 transition-colors"
            >
              개인정보처리방침
            </Link>
          )}
          {devMode && (
            <>
              <button
                onClick={() => setIsPWA(!isPWA)}
                className="text-xs font-semibold text-white/64 hover:text-white/80 transition-colors cursor-pointer"
              >
                PWA 모드 {isPWA ? 'OFF' : 'ON'}
              </button>
              <button
                onClick={handleResetPWA}
                className="text-xs font-semibold text-white/64 hover:text-white/80 transition-colors cursor-pointer"
              >
                PWA 초기화
              </button>
              <button
                onClick={() => alert(`${getDeployID()}\n${import.meta.env.VITE_VERCEL_GIT_COMMIT_SHA}`)}
                className="text-xs font-semibold text-white/64 hover:text-white/80 transition-colors cursor-pointer"
              >
                버전 확인
              </button>
            </>
          )}
        </div>

        {/* 버스 카드 리스트 */}
        <div className="w-full max-w-[480px] bg-[#F7F7F9] dark:bg-[#121212] rounded-t-[20px] p-3 pb-0">
          <div className="flex flex-row gap-2" style={{
            paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom))'
          }}>
            {/* 30번 버스 */}
            {isPWA ? (
              <button
                onClick={() => setSelectedBus('30')}
                className="flex-1 text-left"
              >
                <div className="flex flex-row items-center justify-end bg-white/64 dark:bg-[rgba(28,28,30,0.64)] border border-[#D1D1D6] dark:border-[#3A3A3C] rounded-lg pt-3 pl-3 pr-1 backdrop-blur-[16px] shadow-[0px_1px_4px_0px_rgba(0,0,0,0.12)] active:bg-white/80 dark:active:bg-[rgba(28,28,30,0.8)] transition-colors" style={{ paddingBottom: 'calc(12px + env(safe-area-inset-bottom))' }}>
                  <div className="flex flex-col flex-1 gap-0 text-left">
                    <span className="text-[12px] font-semibold leading-[20px] text-black/50 dark:text-white/50">
                      원주 버스 30
                    </span>
                    <span className="text-[20px] font-semibold leading-[30px] text-[#113972] dark:text-white -mr-[10px]">
                      {nextBus30.minutesUntil !== null ? `${nextBus30.minutesUntil}분 후` : '종료'}
                    </span>
                    <span className="text-xs font-semibold leading-[20px] text-[#113972] dark:text-white">
                      {nextBus30.time || '-'}
                    </span>
                  </div>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="flex-shrink-0">
                    <path d="M8.43 6.43L14.98 12L8.43 17.57" stroke="currentColor" strokeWidth="2" className="text-[#113972] dark:text-white" />
                  </svg>
                </div>
              </button>
            ) : (
              <Link to="/bus/30" className="flex-1">
                <div className="flex flex-row items-center justify-end bg-white/64 dark:bg-[rgba(28,28,30,0.64)] border border-[#D1D1D6] dark:border-[#3A3A3C] rounded-lg pt-3 pl-3 pr-1 backdrop-blur-[16px] shadow-[0px_1px_4px_0px_rgba(0,0,0,0.12)] hover:bg-white/80 dark:hover:bg-[rgba(28,28,30,0.8)] transition-colors" style={{ paddingBottom: 'calc(12px + env(safe-area-inset-bottom))' }}>
                  <div className="flex flex-col flex-1 gap-0">
                    <span className="text-[12px] font-semibold leading-[20px] text-black/50 dark:text-white/50">
                      원주 버스 30
                    </span>
                    <span className="text-[20px] font-semibold leading-[30px] text-[#113972] dark:text-white -mr-[10px]">
                      {nextBus30.minutesUntil !== null ? `${nextBus30.minutesUntil}분 후` : '종료'}
                    </span>
                    <span className="text-xs font-semibold leading-[20px] text-[#113972] dark:text-white">
                      {nextBus30.time || '-'}
                    </span>
                  </div>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="flex-shrink-0">
                    <path d="M8.43 6.43L14.98 12L8.43 17.57" stroke="currentColor" strokeWidth="2" className="text-[#113972] dark:text-white" />
                  </svg>
                </div>
              </Link>
            )}

            {/* 34번 버스 */}
            {isPWA ? (
              <button
                onClick={() => setSelectedBus('34')}
                className="flex-1 text-left"
              >
                <div className="flex flex-row items-center justify-end bg-white/64 dark:bg-[rgba(28,28,30,0.64)] border border-[#D1D1D6] dark:border-[#3A3A3C] rounded-lg pt-3 pl-3 pr-1 backdrop-blur-[16px] shadow-[0px_1px_4px_0px_rgba(0,0,0,0.12)] active:bg-white/80 dark:active:bg-[rgba(28,28,30,0.8)] transition-colors" style={{ paddingBottom: 'calc(12px + env(safe-area-inset-bottom))' }}>
                  <div className="flex flex-col flex-1 gap-0 text-left">
                    <span className="text-[12px] font-semibold leading-[20px] text-black/50 dark:text-white/50">
                      원주 버스 34
                    </span>
                    <span className="text-[20px] font-semibold leading-[30px] text-[#113972] dark:text-white -mr-[10px]">
                      {nextBus34.minutesUntil !== null ? `${nextBus34.minutesUntil}분 후` : '종료'}
                    </span>
                    <span className="text-xs font-semibold leading-[20px] text-[#113972] dark:text-white">
                      {nextBus34.time || '-'}
                    </span>
                  </div>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="flex-shrink-0">
                    <path d="M8.43 6.43L14.98 12L8.43 17.57" stroke="currentColor" strokeWidth="2" className="text-[#113972] dark:text-white" />
                  </svg>
                </div>
              </button>
            ) : (
              <Link to="/bus/34" className="flex-1">
                <div className="flex flex-row items-center justify-end bg-white/64 dark:bg-[rgba(28,28,30,0.64)] border border-[#D1D1D6] dark:border-[#3A3A3C] rounded-lg pt-3 pl-3 pr-1 backdrop-blur-[16px] shadow-[0px_1px_4px_0px_rgba(0,0,0,0.12)] hover:bg-white/80 dark:hover:bg-[rgba(28,28,30,0.8)] transition-colors" style={{ paddingBottom: 'calc(12px + env(safe-area-inset-bottom))' }}>
                  <div className="flex flex-col flex-1 gap-0">
                    <span className="text-[12px] font-semibold leading-[20px] text-black/50 dark:text-white/50">
                      원주 버스 34
                    </span>
                    <span className="text-[20px] font-semibold leading-[30px] text-[#113972] dark:text-white -mr-[10px]">
                      {nextBus34.minutesUntil !== null ? `${nextBus34.minutesUntil}분 후` : '종료'}
                    </span>
                    <span className="text-xs font-semibold leading-[20px] text-[#113972] dark:text-white">
                      {nextBus34.time || '-'}
                    </span>
                  </div>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="flex-shrink-0">
                    <path d="M8.43 6.43L14.98 12L8.43 17.57" stroke="currentColor" strokeWidth="2" className="text-[#113972] dark:text-white" />
                  </svg>
                </div>
              </Link>
            )}

            {/* 34-1번 버스 */}
            {isPWA ? (
              <button
                onClick={() => setSelectedBus('34-1')}
                className="flex-1 text-left"
              >
                <div className="flex flex-row items-center justify-end bg-white/64 dark:bg-[rgba(28,28,30,0.64)] border border-[#D1D1D6] dark:border-[#3A3A3C] rounded-lg pt-3 pl-3 pr-1 backdrop-blur-[16px] shadow-[0px_1px_4px_0px_rgba(0,0,0,0.12)] active:bg-white/80 dark:active:bg-[rgba(28,28,30,0.8)] transition-colors" style={{ paddingBottom: 'calc(12px + env(safe-area-inset-bottom))' }}>
                  <div className="flex flex-col flex-1 gap-0 text-left">
                    <span className="text-[12px] font-semibold leading-[20px] text-black/50 dark:text-white/50 -mr-[10px]">
                      원주 버스 34-1
                    </span>
                    <span className="text-[20px] font-semibold leading-[30px] text-[#113972] dark:text-white -mr-[10px]">
                      {nextBus341.minutesUntil !== null ? `${nextBus341.minutesUntil}분 후` : '종료'}
                    </span>
                    <span className="text-xs font-semibold leading-[20px] text-[#113972] dark:text-white">
                      {nextBus341.time || '-'}
                    </span>
                  </div>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="flex-shrink-0">
                    <path d="M8.43 6.43L14.98 12L8.43 17.57" stroke="currentColor" strokeWidth="2" className="text-[#113972] dark:text-white" />
                  </svg>
                </div>
              </button>
            ) : (
              <Link to="/bus/34-1" className="flex-1">
                <div className="flex flex-row items-center justify-end bg-white/64 dark:bg-[rgba(28,28,30,0.64)] border border-[#D1D1D6] dark:border-[#3A3A3C] rounded-lg pt-3 pl-3 pr-1 backdrop-blur-[16px] shadow-[0px_1px_4px_0px_rgba(0,0,0,0.12)] hover:bg-white/80 dark:hover:bg-[rgba(28,28,30,0.8)] transition-colors" style={{ paddingBottom: 'calc(12px + env(safe-area-inset-bottom))' }}>
                  <div className="flex flex-col flex-1 gap-0">
                    <span className="text-[12px] font-semibold leading-[20px] text-black/50 dark:text-white/50 -mr-[10px]">
                      원주 버스 34-1
                    </span>
                    <span className="text-[20px] font-semibold leading-[30px] text-[#113972] dark:text-white -mr-[10px]">
                      {nextBus341.minutesUntil !== null ? `${nextBus341.minutesUntil}분 후` : '종료'}
                    </span>
                    <span className="text-xs font-semibold leading-[20px] text-[#113972] dark:text-white">
                      {nextBus341.time || '-'}
                    </span>
                  </div>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="flex-shrink-0">
                    <path d="M8.43 6.43L14.98 12L8.43 17.57" stroke="currentColor" strokeWidth="2" className="text-[#113972] dark:text-white" />
                  </svg>
                </div>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* PWA 모달 */}
      {isPWA && selectedBus && (
        <BusInfoModal
          busNumber={selectedBus}
          onClose={() => setSelectedBus(null)}
        />
      )}
      {isPWA && showPrivacy && (
        <PrivacyModal onClose={() => setShowPrivacy(false)} />
      )}
    </div>
  )
}

export default Home
