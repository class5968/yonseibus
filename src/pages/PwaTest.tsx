import { useState } from 'react'
import { BusInfoModal } from '../components/BusInfoModal'

function PwaTest() {
  const [selectedBus, setSelectedBus] = useState<string | null>(null)

  return (
    <div className="min-h-screen flex flex-col justify-end items-center relative overflow-hidden" style={{
      paddingTop: 'env(safe-area-inset-top)'
    }}>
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
      <div className="relative z-10 w-full flex flex-col justify-end items-center min-h-screen">
        {/* 헤더 */}
        <div className="flex-1 flex items-start justify-start w-full max-w-[480px] p-4" style={{
          paddingTop: 'max(1rem, env(safe-area-inset-top))'
        }}>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-sm overflow-hidden shadow-sm">
              <img
                src="/resources/images/logo.png"
                alt="logo"
                className="w-full h-full object-cover"
              />
            </div>
            <h1 className="text-xl font-semibold text-[#D1D1D6]">
              YONSEIBUS
            </h1>
          </div>
        </div>

        {/* 개인정보처리방침 링크 */}
        <div className="w-full max-w-[480px] h-10 flex items-center justify-center">
          <span className="text-xs font-semibold text-white/64">
            PWA 테스트 페이지
          </span>
        </div>

        {/* 버스 카드 리스트 */}
        <div className="w-full max-w-[480px] bg-[#F7F7F9] dark:bg-[#121212] rounded-t-[20px]" style={{
          paddingTop: '0.75rem',
          paddingLeft: '0.75rem',
          paddingRight: '0.75rem',
          paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom))'
        }}>
          <div className="flex flex-row gap-2">
            {/* 30번 버스 */}
            <button onClick={() => setSelectedBus('30')} className="flex-1">
              <div className="flex flex-row items-center justify-end bg-white/64 dark:bg-[rgba(28,28,30,0.64)] border border-[#D1D1D6] dark:border-[#3A3A3C] rounded-lg pl-4 pr-2 py-4 backdrop-blur-[16px] shadow-[0px_1px_4px_0px_rgba(0,0,0,0.12)] hover:bg-white/80 dark:hover:bg-[rgba(28,28,30,0.8)] transition-colors">
                <div className="flex flex-col flex-1 gap-0">
                  <span className="text-[12px] font-semibold leading-[20px] text-black/50 dark:text-white/50">
                    원주 버스 30
                  </span>
                  <span className="text-2xl font-semibold leading-[30px] text-[#113972] dark:text-white">
                    3분 후
                  </span>
                  <span className="text-xs font-semibold leading-[20px] text-[#113972] dark:text-white">
                    12:45
                  </span>
                </div>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="flex-shrink-0">
                  <path d="M8.43 6.43L14.98 12L8.43 17.57" stroke="currentColor" strokeWidth="2" className="text-[#113972] dark:text-white"/>
                </svg>
              </div>
            </button>

            {/* 34번 버스 */}
            <button onClick={() => setSelectedBus('34')} className="flex-1">
              <div className="flex flex-row items-center justify-end bg-white/64 dark:bg-[rgba(28,28,30,0.64)] border border-[#D1D1D6] dark:border-[#3A3A3C] rounded-lg pl-4 pr-2 py-4 backdrop-blur-[16px] shadow-[0px_1px_4px_0px_rgba(0,0,0,0.12)] hover:bg-white/80 dark:hover:bg-[rgba(28,28,30,0.8)] transition-colors">
                <div className="flex flex-col flex-1 gap-0">
                  <span className="text-[12px] font-semibold leading-[20px] text-black/50 dark:text-white/50">
                    원주 버스 34
                  </span>
                  <span className="text-2xl font-semibold leading-[30px] text-[#113972] dark:text-white">
                    3분 후
                  </span>
                  <span className="text-xs font-semibold leading-[20px] text-[#113972] dark:text-white">
                    12:45
                  </span>
                </div>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="flex-shrink-0">
                  <path d="M8.43 6.43L14.98 12L8.43 17.57" stroke="currentColor" strokeWidth="2" className="text-[#113972] dark:text-white"/>
                </svg>
              </div>
            </button>

            {/* 34-1번 버스 */}
            <button onClick={() => setSelectedBus('34-1')} className="flex-1">
              <div className="flex flex-row items-center justify-end bg-white/64 dark:bg-[rgba(28,28,30,0.64)] border border-[#D1D1D6] dark:border-[#3A3A3C] rounded-lg pl-4 pr-2 py-4 backdrop-blur-[16px] shadow-[0px_1px_4px_0px_rgba(0,0,0,0.12)] hover:bg-white/80 dark:hover:bg-[rgba(28,28,30,0.8)] transition-colors">
                <div className="flex flex-col flex-1 gap-0">
                  <span className="text-[12px] font-semibold leading-[20px] text-black/50 dark:text-white/50 -mr-[10px]">
                    원주 버스 34-1
                  </span>
                  <span className="text-2xl font-semibold leading-[30px] text-[#113972] dark:text-white">
                    3분 후
                  </span>
                  <span className="text-xs font-semibold leading-[20px] text-[#113972] dark:text-white">
                    12:45
                  </span>
                </div>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="flex-shrink-0">
                  <path d="M8.43 6.43L14.98 12L8.43 17.57" stroke="currentColor" strokeWidth="2" className="text-[#113972] dark:text-white"/>
                </svg>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* 모달 */}
      {selectedBus && (
        <BusInfoModal
          busNumber={selectedBus}
          onClose={() => setSelectedBus(null)}
        />
      )}
    </div>
  )
}

export default PwaTest
