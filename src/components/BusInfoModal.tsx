import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'

interface BusInfoModalProps {
  busNumber: string
  busName: string
  minutesUntil: number | null
  time: string | null
  onClose: () => void
}

export function BusInfoModal({ busNumber, busName, minutesUntil, time, onClose }: BusInfoModalProps) {
  const navigate = useNavigate()
  const modalRef = useRef<HTMLDivElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [startY, setStartY] = useState(0)
  const [startX, setStartX] = useState(0)
  const [currentY, setCurrentY] = useState(0)
  const [translateY, setTranslateY] = useState(0)

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsDragging(true)
    setStartY(e.touches[0].clientY)
    setStartX(e.touches[0].clientX)
    setCurrentY(e.touches[0].clientY)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return
    
    const touch = e.touches[0]
    const deltaY = touch.clientY - startY
    const deltaX = Math.abs(touch.clientX - startX)
    
    // 수평 스와이프가 수직 스와이프보다 크면 무시 (왼쪽 모서리 스와이프 방지)
    if (deltaX > Math.abs(deltaY)) {
      return
    }
    
    // 아래로만 드래그 가능
    if (deltaY > 0) {
      setCurrentY(touch.clientY)
      setTranslateY(deltaY)
      
      // 브라우저 기본 스크롤 방지
      e.preventDefault()
    }
  }

  const handleTouchEnd = () => {
    if (!isDragging) return
    
    setIsDragging(false)
    
    // 100px 이상 드래그하면 닫기
    if (translateY > 100) {
      onClose()
    } else {
      // 원위치
      setTranslateY(0)
    }
  }

  const handleCardClick = () => {
    navigate(`/bus/${busNumber}`)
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

  return (
    <div 
      className="fixed inset-0 z-50 flex items-end justify-center pointer-events-none"
      style={{
        paddingBottom: 'env(safe-area-inset-bottom)'
      }}
    >
      <div
        ref={modalRef}
        className="w-full max-w-[480px] pointer-events-auto"
        style={{
          background: 'linear-gradient(180deg, rgba(247, 247, 249, 0) 0%, rgba(247, 247, 249, 0.64) 100%)',
          backdropFilter: 'blur(4px)',
          borderRadius: '16px 16px 0 0',
          transform: `translateY(${translateY}px)`,
          transition: isDragging ? 'none' : 'transform 0.3s ease-out',
          touchAction: 'none'
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div className="p-3">
          <div
            onClick={handleCardClick}
            className="bg-white/64 dark:bg-[rgba(28,28,30,0.64)] border border-[#D1D1D6] dark:border-[#3A3A3C] rounded-lg p-4 backdrop-blur-[50px] shadow-[0px_2px_8px_0px_rgba(0,0,0,0.12)] cursor-pointer active:scale-[0.98] transition-transform"
          >
            <div className="flex flex-col gap-0">
              <span className="text-xs font-semibold leading-5 text-black/50 dark:text-white/50">
                {busName}
              </span>
              <span className="text-2xl font-semibold leading-[30px] text-[#113972] dark:text-white">
                {minutesUntil !== null ? `${minutesUntil}분 후` : '없음'}
              </span>
              <span className="text-xs font-semibold leading-5 text-[#113972] dark:text-white">
                {time || '-'}
              </span>
            </div>
          </div>
        </div>

        {/* Home Indicator */}
        <div className="flex justify-center items-center h-[21px]">
          <div className="w-[139px] h-[5px] bg-black dark:bg-white rounded-full" />
        </div>
      </div>
    </div>
  )
}
