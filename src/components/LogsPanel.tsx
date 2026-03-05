import { useEffect, useRef } from 'react'
import type { LogLine } from '../hooks/useLogs'

type Props = {
  lines: LogLine[]
}

export default function LogsPanel({ lines }: Props) {
  const endRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [lines.length])

  return (
    <section className="panel h-full flex flex-col">
      <div className="panel-header">
        <div className="panel-title">LIVE LOGS</div>
        <div className="text-[11px] text-slate-400">terminal://events</div>
      </div>

      <div className="flex-1 overflow-auto p-3 font-mono text-[12px] leading-relaxed">
        {lines.map((l) => (
          <div key={l.id} className={lineClass(l.level)}>
            <span className="text-slate-500">[{new Date(l.ts).toLocaleTimeString()}]</span>{' '}
            <span>{l.message}</span>
          </div>
        ))}
        <div ref={endRef} />
      </div>
    </section>
  )
}

function lineClass(level: LogLine['level']) {
  if (level === 'error') return 'text-rose-200'
  if (level === 'warn') return 'text-amber-200'
  return 'text-slate-200'
}
