import { motion } from 'framer-motion'
import { ArrowRight, Activity, AlertTriangle, MapPinned, Radar } from 'lucide-react'
import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'

import { useIntersectionStatuses } from '../hooks/useIntersectionStatuses'
import { fromBackendIntersectionId, toBackendIntersectionId } from '../api/traffic'
import DemoModeToggle from '../components/DemoModeToggle'
import { useDemoMode } from '../hooks/demoMode'

const junctions = [
  { id: 1, name: 'Junction 01', zone: 'Central Sector', tag: 'HQ-ALPHA' },
  { id: 2, name: 'Junction 02', zone: 'Market Ring', tag: 'NODE-BRAVO' },
  { id: 3, name: 'Junction 03', zone: 'Tech Park', tag: 'NODE-CHARLIE' },
]

export default function AdminDashboardPage() {
  const navigate = useNavigate()
  const demo = useDemoMode()
  const allSignalIntersectionIds = useMemo(() => {
    const ids: number[] = []
    for (const j of junctions) {
      for (let s = 1; s <= 4; s++) ids.push(toBackendIntersectionId(j.id, s))
    }
    return ids
  }, [])

  const { snapshots, anyOffline } = useIntersectionStatuses(allSignalIntersectionIds)

  const snapshotById = useMemo(() => {
    const m = new Map<number, (typeof snapshots)[number]>()
    snapshots.forEach((s) => m.set(s.id, s))
    return m
  }, [snapshots])

  const byJunctionSignal = useMemo(() => {
    const m = new Map<string, (typeof snapshots)[number]>()
    snapshots.forEach((snap) => {
      const { junctionId, signalId } = fromBackendIntersectionId(snap.id)
      m.set(`${junctionId}:${signalId}`, snap)
    })
    return m
  }, [snapshots])

  return (
    <div className="min-h-full p-5 cc-bg">
      <div className="mx-auto max-w-[1400px] space-y-4">
        <header className="panel overflow-hidden">
          <div className="px-5 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="grid size-11 place-items-center rounded-xl bg-white/5 border border-white/10">
                <Radar className="size-5 text-cyan-300" />
              </div>
              <div>
                <div className="text-base font-semibold tracking-wide">Admin Dashboard</div>
                <div className="text-[12px] text-slate-400">
                  City-wide junction overview • Click a junction to enter its control room
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <DemoModeToggle enabled={demo.enabled} onToggle={demo.toggle} />
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                <Activity className="size-4 text-slate-300" />
                <div className="text-xs text-slate-300">Monitoring</div>
                <div className="text-xs font-semibold text-slate-100">{junctions.length} nodes</div>
              </div>
            </div>
          </div>

          {anyOffline && (
            <div className="border-t border-amber-400/20 bg-amber-400/10 px-5 py-3 text-sm text-amber-100 flex items-start gap-2">
              <AlertTriangle className="size-4 mt-0.5" />
              <div>
                <div className="font-semibold">Some junctions are offline</div>
                <div className="text-[12px] text-amber-200/90">We’ll keep retrying automatically.</div>
              </div>
            </div>
          )}
        </header>

        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {junctions.map((j, idx) => {
            const firstSignal = snapshotById.get(toBackendIntersectionId(j.id, 1))
            return (
              <motion.button
                key={j.id}
                type="button"
                onClick={() => navigate(`/junction/${j.id}/signal/1`)}
                className="panel text-left overflow-hidden group"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05, duration: 0.35 }}
                whileHover={{ y: -2 }}
              >
                <div className="px-5 py-4 flex items-start justify-between">
                  <div>
                    <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400">{j.tag}</div>
                    <div className="mt-1 text-lg font-semibold tracking-tight">{j.name}</div>
                    <div className="mt-1 inline-flex items-center gap-2 text-[12px] text-slate-400">
                      <MapPinned className="size-4" />
                      {j.zone}
                    </div>
                  </div>

                  <StatusChip online={!!firstSignal?.isOnline} />
                </div>

                <div className="px-5 pb-5">
                  <div className="grid grid-cols-3 gap-3">
                    <MiniStat label="Active" value={firstSignal?.status ? laneLabel(firstSignal.status.active_lane) : '—'} />
                    <MiniStat label="Phase" value={firstSignal?.status ? firstSignal.status.phase : '—'} />
                    <MiniStat label="T-" value={firstSignal?.status ? `${firstSignal.status.remaining_time}s` : '—'} />
                  </div>

                  <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-3">
                    <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400">Signals (live)</div>
                    <div className="mt-2 grid grid-cols-4 gap-2">
                      {[1, 2, 3, 4].map((s) => {
                        const snap = byJunctionSignal.get(`${j.id}:${s}`)
                        const ok = !!snap?.isOnline
                        const sim = !!snap?.isSimulated

                        const cls = sim
                          ? 'border-amber-400/20 bg-amber-400/5'
                          : ok
                            ? 'border-emerald-400/15 bg-black/20'
                            : 'border-rose-400/15 bg-black/25'

                        const dot = sim ? 'bg-amber-400' : ok ? 'bg-emerald-400' : 'bg-rose-400'
                        const label = sim ? 'SIM' : ok ? 'ON' : 'OFF'
                        return (
                          <div
                            key={s}
                            className={'rounded-lg border px-2 py-2 ' + cls}
                          >
                            <div className="flex items-center justify-between">
                              <div className="text-[11px] text-slate-400">S{s}</div>
                              <div className="flex items-center gap-2">
                                <div className={'size-2 rounded-full ' + dot} />
                                <div className="text-[10px] font-semibold text-slate-300">{label}</div>
                              </div>
                            </div>
                            <div className="mt-1 text-[12px] font-semibold text-slate-100">
                              {snap?.status ? snap.status.phase : '—'}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <div className="text-[12px] text-slate-400">
                      Last update:{' '}
                      <span className="text-slate-200">
                        {firstSignal?.lastUpdatedAt ? new Date(firstSignal.lastUpdatedAt).toLocaleTimeString() : '—'}
                      </span>
                    </div>

                    <div className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-200">
                      Open Control Room
                      <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                    </div>
                  </div>
                </div>

                <div className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition">
                  <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 via-indigo-500/5 to-transparent" />
                </div>
              </motion.button>
            )
          })}
        </section>

        <div className="text-[12px] text-slate-400 px-1">
          Tip: you can bookmark <span className="kbd">/admin</span> for the overview.
        </div>
      </div>
    </div>
  )
}

function StatusChip({ online }: { online: boolean }) {
  return (
    <div
      className={
        'inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-semibold ' +
        (online
          ? 'border-emerald-400/25 bg-emerald-400/10 text-emerald-200'
          : 'border-rose-400/25 bg-rose-400/10 text-rose-200')
      }
    >
      <span className={'size-2 rounded-full ' + (online ? 'bg-emerald-400' : 'bg-rose-400')} />
      {online ? 'ONLINE' : 'OFFLINE'}
    </div>
  )
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-3">
      <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400">{label}</div>
      <div className="mt-1 text-sm font-semibold text-slate-100">{value}</div>
    </div>
  )
}

function laneLabel(l: 'N' | 'S' | 'E' | 'W') {
  if (l === 'N') return 'North'
  if (l === 'S') return 'South'
  if (l === 'E') return 'East'
  return 'West'
}
