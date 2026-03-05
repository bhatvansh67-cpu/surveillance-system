import { motion } from 'framer-motion'
import { Expand, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import type { Lane, Phase } from '../api/traffic'

type Props = {
  activeLane: Lane
  phase: Phase
  remainingSeconds: number
  counts: Record<Lane, number>
  vehicleCount: number
  junctionId: number
  signalId: number
}

type Feed = {
  lane: Lane
  label: string
  src: string
}

function videoSrc(fileName: string) {
  return new URL(`../video/${fileName}`, import.meta.url).toString()
}

const feeds: Feed[] = [
  { lane: 'N', label: 'North', src: videoSrc('traffic1.mp4') },
  { lane: 'S', label: 'South', src: videoSrc('traffic2.mp4') },
  { lane: 'E', label: 'East', src: videoSrc('traffic3.mp4') },
  { lane: 'W', label: 'West', src: videoSrc('traffic4.mp4') },
]

export default function VideoGrid({
  activeLane,
  phase,
  remainingSeconds,
  counts,
  vehicleCount,
  junctionId,
  signalId,
}: Props) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open])

  return (
    <>
      <section className="panel">
        <div className="panel-header">
          <div className="panel-title">LIVE VIDEO</div>
          <div className="flex items-center gap-2">
            <div className="text-[11px] text-slate-400">feeds://4</div>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
            >
              <Expand className="size-4" />
              Full Screen
            </button>
          </div>
        </div>

        <div className="p-4 grid grid-cols-2 gap-3">
          {feeds.map((f) => {
            const isActive = f.lane === activeLane
            const lanePhase: Phase = isActive ? phase : 'RED'

            return <VideoTile key={f.lane} feed={f} lanePhase={lanePhase} isActive={isActive} />
          })}
        </div>
      </section>

      <FullscreenWall
        open={open}
        onClose={() => setOpen(false)}
        activeLane={activeLane}
        phase={phase}
        remainingSeconds={remainingSeconds}
        counts={counts}
        vehicleCount={vehicleCount}
        junctionId={junctionId}
        signalId={signalId}
      />
    </>
  )
}

function FullscreenWall({
  open,
  onClose,
  activeLane,
  phase,
  remainingSeconds,
  counts,
  vehicleCount,
  junctionId,
  signalId,
}: {
  open: boolean
  onClose: () => void
  activeLane: Lane
  phase: Phase
  remainingSeconds: number
  counts: Record<Lane, number>
  vehicleCount: number
  junctionId: number
  signalId: number
}) {
  const overlay = useMemo(() => {
    return {
      title: `Junction ${junctionId} • Signal ${signalId}`,
      status: `${phase} • Active ${activeLane}`,
      timer: `${remainingSeconds}s`,
    }
  }, [junctionId, signalId, phase, activeLane, remainingSeconds])

  if (!open) return null

  return (
    <motion.div
      className="fixed inset-0 z-[60]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      />

      <motion.div
        className="absolute inset-4 md:inset-8 panel overflow-hidden"
        initial={{ y: 10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 26 }}
      >
        <div className="panel-header">
          <div className="flex items-center gap-3">
            <div>
              <div className="panel-title">CAMERA WALL</div>
              <div className="text-[12px] text-slate-400">{overlay.title} • {overlay.status}</div>
            </div>

            <div className={
              'ml-2 inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-semibold ' +
              (phase === 'GREEN'
                ? 'border-emerald-400/25 bg-emerald-400/10 text-emerald-200'
                : phase === 'YELLOW'
                  ? 'border-amber-400/25 bg-amber-400/10 text-amber-200'
                  : 'border-rose-400/25 bg-rose-400/10 text-rose-200')
            }>
              T-{overlay.timer}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
          >
            <X className="size-4" />
            Close
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-3 p-4 h-[calc(100%-58px)]">
          <div className="lg:col-span-3 grid grid-cols-2 gap-3 min-h-0">
            {feeds.map((f) => {
              const isActive = f.lane === activeLane
              const lanePhase: Phase = isActive ? phase : 'RED'
              return <VideoTile key={`fs-${f.lane}`} feed={f} lanePhase={lanePhase} isActive={isActive} />
            })}
          </div>

          <aside className="lg:col-span-1 flex flex-col gap-3 min-h-0">
            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400">Signal</div>
              <div className="mt-1 text-lg font-semibold">{overlay.title}</div>
              <div className="mt-1 text-[12px] text-slate-300">Active lane: <span className="text-slate-100 font-semibold">{activeLane}</span></div>
              <div className="mt-1 text-[12px] text-slate-300">Phase: <span className="text-slate-100 font-semibold">{phase}</span></div>
              <div className="mt-1 text-[12px] text-slate-300">Remaining: <span className="text-slate-100 font-semibold">{remainingSeconds}s</span></div>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400">Vehicle Count</div>
              <div className="mt-1 text-3xl font-bold tracking-tight">{vehicleCount}</div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {(['N', 'S', 'E', 'W'] as const).map((d) => (
                  <div key={d} className="rounded-lg border border-white/10 bg-black/20 px-3 py-2">
                    <div className="text-[11px] text-slate-400">{d}</div>
                    <div className="text-sm font-semibold text-slate-100">{counts[d]}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/5 p-4">
              <div className="text-[11px] uppercase tracking-[0.18em] text-slate-400">Operator</div>
              <div className="mt-2 text-[12px] text-slate-300 leading-relaxed">
                Press <span className="kbd">Esc</span> to exit full screen.
              </div>
            </div>
          </aside>
        </div>
      </motion.div>
    </motion.div>
  )
}

function VideoTile({ feed, lanePhase, isActive }: { feed: Feed; lanePhase: Phase; isActive: boolean }) {
  const border =
    lanePhase === 'GREEN'
      ? 'border-emerald-400/35'
      : lanePhase === 'YELLOW'
        ? 'border-amber-400/60'
        : 'border-white/10'

  return (
    <motion.div
      className={'relative overflow-hidden rounded-xl border bg-black/35 ' + border}
      animate={
        lanePhase === 'YELLOW'
          ? { boxShadow: ['0 0 0 0 rgba(251,191,36,0.0)', '0 0 0 2px rgba(251,191,36,0.35)', '0 0 0 0 rgba(251,191,36,0.0)'] }
          : { boxShadow: isActive ? '0 0 0 1px rgba(16,185,129,0.15)' : 'none' }
      }
      transition={lanePhase === 'YELLOW' ? { duration: 0.9, repeat: Infinity } : { duration: 0.25 }}
    >
      <video
        className="aspect-video w-full object-cover opacity-90"
        src={feed.src}
        muted
        loop
        playsInline
        autoPlay={lanePhase === 'GREEN'}
        ref={(el) => {
          if (!el) return
          if (lanePhase === 'GREEN') {
            void el.play().catch(() => {})
          } else {
            el.pause()
          }
        }}
      />

      <div className="absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-black/70 to-transparent px-3 py-2">
        <div className="text-xs font-semibold">{feed.label}</div>
        <div
          className={
            'rounded-full border px-2 py-0.5 text-[11px] font-semibold ' +
            (lanePhase === 'GREEN'
              ? 'border-emerald-400/25 bg-emerald-400/10 text-emerald-200'
              : lanePhase === 'YELLOW'
                ? 'border-amber-400/25 bg-amber-400/10 text-amber-200'
                : 'border-rose-400/15 bg-rose-400/5 text-slate-300')
          }
        >
          {lanePhase}
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-3 py-2">
        <div className="text-[11px] text-slate-300">
          Feed: <span className="text-slate-200">CAM-{feed.lane}</span>
        </div>
      </div>
    </motion.div>
  )
}
