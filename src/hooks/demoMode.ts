import { useEffect, useMemo, useState } from 'react'

const KEY = 'cc_demo_mode'

export function getDemoMode(): boolean {
  try {
    return window.localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

export function setDemoMode(next: boolean) {
  try {
    window.localStorage.setItem(KEY, next ? '1' : '0')
  } catch {
    // ignore
  }
  window.dispatchEvent(new Event('cc:demo-mode'))
}

export function useDemoMode() {
  const [enabled, setEnabled] = useState<boolean>(() => getDemoMode())

  useEffect(() => {
    const onStorage = () => setEnabled(getDemoMode())
    window.addEventListener('storage', onStorage)
    window.addEventListener('cc:demo-mode', onStorage)
    return () => {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('cc:demo-mode', onStorage)
    }
  }, [])

  return useMemo(
    () => ({
      enabled,
      setEnabled: (next: boolean) => setDemoMode(next),
      toggle: () => setDemoMode(!getDemoMode()),
    }),
    [enabled],
  )
}
