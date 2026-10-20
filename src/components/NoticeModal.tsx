import { useEffect, useRef, useState } from 'react'

interface NoticeModalProps {
  onClose: () => void
  onDismissForever: () => void
}

export function NoticeModal({ onClose, onDismissForever }: NoticeModalProps) {
  const modalRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [startY, setStartY] = useState(0)
  const [startX, setStartX] = useState(0)
  const [translateY, setTranslateY] = useState(0)
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    requestAnimationFrame(() => {
      setIsVisible(true)
    })
  }, [])

  const handleTouchStart = (e: React.TouchEvent) => {
    if (contentRef.current && contentRef.current.contains(e.target as Node)) {
      const scrollTop = contentRef.current.scrollTop
      if (scrollTop > 0) return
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
    if (deltaX > Math.abs(deltaY)) return
    if (deltaY > 0) {
      setTranslateY(deltaY)
      e.preventDefault()
    }
  }

  const handleTouchEnd = () => {
    if (!isDragging) return
    setIsDragging(false)
    if (translateY > 150) {
      onClose()
    } else {
      setTranslateY(0)
    }
  }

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
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 transition-opacity duration-300"
      style={{ opacity: isVisible ? 1 : 0 }}
    >
      <div
        ref={modalRef}
        className="w-full max-w-[480px] max-h-[85vh] bg-[#F7F7F9] dark:bg-[#1A1A1A] rounded-t-[20px] flex flex-col relative"
        style={{
          transform: `translateY(${isVisible ? translateY : window.innerHeight}px)`,
          transition: isDragging ? 'none' : 'transform 0.3s ease-out',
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
            <div className="w-8 h-8 rounded-[2px] overflow-hidden shadow-sm">
              <img src="/resources/images/logo.png" alt="logo" className="w-full h-full object-cover" />
            </div>
            <h1 className="text-[20px] font-semibold leading-[1.19] text-[#113972] dark:text-white">공지사항</h1>
          </div>
        </div>

        {/* 컨텐츠 */}
        <div
          ref={contentRef}
          className="flex-1 overflow-y-auto px-4 modal-scrollable"
          style={{ overscrollBehavior: 'contain' }}
        >
          <NoticeContent />
        </div>

        {/* 하단 버튼 */}
        <div
          className="flex-shrink-0 flex gap-2 px-4 pt-3"
          style={{ paddingBottom: 'calc(16px + env(safe-area-inset-bottom))' }}
        >
          <button
            onClick={onDismissForever}
            className="flex-1 h-11 rounded-lg bg-black/5 dark:bg-white/10 text-sm font-semibold text-black/50 dark:text-white/50 active:bg-black/10 dark:active:bg-white/20 transition-colors"
          >
            다시 보지 않기
          </button>
          <button
            onClick={onClose}
            className="flex-1 h-11 rounded-lg bg-[#113972] dark:bg-[#4A90E2] text-sm font-semibold text-white active:opacity-80 transition-opacity"
          >
            확인
          </button>
        </div>
      </div>
    </div>
  )
}

function NoticeContent() {
  return (
    <div className="text-[14px] font-semibold leading-[1.5] space-y-4 text-black dark:text-white">
      <h2 className="text-[15px] leading-[1.4]">
        액화수소생산시설 대정비 기간 시내버스 4개 노선 일부 조정 운행
      </h2>

      <p className="text-black/70 dark:text-white/70">
        장양리 액화수소충전소에 수소연료 공급 중인 SK인천석유화학 공장 대정비에 따라,
        수소전기버스의 연료 충전이 일부 제한되어 4개 시내버스 노선 회차를 일부 조정 운행하오니,
        시내버스 이용에 참고하시기 바랍니다.
      </p>

      <div className="h-px bg-[#D1D1D6] dark:bg-[#3A3A3C] rounded-full" />

      <div className="space-y-3">
        <div>
          <p>□ 기 간 : 2026. 10. 12.（월） ~ 11. 19.（목）[39일]</p>
          <p className="text-black/50 dark:text-white/50 text-[13px] mt-1 ml-3">
            ※ 2026. 11. 20.（금）부터 정상운행 예정으로 일정변동시 별도 공지
          </p>
        </div>

        <div>
          <p>□ 대상노선 : 30번, 90번, 34번（평일）, 34-1번（평일）</p>
          <p className="text-black/50 dark:text-white/50 text-[13px] mt-1 ml-3">
            ※ 34번, 34-1번 방학·휴일시간표는 변경없이 운행
          </p>
          <p className="text-black/50 dark:text-white/50 text-[13px] mt-1 ml-3">
            ※ 출·퇴근, 등·하교시간 정상 운행
          </p>
        </div>

        <div>
          <p>□ 노선별 운행시간 : 각 노선 시간표에서 취소선으로 표시된 시간은 미운행합니다.</p>
        </div>
      </div>
    </div>
  )
}
