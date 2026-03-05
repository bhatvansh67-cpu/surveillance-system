import { useEffect, useMemo, useRef, useState } from 'react'
import { getTrafficStatus, type TrafficStatus } from '../api/traffic'
import { useInterval } from './useInterval'
import { HttpError } from '../api/http'
import { getDemoMode } from './demoMode'

type Result = {
  status: TrafficStatus | null
  isOnline: boolean
  isSimulated: boolean
  lastUpdatedAt: number | null
  error: string | null
}

export function useTrafficStatus(intersectionId: number): Result {
  const [status, setStatus] = useState<TrafficStatus | null>(null)
  const [isOnline, setIsOnline] = useState(true)
  const [isSimulated, setIsSimulated] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdatedAt, setLastUpdatedAt] = useState<number | null>(null)

  const abortRef = useRef<AbortController | null>(null)

  const fetchOnce = async () => {
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    try {
      if (getDemoMode()) {
        const simulated = simulateTrafficStatus(intersectionId)
        setStatus(simulated)
        setIsOnline(true)
        setIsSimulated(true)
        setError(null)
        setLastUpdatedAt(Date.now())
        return
      }

      const next = await getTrafficStatus(intersectionId, controller.signal)
      setStatus(next)
      setIsOnline(true)
      setIsSimulated(false)
      setError(null)
      setLastUpdatedAt(Date.now())
    } catch (e) {
      if (controller.signal.aborted) return

      if (e instanceof HttpError && e.status === 404) {
        const simulated = simulateTrafficStatus(intersectionId)
        setStatus(simulated)
        setIsOnline(true)
        setIsSimulated(true)
        setError(null)
        setLastUpdatedAt(Date.now())
        return
      }

      setIsOnline(false)
      setIsSimulated(false)
      setError(e instanceof Error ? e.message : 'Unknown error')
    }
  }

  useEffect(() => {
    fetchOnce()
    return () => abortRef.current?.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [intersectionId])

  useInterval(() => {
    void fetchOnce()
  }, 1000)

  return useMemo(
    () => ({ status, isOnline, isSimulated, lastUpdatedAt, error }),
    [status, isOnline, isSimulated, lastUpdatedAt, error],
  )
}

function simulateTrafficStatus(intersectionId: number): TrafficStatus {
  const t = Date.now() / 1000
  const seed = (intersectionId % 97) + 1

  const n = Math.round(18 + 14 * wave(t, seed + 1))
  const s = Math.round(14 + 12 * wave(t * 0.9, seed + 2))
  const e = Math.round(22 + 18 * wave(t * 1.1, seed + 3))
  const w = Math.round(12 + 10 * wave(t * 0.8, seed + 4))

  const lanes = [
    { lane: 'N' as const, v: n },
    { lane: 'S' as const, v: s },
    { lane: 'E' as const, v: e },
    { lane: 'W' as const, v: w },
  ]
  lanes.sort((a, b) => b.v - a.v)

  const cycle = 52
  const phaseWindow = ((t + seed) % cycle) / cycle

  let phase: TrafficStatus['phase'] = 'GREEN'
  if (phaseWindow > 0.76 && phaseWindow <= 0.86) phase = 'YELLOW'
  if (phaseWindow > 0.86) phase = 'RED'

  const remaining_time = Math.max(0, Math.round((1 - phaseWindow) * cycle))
  const active_lane = lanes[0].lane

  return {
    counts: { N: n, S: s, E: e, W: w },
    active_lane,
    phase,
    remaining_time,
    vehicle_count: lanes[0].v,
  }
}

function wave(t: number, seed: number) {
  return (Math.sin(t / (3.2 + (seed % 7) * 0.15) + seed) + 1) / 2
}
