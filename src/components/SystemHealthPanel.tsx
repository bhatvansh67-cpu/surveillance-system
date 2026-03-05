import { ShieldCheck, ShieldX, Wifi, WifiOff } from 'lucide-react'

type Props = {
  backendOnline: boolean
  aiConnected: boolean
  vehicleDetectionRunning: boolean
  lastHeartbeatAt: number | null
}

function dotClass(ok: boolean) {
  return ok ? 'bg-emerald-400' : 'bg-rose-400'
}

export default function SystemHealthPanel({
  backendOnline,
  aiConnected,
  vehicleDetectionRunning,
  lastHeartbeatAt,
}: Props) {
  return (
    <section className="panel">
      <div className="panel-header">
        <div className="flex items-center gap-2">
          {backendOnline ? (
            <ShieldCheck className="size-4 text-emerald-300" />
          ) : (
            <ShieldX className="size-4 text-rose-300" />
          )}
          <div className="panel-title">SYSTEM HEALTH</div>
        </div>

        <div
          className={
            'inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] ' +
            (backendOnline
              ? 'border-emerald-400/25 bg-emerald-400/10 text-emerald-200'
              : 'border-rose-400/25 bg-rose-400/10 text-rose-200')
          }
        >
          {backendOnline ? <Wifi className="size-3" /> : <WifiOff className="size-3" />}
          {backendOnline ? 'Backend Online' : 'Backend Offline'}
        </div>
      </div>

      <div className="p-4 grid grid-cols-1 gap-3">
        <Row label="Backend Online" ok={backendOnline} />
        <Row label="AI Connected" ok={aiConnected} />
        <Row label="Vehicle Detection" ok={vehicleDetectionRunning} />
        <div className="mt-1 text-[12px] text-slate-400">
          Last heartbeat:{' '}
          <span className="text-slate-200">
            {lastHeartbeatAt ? new Date(lastHeartbeatAt).toLocaleTimeString() : '—'}
          </span>
        </div>
      </div>
    </section>
  )
}

function Row({ label, ok }: { label: string; ok: boolean }) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-3 py-2">
      <div className="text-sm text-slate-200">{label}</div>
      <div className="flex items-center gap-2">
        <div className={'size-2 rounded-full ' + dotClass(ok)} />
        <div className={'text-xs font-semibold ' + (ok ? 'text-emerald-200' : 'text-rose-200')}>
          {ok ? 'OK' : 'DOWN'}
        </div>
      </div>
    </div>
  )
}
