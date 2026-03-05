import { useEffect, useMemo, useState } from 'react'
import { getTrafficStatus } from '../api/traffic'
import { useInterval } from './useInterval'

type Health = {
  backendOnline: boolean
  aiConnected: boolean
  vehicleDetectionRunning: boolean
  lastHeartbeatAt: number | null
}

export function useBackendHealth(): Health {
  const [backendOnline, setBackendOnline] = useState(true)
  const [lastHeartbeatAt, setLastHeartbeatAt] = useState<number | null>(null)

  const heartbeat = async () => {
    try {
      await getTrafficStatus(1)
      setBackendOnline(true)
      setLastHeartbeatAt(Date.now())
    } catch {
      setBackendOnline(false)
    }
  }

  useEffect(() => {
    void heartbeat()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useInterval(() => {
    void heartbeat()
  }, 5000)

  return useMemo(
    () => ({
      backendOnline,
      aiConnected: backendOnline,
      vehicleDetectionRunning: backendOnline,
      lastHeartbeatAt,
    }),
    [backendOnline, lastHeartbeatAt],
  )
}
