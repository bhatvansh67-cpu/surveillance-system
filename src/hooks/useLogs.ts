import { useCallback, useMemo, useRef, useState } from 'react'

export type LogLevel = 'info' | 'warn' | 'error'

export type LogLine = {
  id: string
  ts: number
  level: LogLevel
  message: string
}

function uid() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export function useLogs(maxLines = 250) {
  const [lines, setLines] = useState<LogLine[]>([])
  const lastRef = useRef<{ key: string; ts: number } | null>(null)

  const append = useCallback(
    (message: string, level: LogLevel = 'info', dedupeKey?: string) => {
      const now = Date.now()

      if (dedupeKey) {
        const last = lastRef.current
        if (last && last.key === dedupeKey && now - last.ts < 900) return
        lastRef.current = { key: dedupeKey, ts: now }
      }

      setLines((prev) => {
        const next = [...prev, { id: uid(), ts: now, level, message }]
        if (next.length <= maxLines) return next
        return next.slice(next.length - maxLines)
      })
    },
    [maxLines],
  )

  return useMemo(() => ({ lines, append }), [lines, append])
}
