import { useEffect, useRef, useState } from 'react'

interface PrivacyModalProps {
  onClose: () => void
}

export function PrivacyModal({ onClose }: PrivacyModalProps) {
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
        className="w-full max-w-[480px] h-[90vh] bg-[#F7F7F9] dark:bg-[#1A1A1A] rounded-t-[20px] flex flex-col relative"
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
            <h1 className="text-[20px] font-semibold leading-[1.19] text-[#113972] dark:text-white">개인정보 처리방침</h1>
          </div>
        </div>

        {/* 컨텐츠 */}
        <div
          ref={contentRef}
          className="flex-1 overflow-y-auto px-4 pb-8 modal-scrollable"
          style={{
            overscrollBehavior: 'contain',
            paddingBottom: 'calc(32px + env(safe-area-inset-bottom))'
          }}
        >
          <PrivacyContent />
        </div>
      </div>
    </div>
  )
}

function PrivacyContent() {
  return (
    <div className="text-[14px] font-semibold leading-[1.19] space-y-4 text-black dark:text-white">
      <p>
        ㅇㅅㅂㅅ(연세버스, 이하 "서비스")는 「개인정보 보호법」 등 관련 법령을 준수하며,
        이용자의 개인정보를 보호하기 위하여 다음과 같이 개인정보 처리방침을 수립·공개합니다.
      </p>

      <div>
        <h2 className="mb-2">1. 수집하는 개인정보 항목</h2>
        <p className="mb-2">
          서비스는 별도의 회원가입 절차 없이 이용 가능하며, 이름, 연락처 등 식별 가능한 개인정보를 직접 수집하지 않습니다.
        </p>
        <p className="mb-2">
          다만, 서비스 이용 과정에서 서비스 개선 및 통계 분석을 위해 아래와 같은 정보가 자동 생성되어 수집될 수 있습니다.
        </p>
        <ul className="list-none space-y-1 ml-0 text-gray-600 dark:text-gray-300">
          <li>- 기기 정보 (OS, 브라우저 종류, 화면 크기 등)</li>
          <li>- 서비스 이용 기록 (접속 시간, 방문 페이지, 클릭 로그 등)</li>
          <li>- 접속 국가 및 도시 정보 (IP 주소를 기반으로 하며, IP 자체는 익명화 처리됨)</li>
        </ul>
      </div>

      <div>
        <h2 className="mb-2">2. 개인정보의 수집 및 이용 목적</h2>
        <p className="mb-2">수집된 정보는 다음 목적을 위해 사용됩니다.</p>
        <ul className="list-none space-y-1 ml-0">
          <li>- 서비스 품질 개선 및 오류 분석</li>
          <li>- 이용자 통계 분석 및 서비스 최적화</li>
          <li>- 접속 보안 및 부정 이용 방지</li>
        </ul>
      </div>

      <div>
        <h2 className="mb-2">3. 개인정보의 처리 및 보관 기간</h2>
        <p className="mb-2">서비스는 직접적으로 개인정보를 서버에 저장하지 않습니다.</p>
        <p className="mb-2">
          구글 애널리틱스를 통해 수집된 데이터는 Google 서버에 저장되며,
          Google의 개인정보 처리방침에 따릅니다.
        </p>
        <p>서비스 자체에서 별도의 개인정보를 장기간 보관하지 않습니다.</p>
      </div>

      <div>
        <h2 className="mb-2">4. 외부 분석 도구의 활용 (Google Analytics)</h2>
        <p className="mb-2">
          서비스는 이용자의 서비스 이용 행태를 분석하여 품질을 개선하기 위해 Google Analytics를 사용합니다.
        </p>
        <ul className="list-none space-y-1 ml-0 text-gray-600 dark:text-gray-300">
          <li>- 서비스 분석 주체: Google LLC</li>
          <li>- 분석 내용: 방문 횟수, 머문 시간, 페이지 뷰 등 행태 정보</li>
          <li>- 기술적 조치: IP 익명화 기능을 적용하여 개인 식별을 방지하고 있습니다.</li>
        </ul>
      </div>

      <div>
        <h2 className="mb-2">5. 이용자의 권리와 행사 방법</h2>
        <p className="mb-2">이용자는 언제든지 자신의 개인정보(쿠키 등) 수집을 거부할 수 있습니다.</p>
        <ul className="list-none space-y-1 ml-0 text-gray-600 dark:text-gray-300">
          <li>- 브라우저 설정을 통한 쿠키 차단</li>
          <li>- Google Analytics 차단 브라우저 부가 기능 설치</li>
          <li>- 개인정보 관련 문의는 하단의 보호책임자 이메일로 연락 주시기 바랍니다.</li>
        </ul>
      </div>

      <div>
        <h2 className="mb-2">6. 개인정보의 안전성 확보 조치</h2>
        <p className="mb-2">
          서비스는 직접 개인정보를 저장하지 않으며, 통계 분석 도구(Google Analytics)의
          안전 조치에 따릅니다.
        </p>
        <p>IP 익명화(Anonymize IP) 기능을 활성화하여 개인 식별 위험을 최소화할 수 있습니다.</p>
      </div>

      <div>
        <h2 className="mb-2">7. 개인정보 보호책임자</h2>
        <ul className="list-none space-y-1 ml-0">
          <li>이름: 엄지환</li>
          <li>이메일: <a href='mailto:yonseibus@bainble.kr' className="text-[#113972] dark:text-[#4A90E2] hover:underline">yonseibus@bainble.kr</a></li>
          <li>문의 사항은 이메일로 접수해 주시면 답변드리겠습니다.</li>
        </ul>
      </div>

      <div>
        <h2 className="mb-2">8. 개인정보 처리방침 변경</h2>
        <p className="mb-2">
          본 개인정보 처리방침은 법령·정책의 변경이나 서비스 운영 방침에 따라
          개정될 수 있으며, 변경 시 서비스 공지사항을 통해 안내합니다.
        </p>
        <p>시행일자: 2026.03.01.</p>
      </div>
    </div>
  )
}
