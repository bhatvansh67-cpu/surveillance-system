import { motion } from 'framer-motion'

export type Mode = 'auto' | 'manual'

type Props = {
  mode: Mode
  onChange: (mode: Mode) => void
}

export default function ModeToggle({ mode, onChange }: Props) {
  const isManual = mode === 'manual'

  return (
    <div className="relative inline-flex items-center rounded-xl border border-white/10 bg-white/5 p-1">
      <motion.div
        className="absolute top-1 bottom-1 w-1/2 rounded-lg bg-gradient-to-r from-cyan-500/25 to-indigo-500/15"
        animate={{ left: isManual ? '50%' : '0%' }}
        transition={{ type: 'spring', stiffness: 420, damping: 30 }}
      />

      <button
        className={
          'relative z-10 rounded-lg px-3 py-2 text-xs font-semibold transition ' +
          (isManual ? 'text-slate-300 hover:text-white' : 'text-cyan-200')
        }
        onClick={() => onChange('auto')}
        type="button"
      >
        AUTO MODE
      </button>
      <button
        className={
          'relative z-10 rounded-lg px-3 py-2 text-xs font-semibold transition ' +
          (isManual ? 'text-amber-200' : 'text-slate-300 hover:text-white')
        }
        onClick={() => onChange('manual')}
        type="button"
      >
        MANUAL MODE
      </button>
    </div>
  )
}
