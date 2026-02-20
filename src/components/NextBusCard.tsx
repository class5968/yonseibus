interface NextBusCardProps {
  busNumber: string
  minutesUntil: number | null
  time: string | null
  fixed?: boolean
  isDarkMode?: boolean
}

export function NextBusCard({ busNumber, minutesUntil, time, fixed = false, isDarkMode = false }: NextBusCardProps) {
  const gradientBg = isDarkMode 
    ? 'linear-gradient(180deg, rgba(26, 26, 26, 0) 0%, rgba(26, 26, 26, 0.64) 100%)'
    : 'linear-gradient(180deg, rgba(247, 247, 249, 0) 0%, rgba(247, 247, 249, 0.64) 100%)'
  
  return (
    <div 
      className={`${fixed ? 'fixed' : 'absolute'} bottom-0 left-0 right-0 p-3`}
      style={{
        paddingBottom: 'calc(0.75rem + env(safe-area-inset-bottom))',
        background: gradientBg,
        backdropFilter: 'blur(4px)',
        WebkitBackdropFilter: 'blur(4px)',
        pointerEvents: 'none',
        ...(fixed && { maxWidth: '480px', margin: '0 auto' })
      }}
    >
      <div 
        className="bg-white dark:bg-[#2C2C2E] border border-[#D1D1D6] dark:border-[#3A3A3C] rounded-lg p-4 backdrop-blur-[50px] shadow-[0px_2px_8px_0px_rgba(0,0,0,0.12)]"
        style={{ pointerEvents: 'auto' }}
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
  )
}
