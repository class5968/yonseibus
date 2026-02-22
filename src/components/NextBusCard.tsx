interface NextBusCardProps {
  busNumber: string
  minutesUntil: number | null
  time: string | null
  fixed?: boolean
  isDarkMode?: boolean
  isPWA?: boolean
}

export function NextBusCard({ busNumber, minutesUntil, time, fixed = false, isDarkMode = false, isPWA = false }: NextBusCardProps) {
  const gradientBg = isDarkMode
    ? 'linear-gradient(180deg, rgba(18, 18, 18, 0) 0%, rgba(18, 18, 18, 0.64) 100%)'
    : 'linear-gradient(180deg, rgba(247, 247, 249, 0) 0%, rgba(247, 247, 249, 0.64) 100%)'

  return (
    <div
      className={`${fixed ? 'fixed' : 'absolute'} bottom-0 left-0 right-0`}
      style={{
        pointerEvents: 'none',
        ...(fixed && { maxWidth: '480px', margin: '0 auto' })
      }}
    >
      {/* 카드 */}
      <div 
        className="relative p-3"
        style={{
          paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom))',
          zIndex: 1
        }}
      >
        {/* 블러 배경 레이어 - PWA 모드에서만 표시, 카드 뒤에만 */}
        {isPWA && (
          <div
            className="absolute left-0 right-0 bottom-0"
            style={{
              top: '50%',
              background: gradientBg,
              backdropFilter: 'blur(4px)',
              WebkitBackdropFilter: 'blur(4px)',
              zIndex: -1
            }}
          />
        )}
        
        <div
          className="border border-[#D1D1D6] dark:border-[#3A3A3C] rounded-lg p-4 shadow-[0px_2px_8px_0px_rgba(0,0,0,0.12)] relative"
          style={{ 
            pointerEvents: 'auto', 
            zIndex: 2,
            backgroundColor: isDarkMode ? 'rgba(28, 28, 30, 0.64)' : 'rgba(255, 255, 255, 0.64)',
            backdropFilter: 'blur(50px)',
            WebkitBackdropFilter: 'blur(50px)'
          }}
        >
          <div className="flex flex-col gap-0">
            <span className="text-xs font-semibold leading-[20px] text-black/50 dark:text-white/50">
              원주 버스 {busNumber}
            </span>
            <span className="text-2xl font-semibold leading-[30px] text-[#113972] dark:text-white">
              {minutesUntil !== null ? `${minutesUntil}분 후` : '-'}
            </span>
            <span className="text-xs font-semibold leading-[20px] text-[#113972] dark:text-white">
              {time || '-'}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
