import { useEffect } from 'react'

export function useScrollable(enabled: boolean = true) {
  useEffect(() => {
    if (enabled) {
      document.body.classList.add('allow-scroll')
    }
    
    return () => {
      if (enabled) {
        document.body.classList.remove('allow-scroll')
      }
    }
  }, [enabled])
}
