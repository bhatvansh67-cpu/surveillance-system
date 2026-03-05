import { motion } from 'framer-motion'
import type { Lane, Phase } from '../api/traffic'

type Props = {
  activeLane: Lane
  phase: Phase
}

const lanes: Lane[] = ['N', 'S', 'E', 'W']

export default function SignalDisplay({ activeLane, phase }: Props) {
  return (
    <section className="panel">
      <div className="panel-header">
        <div className="panel-title">SIGNAL VISUALIZATION</div>
        <div className="text-[11px] text-slate-400">crossroad://live</div>
      </div>

      <div className="p-4">
        <div className="relative mx-auto aspect-square w-full max-w-[360px]">
          <div className="absolute inset-0 rounded-2xl border border-white/10 bg-gradient-to-br from-white/5 to-transparent" />

          <div className="absolute left-1/2 top-0 -translate-x-1/2 h-full w-[26%] rounded-2xl bg-black/25 border border-white/10" />
          <div className="absolute top-1/2 left-0 -translate-y-1/2 w-full h-[26%] rounded-2xl bg-black/25 border border-white/10" />

          <div className="absolute left-1/2 top-1/2 size-[34%] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-white/10 bg-white/5" />

          <Light lane="N" activeLane={activeLane} phase={phase} />
          <Light lane="S" activeLane={activeLane} phase={phase} />
          <Light lane="E" activeLane={activeLane} phase={phase} />
          <Light lane="W" activeLane={activeLane} phase={phase} />

          <motion.div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-center"
            animate={{ boxShadow: phase === 'GREEN' ? '0 0 0 1px rgba(16,185,129,0.3), 0 0 30px rgba(16,185,129,0.15)' : 'none' }}
            transition={{ duration: 0.35 }}
          >
            <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400">Active</div>
            <div className="text-sm font-bold">{labelLane(activeLane)}</div>
            <div className={
              'mt-1 inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ' +
              badgeClass(phase)
            }>
              {phase}
            </div>
          </motion.div>
        </div>

        <div className="mt-4 grid grid-cols-4 gap-2">
          {lanes.map((l) => (
            <div key={l} className="rounded-lg border border-white/10 bg-white/5 px-2 py-2 text-center">
              <div className="text-[11px] text-slate-400">{l}</div>
              <div className="mt-1 flex items-center justify-center gap-2">
                <div className={'size-2 rounded-full ' + phaseDot(l, activeLane, phase)} />
                <div className="text-xs font-semibold text-slate-200">{lanePhase(l, activeLane, phase)}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Light({ lane, activeLane, phase }: { lane: Lane; activeLane: Lane; phase: Phase }) {
  const p = lanePhase(lane, activeLane, phase)
  const pos = lightPosition(lane)

  return (
    <div className={'absolute ' + pos}>
      <div className="rounded-xl border border-white/10 bg-black/35 p-2">
        <div className="flex flex-col gap-1">
          <Bulb color="red" on={p === 'RED'} />
          <Bulb color="yellow" on={p === 'YELLOW'} blink={p === 'YELLOW'} />
          <Bulb color="green" on={p === 'GREEN'} />
        </div>
      </div>
    </div>
  )
}

function Bulb({ color, on, blink }: { color: 'red' | 'yellow' | 'green'; on: boolean; blink?: boolean }) {
  const cls =
    color === 'red'
      ? 'bg-rose-500'
      : color === 'yellow'
        ? 'bg-amber-400'
        : 'bg-emerald-400'

  const animate = blink
    ? {
        opacity: [0.25, 1, 0.25],
        boxShadow: ['none', '0 0 18px rgba(251,191,36,0.35)', 'none'],
      }
    : {
        opacity: on ? 1 : 0.18,
        boxShadow: on ? '0 0 18px rgba(255,255,255,0.25)' : 'none',
      }

  const transition = blink
    ? { duration: 0.9, repeat: Infinity }
    : { duration: 0.25 }

  return (
    <motion.div
      className={'size-3 rounded-full ' + cls}
      animate={animate}
      transition={transition}
    />
  )
}

function lightPosition(lane: Lane) {
  if (lane === 'N') return 'left-1/2 top-3 -translate-x-1/2'
  if (lane === 'S') return 'left-1/2 bottom-3 -translate-x-1/2'
  if (lane === 'E') return 'right-3 top-1/2 -translate-y-1/2'
  return 'left-3 top-1/2 -translate-y-1/2'
}

function lanePhase(lane: Lane, activeLane: Lane, phase: Phase): Phase {
  if (lane !== activeLane) return 'RED'
  return phase
}

function badgeClass(phase: Phase) {
  if (phase === 'GREEN') return 'bg-emerald-400/15 text-emerald-200 border border-emerald-400/25'
  if (phase === 'YELLOW') return 'bg-amber-400/15 text-amber-200 border border-amber-400/25'
  return 'bg-rose-400/15 text-rose-200 border border-rose-400/25'
}

function phaseDot(lane: Lane, activeLane: Lane, phase: Phase) {
  const p = lanePhase(lane, activeLane, phase)
  if (p === 'GREEN') return 'bg-emerald-400'
  if (p === 'YELLOW') return 'bg-amber-400'
  return 'bg-rose-400'
}

function labelLane(lane: Lane) {
  if (lane === 'N') return 'North'
  if (lane === 'S') return 'South'
  if (lane === 'E') return 'East'
  return 'West'
}
