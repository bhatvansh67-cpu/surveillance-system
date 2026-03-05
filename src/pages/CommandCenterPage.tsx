import { useEffect, useMemo, useState } from 'react'
import { AlertTriangle, Car, PlayCircle, Siren, Wand2 } from 'lucide-react'
import { motion } from 'framer-motion'
import { Link, useNavigate, useParams } from 'react-router-dom'

import Sidebar from '../components/Sidebar'
import ModeToggle, { type Mode } from '../components/ModeToggle'
import VideoGrid from '../components/VideoGrid'
import SignalDisplay from '../components/SignalDisplay'
import TimerPanel from '../components/TimerPanel'
import LogsPanel from '../components/LogsPanel'
import HeatmapPanel from '../components/HeatmapPanel'
import SystemHealthPanel from '../components/SystemHealthPanel'

import type { Lane } from '../api/traffic'
import { postEmergencyOverride, postManualOverride, toBackendIntersectionId } from '../api/traffic'
import { useTrafficStatus } from '../hooks/useTrafficStatus'
import { useBackendHealth } from '../hooks/useBackendHealth'
import { useLogs } from '../hooks/useLogs'
import DemoModeToggle from '../components/DemoModeToggle'
import { useDemoMode } from '../hooks/demoMode'

const lanes: Lane[] = ['N', 'S', 'E', 'W']

export default function CommandCenterPage() {
  const navigate = useNavigate()
  const params = useParams()
  const demo = useDemoMode()

  const junctionId = useMemo(() => {
    const raw = params.junctionId
    const n = raw ? parseInt(raw, 10) : 1
    if (!Number.isFinite(n) || n < 1) return 1
    return Math.min(3, n)
  }, [params.junctionId])

  const signalId = useMemo(() => {
    const raw = params.signalId
    const n = raw ? parseInt(raw, 10) : 1
    if (!Number.isFinite(n) || n < 1) return 1
    return Math.min(4, n)
  }, [params.signalId])

  const intersectionId = useMemo(
    () => toBackendIntersectionId(junctionId, signalId),
    [junctionId, signalId],
  )

  const [mode, setMode] = useState<Mode>('auto')

  const { status, isOnline, isSimulated } = useTrafficStatus(intersectionId)
  const simulated = isSimulated || demo.enabled
  const health = useBackendHealth()
  const logs = useLogs()

  const [manualLane, setManualLane] = useState<Lane>('E')
  const [manualGreenTime, setManualGreenTime] = useState(30)
  const [manualDeltaSeconds, setManualDeltaSeconds] = useState(0)
  const [sending, setSending] = useState(false)

  const effective = useMemo(() => {
    return (
      status ?? {
        counts: { N: 0, S: 0, E: 0, W: 0 },
        active_lane: 'E' as Lane,
        phase: 'RED' as const,
        remaining_time: 0,
        vehicle_count: 0,
      }
    )
  }, [status])

  useEffect(() => {
    logs.append(`Backend ${health.backendOnline ? 'Connected' : 'Lost'}`, health.backendOnline ? 'info' : 'warn', 'health')
  }, [health.backendOnline, logs])

  useEffect(() => {
    if (!status) return
    const v = status.counts[status.active_lane] ?? status.vehicle_count
    logs.append(`AI Selected ${labelLane(status.active_lane)} (${v} vehicles)`, 'info', `ai-${status.active_lane}-${status.phase}-${status.remaining_time}`)
  }, [status, logs])

  useEffect(() => {
    setManualDeltaSeconds(0)
  }, [intersectionId])

  const onManualOverride = async () => {
    if (simulated) {
      logs.append('Manual override blocked (SIMULATED signal)', 'warn', 'manual-sim')
      return
    }
    if (mode !== 'manual') return
    setSending(true)
    logs.append('Manual Override Activated', 'warn', 'manual')

    try {
      await postManualOverride({
        intersection_id: intersectionId,
        lane: manualLane,
        green_time: Math.max(5, manualGreenTime + manualDeltaSeconds),
      })
      logs.append(`Manual: Forced ${labelLane(manualLane)} for ${Math.max(5, manualGreenTime + manualDeltaSeconds)}s`, 'warn')
      setManualDeltaSeconds(0)
    } catch (e) {
      logs.append(e instanceof Error ? e.message : 'Manual override failed', 'error')
    } finally {
      setSending(false)
    }
  }

  const onEmergencyOverride = async () => {
    if (simulated) {
      logs.append('Emergency override blocked (SIMULATED signal)', 'warn', 'emergency-sim')
      return
    }
    if (mode !== 'manual') return
    setSending(true)
    logs.append('Emergency Priority Enabled', 'error', 'emergency')

    try {
      await postEmergencyOverride({ intersection_id: intersectionId, lane: manualLane })
      logs.append(`Emergency: Immediate GREEN on ${labelLane(manualLane)}`, 'error')
    } catch (e) {
      logs.append(e instanceof Error ? e.message : 'Emergency override failed', 'error')
    } finally {
      setSending(false)
    }
  }

  const bannerOffline = !isOnline || !health.backendOnline

  return (
    <div className="h-full w-full p-3">
      <div className="flex h-full gap-3">
        <Sidebar
          junctionId={junctionId}
          selectedSignalId={signalId}
          onSelectSignal={(nextSignalId) => navigate(`/junction/${junctionId}/signal/${nextSignalId}`)}
        />

        <main className="flex-1 min-w-0 h-full flex flex-col gap-3">
          <header className="panel">
            <div className="px-4 py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="grid size-10 place-items-center rounded-xl bg-white/5 border border-white/10">
                  <Wand2 className="size-5 text-cyan-300" />
                </div>
                <div>
                  <div className="text-sm font-semibold tracking-wide">Smart Traffic Command Center</div>
                  <div className="text-[12px] text-slate-400">
                    Junction <span className="text-slate-200 font-semibold">#{junctionId}</span> • Signal{' '}
                    <span className="text-slate-200 font-semibold">{signalId}</span> • Backend ID{' '}
                    <span className="text-slate-200 font-semibold">{intersectionId}</span> • Active lane{' '}
                    <span className="text-slate-200 font-semibold">{labelLane(effective.active_lane)}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Link
                  to="/admin"
                  className="hidden lg:inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
                >
                  Admin Overview
                </Link>

                <DemoModeToggle enabled={demo.enabled} onToggle={demo.toggle} />

                {simulated && (
                  <div className="hidden md:inline-flex items-center gap-2 rounded-full border border-amber-400/25 bg-amber-400/10 px-3 py-1 text-[11px] font-semibold text-amber-200">
                    SIMULATED
                  </div>
                )}

                <ModeToggle
                  mode={mode}
                  onChange={(m) => {
                    setMode(m)
                    logs.append(m === 'auto' ? 'AUTO MODE Enabled' : 'MANUAL MODE Enabled', m === 'auto' ? 'info' : 'warn', 'mode')
                  }}
                />

                <div className="hidden md:flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                  <Car className="size-4 text-slate-300" />
                  <div className="text-xs text-slate-300">Total</div>
                  <div className="text-xs font-semibold text-slate-100">{effective.vehicle_count}</div>
                </div>
              </div>
            </div>

            {bannerOffline && (
              <div className="border-t border-amber-400/20 bg-amber-400/10 px-4 py-3 text-sm text-amber-100 flex items-start gap-2">
                <AlertTriangle className="size-4 mt-0.5" />
                <div>
                  <div className="font-semibold">Backend connection unstable</div>
                  <div className="text-[12px] text-amber-200/90">
                    Retrying automatically. Dashboard will keep running without crashing.
                  </div>
                </div>
              </div>
            )}
          </header>

          <div className="flex-1 min-h-0 grid grid-cols-12 gap-3">
            <div className="col-span-12 xl:col-span-7 flex flex-col gap-3 min-h-0">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                <SignalDisplay activeLane={effective.active_lane} phase={effective.phase} />
                <TimerPanel
                  remainingSeconds={effective.remaining_time}
                  mode={mode}
                  manualDeltaSeconds={manualDeltaSeconds}
                  onAdjustManualSeconds={(d) => setManualDeltaSeconds((p) => clamp(p + d, -60, 180))}
                />
              </div>

              <VideoGrid
                activeLane={effective.active_lane}
                phase={effective.phase}
                remainingSeconds={effective.remaining_time}
                counts={effective.counts}
                vehicleCount={effective.vehicle_count}
                junctionId={junctionId}
                signalId={signalId}
              />
            </div>

            <div className="col-span-12 xl:col-span-5 flex flex-col gap-3 min-h-0">
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-1 gap-3">
                <SystemHealthPanel {...health} />
                <HeatmapPanel counts={effective.counts} activeLane={effective.active_lane} />
              </div>

              <ManualControls
                mode={mode}
                manualLane={manualLane}
                onChangeLane={setManualLane}
                manualGreenTime={manualGreenTime}
                onChangeGreenTime={setManualGreenTime}
                sending={sending}
                isSimulated={simulated}
                onManualOverride={onManualOverride}
                onEmergencyOverride={onEmergencyOverride}
              />

              <div className="flex-1 min-h-0">
                <LogsPanel lines={logs.lines} />
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

function ManualControls({
  mode,
  manualLane,
  onChangeLane,
  manualGreenTime,
  onChangeGreenTime,
  sending,
  isSimulated = false,
  onManualOverride,
  onEmergencyOverride,
}: {
  mode: Mode
  manualLane: Lane
  onChangeLane: (lane: Lane) => void
  manualGreenTime: number
  onChangeGreenTime: (n: number) => void
  sending: boolean
  isSimulated?: boolean
  onManualOverride: () => void
  onEmergencyOverride: () => void
}) {
  const isManual = mode === 'manual'
  const blocked = !!isSimulated

  return (
    <section className="panel">
      <div className="panel-header">
        <div className="panel-title">OPERATOR CONTROLS</div>
        <div className={
          'text-[11px] ' + (isManual ? 'text-amber-200' : 'text-slate-400')
        }>
          {isManual ? 'MANUAL ACTIVE' : 'AUTO ONLY'}
        </div>
      </div>

      <div className="p-4 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400">Lane</div>
            <div className="grid grid-cols-2 gap-2">
              {lanes.map((l) => (
                <button
                  key={l}
                  type="button"
                  disabled={!isManual || sending || blocked}
                  onClick={() => onChangeLane(l)}
                  className={
                    'rounded-lg border px-3 py-2 text-sm font-semibold transition ' +
                    (manualLane === l
                      ? 'border-cyan-400/35 bg-cyan-400/10 text-cyan-200'
                      : 'border-white/10 bg-white/5 text-slate-200 hover:bg-white/10') +
                    (!isManual || blocked ? ' opacity-50 cursor-not-allowed' : '')
                  }
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400">Green Time</div>
            <input
              type="number"
              min={5}
              max={180}
              step={1}
              disabled={!isManual || sending || blocked}
              value={manualGreenTime}
              onChange={(e) => onChangeGreenTime(clamp(parseInt(e.target.value || '0', 10) || 0, 5, 180))}
              className={
                'w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-100 outline-none focus:border-cyan-400/35 ' +
                (!isManual || blocked ? 'opacity-50 cursor-not-allowed' : '')
              }
            />
            <div className="text-[12px] text-slate-400">seconds</div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2">
          <button
            type="button"
            disabled={!isManual || sending || blocked}
            onClick={onManualOverride}
            className={
              'inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ' +
              (isManual
                ? 'border-cyan-400/25 bg-cyan-400/10 text-cyan-100 hover:bg-cyan-400/15'
                : 'border-white/10 bg-white/5 text-slate-300') +
              (!isManual || blocked ? ' cursor-not-allowed' : '')
            }
          >
            <PlayCircle className="size-5" />
            Trigger Manual Override
          </button>

          <motion.button
            type="button"
            disabled={!isManual || sending || blocked}
            onClick={onEmergencyOverride}
            whileTap={{ scale: 0.98 }}
            className={
              'inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-4 text-sm font-bold transition ' +
              (isManual
                ? 'border-rose-400/35 bg-rose-500/15 text-rose-100 hover:bg-rose-500/20'
                : 'border-white/10 bg-white/5 text-slate-300') +
              (!isManual || blocked ? ' cursor-not-allowed opacity-60' : '')
            }
          >
            <Siren className="size-5" />
            
            Emergency Override
          </motion.button>

          {!isManual && (
            <div className="text-[12px] text-slate-400">
              Manual controls are disabled in Auto Mode.
            </div>
          )}

          {blocked && (
            <div className="text-[12px] text-amber-200/90">
              This signal is running in simulated mode (backend ID not available yet).
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n))
}

function labelLane(lane: Lane) {
  if (lane === 'N') return 'North'
  if (lane === 'S') return 'South'
  if (lane === 'E') return 'East'
  return 'West'
}
