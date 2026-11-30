import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useScrollable } from '../hooks/useScrollable'
import { NextBusCard } from '../components/NextBusCard'

interface TimetableData {
  busNumber: string
  busName: string
  route: {
    from: string
    to: string
    via?: string
  }
  travelTime: {
    train: string
    bus: string
  }
  notification: string
  lastUpdated: string
  schedule?: {
    weekday: string[]
    weekend: string[]
  }
  timetable: any
}

interface TimeRow {
  hour: string
  times: string[]
}

interface NextBusInfo {
  minutesUntil: number | null
  time: string | null
}

function BusTimetable() {
  useScrollable()
  const { busNumber } = useParams<{ busNumber: string }>()
  const [data, setData] = useState<TimetableData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isDarkMode, setIsDarkMode] = useState(false)
  const [isPWA, setIsPWA] = useState(false)
  const [nextBus, setNextBus] = useState<NextBusInfo>({ minutesUntil: null, time: null })

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    setIsDarkMode(mediaQuery.matches)

    const handler = (e: MediaQueryListEvent) => setIsDarkMode(e.matches)
    mediaQuery.addEventListener('change', handler)

    const isStandalone = window.matchMedia('(display-mode: standalone)').matches
    setIsPWA(isStandalone)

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
        setError(null)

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
        setError(err instanceof Error ? err.message : '알 수 없는 오류가 발생했습니다')
      } finally {
        setLoading(false)
      }
    }

    if (busNumber) {
      fetchTimetable()
      const interval = setInterval(fetchTimetable, 60000)
      return () => clearInterval(interval)
    }
  }, [busNumber])

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F7F9] dark:bg-[#121212] flex items-center justify-center">
        <div className="text-lg text-black/50 dark:text-white/50">로딩 중...</div>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-[#F7F7F9] dark:bg-[#121212] flex items-center justify-center">
        <div className="text-center">
          <div className="text-lg text-red-600 dark:text-red-400 mb-4">{error || '데이터를 불러올 수 없습니다'}</div>
          <Link to="/" className="text-[#113972] dark:text-[#4A90E2] hover:underline">
            홈으로 돌아가기
          </Link>
        </div>
      </div>
    )
  }

  const renderTimetable = () => {
    const timetable = data.timetable

    if (busNumber === '30') {
      const stations = ['yonseiUniv', 'jangyangri']
      const stationNames = ['연세대발', '장양리발']

      const allHours = new Set<string>()
      stations.forEach(station => {
        timetable[station].forEach((item: TimeRow) => {
          allHours.add(item.hour)
        })
      })
      const sortedHours = Array.from(allHours).sort()

      return (
        <div className="bg-white dark:bg-[#2C2C2E] border border-[#D1D1D6] dark:border-[#3A3A3C] rounded-lg p-2 overflow-x-auto">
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
            const yonseiTimes = timetable.yonseiUniv.find((item: TimeRow) => item.hour === hour)?.times || []
            const jangyangriTimes = timetable.jangyangri.find((item: TimeRow) => item.hour === hour)?.times || []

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

    if (busNumber === '34') {
      const weekdayData = timetable.weekday
      const stations = ['yonseiUniv', 'jangyangri']
      const stationNames = ['연세대발', '장양리발']

      const allHours = new Set<string>()
      stations.forEach(station => {
        weekdayData[station].forEach((item: TimeRow) => {
          allHours.add(item.hour)
        })
      })
      const sortedHours = Array.from(allHours).sort()

      return (
        <div className="bg-white dark:bg-[#2C2C2E] border border-[#D1D1D6] dark:border-[#3A3A3C] rounded-lg p-2 overflow-x-auto">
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
            const yonseiTimes = weekdayData.yonseiUniv.find((item: TimeRow) => item.hour === hour)?.times || []
            const jangyangriTimes = weekdayData.jangyangri.find((item: TimeRow) => item.hour === hour)?.times || []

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

    if (busNumber === '34-1') {
      const weekdayData = timetable.weekday
      const stations = ['hoechon', 'studentHall', 'jangyangri']
      const stationNames = ['회촌', '학생회관', '장양리발']

      const allHours = new Set<string>()
      stations.forEach(station => {
        weekdayData[station].forEach((item: TimeRow) => {
          allHours.add(item.hour)
        })
      })
      const sortedHours = Array.from(allHours).sort()

      return (
        <div className="bg-white dark:bg-[#2C2C2E] border border-[#D1D1D6] dark:border-[#3A3A3C] rounded-lg p-2 overflow-x-auto">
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
            const hoechonTimes = weekdayData.hoechon.find((item: TimeRow) => item.hour === hour)?.times || []
            const studentHallTimes = weekdayData.studentHall.find((item: TimeRow) => item.hour === hour)?.times || []
            const jangyangriTimes = weekdayData.jangyangri.find((item: TimeRow) => item.hour === hour)?.times || []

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

  return (
    <div className="min-h-screen bg-[#F7F7F9] dark:bg-[#121212] flex flex-col relative">
      <div className="flex-1 flex flex-col items-center w-full max-w-[480px] mx-auto">
        {/* 헤더 */}
        <div className="w-full flex justify-between items-center p-[8px]">
          {isPWA ? (
            <div className="flex-1 flex items-start justify-start w-full max-w-[480px]">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-[2px] overflow-hidden shadow-sm cursor-pointer">
                  <img
                    src="/resources/images/logo.png"
                    alt="logo"
                    className="w-full h-full object-cover"
                  />
                </div>
                <h1 className="text-xl font-semibold text-[#D1D1D6] cursor-pointer">
                  <span className="text-black/50 dark:text-white/50">원주 버스 </span>
                  <span className="text-[#113972] dark:text-white">{data.busNumber}</span>
                </h1>
              </div>
            </div>

          ) : (
            <Link to="/" className="flex items-center gap-[8px] p-[8px] hover:opacity-80 transition-opacity">
              <div className="flex-1 flex items-start justify-start w-full max-w-[480px]">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-[2px] overflow-hidden shadow-sm cursor-pointer">
                    <img
                      src="/resources/images/logo.png"
                      alt="logo"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <h1 className="text-xl font-semibold text-[#D1D1D6] cursor-pointer">
                    <span className="text-black/50 dark:text-white/50">원주 버스 </span>
                    <span className="text-[#113972] dark:text-white">{data.busNumber}</span>
                  </h1>
                </div>
              </div>
            </Link>
          )}
          <div className="flex items-end gap-[16px] px-[8px] pt-[4px]">
            <div className="flex flex-col">
              <img
                src={`/resources/images/subway_${isDarkMode ? 'white' : 'blue'}.svg`}
                alt="지하철"
                width="24"
                height="24"
              />
              <span className="text-xs font-semibold leading-[20px] text-black/50 dark:text-white/50">{data.travelTime.train}</span>
            </div>
            <div className="flex flex-col">
              <img
                src={`/resources/images/bus_${isDarkMode ? 'white' : 'blue'}.svg`}
                alt="버스"
                width="24"
                height="24"
              />
              <span className="text-xs font-semibold leading-[20px] text-black/50 dark:text-white/50">{data.travelTime.bus}</span>
            </div>
          </div>
        </div>

        {/* 시간표 */}
        <div className="w-full px-4" style={{
          paddingBottom: 'calc(140px + env(safe-area-inset-bottom))'
        }}>
          {renderTimetable()}
        </div>
      </div>

      {/* 다음 버스 정보 카드 - 하단 플로팅 */}
      {data && (
        <NextBusCard
          busNumber={data.busNumber}
          minutesUntil={nextBus.minutesUntil}
          time={nextBus.time}
          fixed={true}
          isDarkMode={isDarkMode}
          isPWA={isPWA}
        />
      )}
    </div>
  )
}

export default BusTimetable;