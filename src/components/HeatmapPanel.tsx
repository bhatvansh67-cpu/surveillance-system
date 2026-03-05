import { motion } from 'framer-motion'
import type { Lane } from '../api/traffic'

type Props = {
  counts: Record<Lane, number>
  activeLane: Lane
}

const lanes: Lane[] = ['N', 'S', 'E', 'W']

export default function HeatmapPanel({ counts, activeLane }: Props) {
  const max = Math.max(...lanes.map((l) => counts[l] ?? 0), 1)

  return (
    <section className="panel">
      <div className="panel-header">
        <div className="panel-title">VEHICLE HEATMAP</div>
        <div className="text-[11px] text-slate-400">live://counts</div>
      </div>

      <div className="p-4 space-y-3">
        {lanes.map((lane) => {
          const v = counts[lane] ?? 0
          const pct = (v / max) * 100
          const isActive = lane === activeLane

          return (
            <div key={lane} className="space-y-1">
              <div className="flex items-center justify-between">
                <div className="text-sm text-slate-200">{labelLane(lane)}</div>
                <div
                  className={
                    'text-xs font-semibold ' +
                    (isActive ? 'text-emerald-200' : 'text-slate-300')
                  }
                >
                  {v}
                </div>
              </div>
              <div className="h-2 rounded-full bg-white/5 border border-white/10 overflow-hidden">
                <motion.div
                  className={
                    'h-full ' +
                    (isActive
                      ? 'bg-gradient-to-r from-emerald-400/70 to-cyan-400/70'
                      : 'bg-gradient-to-r from-indigo-400/50 to-cyan-400/35')
                  }
                  initial={false}
                  animate={{ width: `${pct}%` }}
                  transition={{ type: 'spring', stiffness: 250, damping: 28 }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

function labelLane(lane: Lane) {
  if (lane === 'N') return 'North'
  if (lane === 'S') return 'South'
  if (lane === 'E') return 'East'
  return 'West'
}
