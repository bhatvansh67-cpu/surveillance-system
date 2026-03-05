import { httpJson } from './http'

export type Lane = 'N' | 'S' | 'E' | 'W'
export type Phase = 'GREEN' | 'YELLOW' | 'RED'

export type JunctionId = 1 | 2 | 3
export type SignalId = 1 | 2 | 3 | 4

export type TrafficStatus = {
  counts: Record<Lane, number>
  active_lane: Lane
  phase: Phase
  remaining_time: number
  vehicle_count: number
}

export function toBackendIntersectionId(junctionId: number, signalId: number) {
  const j = Math.max(1, Math.floor(junctionId))
  const s = Math.max(1, Math.min(4, Math.floor(signalId)))
  return (j - 1) * 4 + s
}

export function fromBackendIntersectionId(intersectionId: number) {
  const id = Math.max(1, Math.floor(intersectionId))
  const junctionId = Math.floor((id - 1) / 4) + 1
  const signalId = ((id - 1) % 4) + 1
  return { junctionId, signalId }
}

export type ManualOverridePayload = {
  intersection_id: number
  lane: Lane
  green_time: number
}

export type EmergencyOverridePayload = {
  intersection_id: number
  lane: Lane
}

export async function getTrafficStatus(intersectionId: number, signal?: AbortSignal) {
  return httpJson<TrafficStatus>(`/traffic/status/${intersectionId}`, { method: 'GET', signal })
}

export async function postManualOverride(payload: ManualOverridePayload) {
  return httpJson<{ ok?: boolean }>(`/traffic/manual_override`, { method: 'POST', body: payload })
}

export async function postEmergencyOverride(payload: EmergencyOverridePayload) {
  return httpJson<{ ok?: boolean }>(`/traffic/emergency_override`, { method: 'POST', body: payload })
}
