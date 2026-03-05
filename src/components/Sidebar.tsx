import { motion } from 'framer-motion'
import { ActivitySquare } from 'lucide-react'

type Props = {
  junctionId: number
  selectedSignalId: number
  onSelectSignal: (signalId: number) => void
}

const items = [
  { id: 1, label: 'Signal 1' },
  { id: 2, label: 'Signal 2' },
  { id: 3, label: 'Signal 3' },
  { id: 4, label: 'Signal 4' },
]

export default function Sidebar({ junctionId, selectedSignalId, onSelectSignal }: Props) {
  return (
    <aside className="panel h-full w-[260px] shrink-0 overflow-hidden">
      <div className="panel-header">
        <div className="flex items-center gap-2">
          <div className="grid size-9 place-items-center rounded-lg bg-white/5 border border-white/10">
            <ActivitySquare className="size-5 text-cyan-300" />
          </div>
          <div>
            <div className="text-sm font-semibold tracking-wide">Traffic Command</div>
            <div className="text-[11px] text-slate-400">Junction {junctionId} • Signal Controls</div>
          </div>
        </div>
      </div>

      <div className="p-3">
        <div className="mb-2 text-[11px] uppercase tracking-[0.18em] text-slate-400">Signals</div>
        <div className="space-y-2">
          {items.map((it) => {
            const active = it.id === selectedSignalId
            return (
              <button
                key={it.id}
                onClick={() => onSelectSignal(it.id)}
                className={
                  'group relative w-full overflow-hidden rounded-lg border px-3 py-3 text-left transition ' +
                  (active
                    ? 'border-cyan-400/40 bg-cyan-400/10'
                    : 'border-white/10 bg-white/5 hover:bg-white/7')
                }
              >
                {active && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute inset-0 rounded-lg bg-gradient-to-r from-cyan-500/10 via-cyan-400/5 to-transparent"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}

                <div className="relative flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold text-slate-100">{it.label}</div>
                    <div className="text-[12px] text-slate-400">Junction {junctionId} • Signal {it.id}</div>
                  </div>
                  <div
                    className={
                      'rounded-full px-2 py-1 text-[11px] font-semibold ' +
                      (active ? 'bg-cyan-500/15 text-cyan-200' : 'bg-white/5 text-slate-300')
                    }
                  >
                    LIVE
                  </div>
                </div>
              </button>
            )
          })}
        </div>

        <div className="mt-4 rounded-lg border border-white/10 bg-white/5 p-3">
          <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400">Controls</div>
          <div className="mt-2 text-[12px] text-slate-300 leading-relaxed">
            Switch signals inside this junction.
            <div className="mt-2">Polling: <span className="kbd">1s</span></div>
            <div className="mt-1">Heartbeat: <span className="kbd">5s</span></div>
          </div>
        </div>
      </div>
    </aside>
  )
}
