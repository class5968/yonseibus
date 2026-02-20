import { useEffect, useRef, useState } from 'react'
import { NextBusCard } from './NextBusCard'

interface BusInfoModalProps {
  busNumber: string
  onClose: () => void
}

interface NextBusInfo {
  minutesUntil: number | null
  time: string | null
}

export function BusInfoModal({ busNumber, onClose }: BusInfoModalProps) {
  const modalRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [startY, setStartY] = useState(0)
  const [startX, setStartX] = useState(0)
  const [translateY, setTranslateY] = useState(0)
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [isDarkMode, setIsDarkMode] = useState(false)
  const [nextBus, setNextBus] = useState<NextBusInfo>({ minutesUntil: null, time: null })
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    // 모달이 마운트되면 애니메이션 시작
    requestAnimationFrame(() => {
      setIsVisible(true)
    })
  }, [])

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    setIsDarkMode(mediaQuery.matches)

    const handler = (e: MediaQueryListEvent) => setIsDarkMode(e.matches)
    mediaQuery.addEventListener('change', handler)
    return () => mediaQuery.removeEventListener('change', handler)
  }, [])

  useEffect(() => {
    const fetchTimetable = async () => {
      try {
        setLoading(true)
        const response = await fetch(`/resources/timetables/${busNumber}.json`)
        if (!response.ok) {
          throw new Error('시간표를 불러올 수 없습니다')
        }
        const jsonData = await response.json()
        setData(jsonData)
        
        // 다음 버스 시간 계산
        const now = new Date()
        const isWeekend = now.getDay() === 0 || now.getDay() === 6
        const schedule = isWeekend ? jsonData.schedule?.weekend : jsonData.schedule?.weekday
        
        if (schedule) {
          const currentMinutes = now.getHours() * 60 + now.getMinutes()
          
          for (const timeStr of schedule) {
            const cleanTime = timeStr.match(/\d{2}:\d{2}/)
            if (!cleanTime) continue
            
            const [hour, minute] = cleanTime[0].split(':').map(Number)
            const busMinutes = hour * 60 + minute
            
            if (busMinutes > currentMinutes) {
              const minutesUntil = busMinutes - currentMinutes
              setNextBus({ minutesUntil, time: cleanTime[0] })
              break
            }
          }
        }
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    if (busNumber) {
      fetchTimetable()
      const interval = setInterval(fetchTimetable, 60000) // 1분마다 업데이트
      return () => clearInterval(interval)
    }
  }, [busNumber])

  const handleTouchStart = (e: React.TouchEvent) => {
    // 스크롤 가능한 컨텐츠 영역에서 시작한 경우 드래그 무시
    if (contentRef.current && contentRef.current.contains(e.target as Node)) {
      const scrollTop = contentRef.current.scrollTop
      if (scrollTop > 0) return // 이미 스크롤된 상태면 드래그 무시
    }

    setIsDragging(true)
    setStartY(e.touches[0].clientY)
    setStartX(e.touches[0].clientX)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return
    
    const touch = e.touches[0]
    const deltaY = touch.clientY - startY
    const deltaX = Math.abs(touch.clientX - startX)
    
    // 수평 스와이프가 수직 스와이프보다 크면 무시
    if (deltaX > Math.abs(deltaY)) {
      return
    }
    
    // 아래로만 드래그 가능
    if (deltaY > 0) {
      setTranslateY(deltaY)
      e.preventDefault()
    }
  }

  const handleTouchEnd = () => {
    if (!isDragging) return
    
    setIsDragging(false)
    
    // 150px 이상 드래그하면 닫기
    if (translateY > 150) {
      onClose()
    } else {
      setTranslateY(0)
    }
  }

  const renderTimetable = () => {
    if (!data) return null
    const timetable = data.timetable

    // 30번 버스
    if (busNumber === '30') {
      const stations = ['yonseiUniv', 'jangyangri']
      const stationNames = ['연세대발', '장양리발']

      const allHours = new Set<string>()
      stations.forEach(station => {
        timetable[station].forEach((item: any) => {
          allHours.add(item.hour)
        })
      })
      const sortedHours = Array.from(allHours).sort()

      return (
        <div className="bg-white dark:bg-[#2C2C2E] border border-[#D1D1D6] dark:border-[#3A3A3C] rounded-lg p-2">
          <div className="px-2 py-2.5 mb-1">
            <p className="text-[11px] font-semibold leading-5 text-black/50 dark:text-white/50 text-center">
              {data.notification}
            </p>
          </div>

          <div className="h-px bg-[#D1D1D6] dark:bg-[#3A3A3C] rounded-full mb-1" />

          <div className="flex gap-1 mb-1">
            <div className="flex-1 flex justify-center items-center py-2.5 px-2.25 h-8">
              <span className="text-base font-semibold leading-5 text-[#113972] dark:text-white">시간대</span>
            </div>
            {stationNames.map((name, idx) => (
              <div key={idx} className="flex-1 flex justify-center items-center py-2.5 px-2.25 h-8">
                <span className="text-base font-semibold leading-5 text-[#113972] dark:text-white">{name}</span>
              </div>
            ))}
          </div>

          <div className="h-px bg-[#D1D1D6] dark:bg-[#3A3A3C] rounded-full mb-1" />

          {sortedHours.map((hour, idx) => {
            const yonseiTimes = timetable.yonseiUniv.find((item: any) => item.hour === hour)?.times || []
            const jangyangriTimes = timetable.jangyangri.find((item: any) => item.hour === hour)?.times || []

            const maxLength = Math.max(yonseiTimes.length, jangyangriTimes.length)
            const rows = []

            for (let i = 0; i < maxLength; i++) {
              const showHour = i === 0
              rows.push(
                <div key={`${hour}-${i}`} className="flex gap-1">
                  <div className="flex-1 flex justify-center items-center py-2.5 px-2.25 h-8">
                    <span className={`text-base font-semibold leading-5 ${showHour ? 'text-black dark:text-white' : 'text-transparent'}`}>
                      {hour}시
                    </span>
                  </div>
                  <div className="flex-1 flex justify-center items-center py-2.5 px-2.25 h-8">
                    <span className="text-base font-medium leading-5 text-black dark:text-white">
                      {yonseiTimes[i] || '-'}
                    </span>
                  </div>
                  <div className="flex-1 flex justify-center items-center py-2.5 px-2.25 h-8">
                    <span className="text-base font-medium leading-5 text-black dark:text-white">
                      {jangyangriTimes[i] || '-'}
                    </span>
                  </div>
                </div>
              )
            }

            return (
              <div key={hour}>
                {rows}
                {idx < sortedHours.length - 1 && <div className="h-px bg-[#D1D1D6] dark:bg-[#3A3A3C] rounded-full my-1" />}
              </div>
            )
          })}
        </div>
      )
    }

    // 34번 버스
    if (busNumber === '34') {
      const weekdayData = timetable.weekday
      const stations = ['yonseiUniv', 'jangyangri']
      const stationNames = ['연세대발', '장양리발']

      const allHours = new Set<string>()
      stations.forEach(station => {
        weekdayData[station].forEach((item: any) => {
          allHours.add(item.hour)
        })
      })
      const sortedHours = Array.from(allHours).sort()

      return (
        <div className="bg-white dark:bg-[#2C2C2E] border border-[#D1D1D6] dark:border-[#3A3A3C] rounded-lg p-2">
          <div className="px-2 py-2.5 mb-1">
            <p className="text-[11px] font-semibold leading-5 text-black/50 dark:text-white/50 text-center">
              {data.notification}
            </p>
          </div>

          <div className="h-px bg-[#D1D1D6] dark:bg-[#3A3A3C] rounded-full mb-1" />

          <div className="flex gap-1 mb-1">
            <div className="flex-1 flex justify-center items-center py-2.5 px-2.25 h-8">
              <span className="text-base font-semibold leading-5 text-[#113972] dark:text-[#4A90E2]">시간대</span>
            </div>
            {stationNames.map((name, idx) => (
              <div key={idx} className="flex-1 flex justify-center items-center py-2.5 px-2.25 h-8">
                <span className="text-base font-semibold leading-5 text-[#113972] dark:text-[#4A90E2]">{name}</span>
              </div>
            ))}
          </div>

          <div className="h-px bg-[#D1D1D6] dark:bg-[#3A3A3C] rounded-full mb-1" />

          {sortedHours.map((hour, idx) => {
            const yonseiTimes = weekdayData.yonseiUniv.find((item: any) => item.hour === hour)?.times || []
            const jangyangriTimes = weekdayData.jangyangri.find((item: any) => item.hour === hour)?.times || []

            const maxLength = Math.max(yonseiTimes.length, jangyangriTimes.length)
            const rows = []

            for (let i = 0; i < maxLength; i++) {
              const showHour = i === 0
              rows.push(
                <div key={`${hour}-${i}`} className="flex gap-1">
                  <div className="flex-1 flex justify-center items-center py-2.5 px-2.25 h-8">
                    <span className={`text-base font-semibold leading-5 ${showHour ? 'text-black dark:text-white' : 'text-transparent'}`}>
                      {hour}시
                    </span>
                  </div>
                  <div className="flex-1 flex justify-center items-center py-2.5 px-2.25 h-8">
                    <span className="text-base font-medium leading-5 text-black dark:text-white">
                      {yonseiTimes[i] || '-'}
                    </span>
                  </div>
                  <div className="flex-1 flex justify-center items-center py-2.5 px-2.25 h-8">
                    <span className="text-base font-medium leading-5 text-black dark:text-white">
                      {jangyangriTimes[i] || '-'}
                    </span>
                  </div>
                </div>
              )
            }

            return (
              <div key={hour}>
                {rows}
                {idx < sortedHours.length - 1 && <div className="h-px bg-[#D1D1D6] dark:bg-[#3A3A3C] rounded-full my-1" />}
              </div>
            )
          })}
        </div>
      )
    }

    // 34-1번 버스
    if (busNumber === '34-1') {
      const weekdayData = timetable.weekday
      const stations = ['hoechon', 'studentHall', 'jangyangri']
      const stationNames = ['회촌', '학생회관', '장양리발']

      const allHours = new Set<string>()
      stations.forEach(station => {
        weekdayData[station].forEach((item: any) => {
          allHours.add(item.hour)
        })
      })
      const sortedHours = Array.from(allHours).sort()

      return (
        <div className="bg-white dark:bg-[#2C2C2E] border border-[#D1D1D6] dark:border-[#3A3A3C] rounded-lg p-2">
          <div className="px-2 py-2.5 mb-1">
            <p className="text-[11px] font-semibold leading-5 text-black/50 dark:text-white/50 text-center">
              {data.notification}
            </p>
          </div>

          <div className="h-px bg-[#D1D1D6] dark:bg-[#3A3A3C] rounded-full mb-1" />

          <div className="flex gap-1 mb-1">
            <div className="flex-1 flex justify-center items-center py-2.5 px-2.25 h-8">
              <span className="text-base font-semibold leading-5 text-[#113972] dark:text-[#4A90E2]">시간대</span>
            </div>
            {stationNames.map((name, idx) => (
              <div key={idx} className="flex-1 flex justify-center items-center py-2.5 px-2.25 h-8">
                <span className="text-base font-semibold leading-5 text-[#113972] dark:text-[#4A90E2]">{name}</span>
              </div>
            ))}
          </div>

          <div className="h-px bg-[#D1D1D6] dark:bg-[#3A3A3C] rounded-full mb-1" />

          {sortedHours.map((hour, idx) => {
            const hoechonTimes = weekdayData.hoechon.find((item: any) => item.hour === hour)?.times || []
            const studentHallTimes = weekdayData.studentHall.find((item: any) => item.hour === hour)?.times || []
            const jangyangriTimes = weekdayData.jangyangri.find((item: any) => item.hour === hour)?.times || []

            const maxLength = Math.max(hoechonTimes.length, studentHallTimes.length, jangyangriTimes.length)
            const rows = []

            for (let i = 0; i < maxLength; i++) {
              const showHour = i === 0
              rows.push(
                <div key={`${hour}-${i}`} className="flex gap-1">
                  <div className="flex-1 flex justify-center items-center py-2.5 px-2.25 h-8">
                    <span className={`text-base font-semibold leading-5 ${showHour ? 'text-black dark:text-white' : 'text-transparent'}`}>
                      {hour}시
                    </span>
                  </div>
                  <div className="flex-1 flex justify-center items-center py-2.5 px-2.25 h-8">
                    <span className="text-base font-medium leading-5 text-black dark:text-white">
                      {hoechonTimes[i] || '-'}
                    </span>
                  </div>
                  <div className="flex-1 flex justify-center items-center py-2.5 px-2.25 h-8">
                    <span className="text-base font-medium leading-5 text-black dark:text-white">
                      {studentHallTimes[i] || '-'}
                    </span>
                  </div>
                  <div className="flex-1 flex justify-center items-center py-2.5 px-2.25 h-8">
                    <span className="text-base font-medium leading-5 text-black dark:text-white">
                      {jangyangriTimes[i] || '-'}
                    </span>
                  </div>
                </div>
              )
            }

            return (
              <div key={hour}>
                {rows}
                {idx < sortedHours.length - 1 && <div className="h-px bg-[#D1D1D6] dark:bg-[#3A3A3C] rounded-full my-1" />}
              </div>
            )
          })}
        </div>
      )
    }

    return null
  }

  // 모달 외부 클릭 시 닫기
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        onClose()
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [onClose])

  if (loading || !data) {
    return (
      <div 
        className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 transition-opacity duration-500"
        style={{
          opacity: isVisible ? 1 : 0
        }}
      >
        <div 
          className="w-full max-w-[480px] h-[90vh] bg-[#F7F7F9] dark:bg-[#1A1A1A] rounded-t-[20px] flex items-center justify-center" 
          style={{
            paddingBottom: 'env(safe-area-inset-bottom)',
            transform: `translateY(${isVisible ? '0' : '100%'})`,
            transition: 'transform 0.3s ease-out'
          }}
        >
          <div className="text-lg text-black/50 dark:text-white/50">로딩 중...</div>
        </div>
      </div>
    )
  }

  return (
    <div 
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 transition-opacity duration-500"
      style={{
        opacity: isVisible ? 1 : 0
      }}
    >
      <div
        ref={modalRef}
        className="w-full max-w-[480px] h-[90vh] bg-[#F7F7F9] dark:bg-[#1A1A1A] rounded-t-[20px] flex flex-col relative"
        style={{
          transform: `translateY(${isVisible ? translateY : '100%'}px)`,
          transition: isDragging ? 'none' : 'transform 0.5s ease-out',
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* 드래그 핸들 */}
        <div className="flex justify-center items-center py-2">
          <div className="w-12 h-1 bg-[#D1D1D6] dark:bg-[#3A3A3C] rounded-full" />
        </div>

        {/* 헤더 */}
        <div className="w-full flex justify-between items-center p-2 flex-shrink-0">
          <div className="flex items-center gap-2 p-2">
            <div className="w-8 h-8 bg-[#D9D9D9] dark:bg-[#3A3A3C] rounded-sm shadow-sm">
              <img src="/resources/images/logo.png" alt="로고" />
            </div>
            <h1 className="text-xl font-semibold leading-[23.87px]">
              <span className="text-black/50 dark:text-white/50">원주 버스 </span>
              <span className="text-[#113972] dark:text-white">{data.busNumber}</span>
            </h1>
          </div>
          <div className="flex items-end gap-4 px-2 pt-1">
            <div className="flex flex-col">
              <img 
                src={`/resources/images/subway_${isDarkMode ? 'white' : 'blue'}.svg`} 
                alt="지하철" 
                width="24" 
                height="24" 
              />
              <span className="text-xs font-semibold leading-5 text-black/50 dark:text-white/50">{data.travelTime.train}</span>
            </div>
            <div className="flex flex-col">
              <img 
                src={`/resources/images/bus_${isDarkMode ? 'white' : 'blue'}.svg`} 
                alt="버스" 
                width="24" 
                height="24" 
              />
              <span className="text-xs font-semibold leading-5 text-black/50 dark:text-white/50">{data.travelTime.bus}</span>
            </div>
          </div>
        </div>

        {/* 시간표 - 스크롤 가능 */}
        <div 
          ref={contentRef}
          className="flex-1 overflow-y-auto px-4"
          style={{
            overscrollBehavior: 'contain',
            paddingBottom: 'calc(140px + env(safe-area-inset-bottom))'
          }}
        >
          {renderTimetable()}
        </div>

        {/* 다음 버스 정보 카드 - 하단 플로팅 */}
        <NextBusCard 
          busNumber={data.busNumber}
          minutesUntil={nextBus.minutesUntil}
          time={nextBus.time}
          isDarkMode={isDarkMode}
          isPWA={true}
        />
      </div>
    </div>
  )
}

