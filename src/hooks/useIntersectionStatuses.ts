import { useEffect, useMemo, useRef, useState } from 'react'
import { getTrafficStatus, type TrafficStatus } from '../api/traffic'
import { useInterval } from './useInterval'
import { HttpError } from '../api/http'
import { getDemoMode } from './demoMode'

type IntersectionSnapshot = {
  id: number
  status: TrafficStatus | null
  isOnline: boolean
  isSimulated: boolean
  lastUpdatedAt: number | null
}

type Result = {
  snapshots: IntersectionSnapshot[]
  anyOffline: boolean
}

export function useIntersectionStatuses(intersectionIds: number[]): Result {
  const [snapshots, setSnapshots] = useState<IntersectionSnapshot[]>(() =>
    intersectionIds.map((id) => ({ id, status: null, isOnline: true, isSimulated: false, lastUpdatedAt: null })),
  )

  const idsKey = intersectionIds.join(',')
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    setSnapshots(intersectionIds.map((id) => ({ id, status: null, isOnline: true, isSimulated: false, lastUpdatedAt: null })))
  }, [idsKey, intersectionIds])

  const fetchAll = async () => {
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    if (getDemoMode()) {
      const results = intersectionIds.map((id) => {
        const status = simulateTrafficStatus(id)
        return { id, status, isOnline: true, isSimulated: true, lastUpdatedAt: Date.now() } as IntersectionSnapshot
      })

      if (controller.signal.aborted) return
      setSnapshots(results)
      return
    }

    const results = await Promise.all(
      intersectionIds.map(async (id) => {
        try {
          const status = await getTrafficStatus(id, controller.signal)
          return { id, status, isOnline: true, isSimulated: false, lastUpdatedAt: Date.now() } as IntersectionSnapshot
        } catch (e) {
          if (e instanceof HttpError && e.status === 404) {
            const status = simulateTrafficStatus(id)
            return { id, status, isOnline: true, isSimulated: true, lastUpdatedAt: Date.now() } as IntersectionSnapshot
          }

          return { id, status: null, isOnline: false, isSimulated: false, lastUpdatedAt: null } as IntersectionSnapshot
        }
      }),
    )

    if (controller.signal.aborted) return
    setSnapshots(results)
  }

  useEffect(() => {
    void fetchAll()
    return () => abortRef.current?.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsKey])

  useInterval(() => {
    void fetchAll()
  }, 1000)

  return useMemo(() => {
    const anyOffline = snapshots.some((s) => !s.isOnline)
    return { snapshots, anyOffline }
  }, [snapshots])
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
