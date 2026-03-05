import { motion } from 'framer-motion'
import { FlaskConical } from 'lucide-react'

type Props = {
  enabled: boolean
  onToggle: () => void
}

export default function DemoModeToggle({ enabled, onToggle }: Props) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={
        'relative inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ' +
        (enabled
          ? 'border-amber-400/25 bg-amber-400/10 text-amber-200 hover:bg-amber-400/15'
          : 'border-white/10 bg-white/5 text-slate-200 hover:bg-white/10')
      }
    >
      <FlaskConical className={"size-4 " + (enabled ? 'text-amber-300' : 'text-slate-300')} />
      DEMO MODE
      <div className="ml-1 relative h-5 w-10 rounded-full border border-white/10 bg-black/25 overflow-hidden">
        <motion.div
          className={
            'absolute top-0.5 size-4 rounded-full ' +
            (enabled ? 'bg-amber-400' : 'bg-slate-400')
          }
          animate={{ left: enabled ? '1.25rem' : '0.25rem' }}
          transition={{ type: 'spring', stiffness: 420, damping: 30 }}
        />
      </div>
    </button>
  )
}
