import { motion } from 'framer-motion'
import { Minus, Plus, Timer } from 'lucide-react'

type Props = {
  remainingSeconds: number
  mode: 'auto' | 'manual'
  onAdjustManualSeconds: (delta: number) => void
  manualDeltaSeconds: number
}

export default function TimerPanel({
  remainingSeconds,
  mode,
  onAdjustManualSeconds,
  manualDeltaSeconds,
}: Props) {
  const isManual = mode === 'manual'

  const display = Math.max(0, remainingSeconds + (isManual ? manualDeltaSeconds : 0))
  const pct = Math.max(0, Math.min(1, display / Math.max(remainingSeconds || 1, 1)))

  return (
    <section className="panel">
      <div className="panel-header">
        <div className="flex items-center gap-2">
          <Timer className="size-4 text-cyan-300" />
          <div className="panel-title">TIMER</div>
        </div>
        <div className="text-[11px] text-slate-400">countdown://phase</div>
      </div>

      <div className="p-4">
        <div className="flex items-end justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400">Remaining</div>
            <div className="text-4xl font-bold tracking-tight">
              {display}
              <span className="ml-2 text-sm font-semibold text-slate-400">sec</span>
            </div>
          </div>

          {isManual && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onAdjustManualSeconds(-5)}
                className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold hover:bg-white/10"
              >
                <Minus className="size-4" />
                -5
              </button>
              <button
                type="button"
                onClick={() => onAdjustManualSeconds(5)}
                className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold hover:bg-white/10"
              >
                <Plus className="size-4" />
                +5
              </button>
            </div>
          )}
        </div>

        <div className="mt-4 h-3 overflow-hidden rounded-full border border-white/10 bg-white/5">
          <motion.div
            className="h-full bg-gradient-to-r from-cyan-400/70 via-indigo-400/40 to-rose-400/30"
            initial={false}
            animate={{ width: `${pct * 100}%` }}
            transition={{ type: 'spring', stiffness: 250, damping: 30 }}
          />
        </div>

        {isManual && (
          <div className="mt-2 text-[12px] text-slate-400">
            Manual adjustment: <span className="text-slate-200">{manualDeltaSeconds >= 0 ? '+' : ''}{manualDeltaSeconds}s</span>
          </div>
        )}
      </div>
    </section>
  )
}
