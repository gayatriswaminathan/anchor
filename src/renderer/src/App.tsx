import { useEffect, useState } from 'react'
import Dashboard from './components/Dashboard'
import NudgeCard from './components/NudgeCard'
import CheckIn from './components/CheckIn'

interface BatteryState {
  level: number
  recovering: boolean
}
interface NudgePayload {
  interventionId: string
  kind: 'break' | 'breathing' | 'journal' | 'guardrail'
  title: string
  body: string
  meta?: Record<string, unknown>
}

// Exposed by the preload bridge.
declare global {
  interface Window {
    anchor: {
      reportStress: (v: number) => void
      resolveNudge: (o: 'accepted' | 'dismissed' | 'snoozed') => void
      onNudge: (cb: (p: NudgePayload) => void) => () => void
      onBattery: (cb: (s: BatteryState) => void) => () => void
      onOpenCheckIn: (cb: () => void) => () => void
    }
  }
}

export default function App(): JSX.Element {
  const [battery, setBattery] = useState<BatteryState>({ level: 100, recovering: false })
  const [nudge, setNudge] = useState<NudgePayload | null>(null)
  const [checkInOpen, setCheckInOpen] = useState(false)

  useEffect(() => {
    const offBattery = window.anchor.onBattery((s) => setBattery(s))
    const offNudge = window.anchor.onNudge((p) => setNudge(p))
    const offCheck = window.anchor.onOpenCheckIn(() => setCheckInOpen(true))
    return () => {
      offBattery()
      offNudge()
      offCheck()
    }
  }, [])

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 flex flex-col gap-6">
      <header className="flex items-center gap-3">
        <div className="w-3 h-3 rounded-full bg-teal-400" />
        <h1 className="text-lg font-semibold tracking-tight">Anchor</h1>
        <span className="text-xs text-slate-500 ml-auto">deep-work wellness</span>
      </header>

      <Dashboard battery={battery} onCheckIn={() => setCheckInOpen(true)} />

      {nudge && (
        <NudgeCard
          payload={nudge}
          onResolve={(o) => {
            window.anchor.resolveNudge(o)
            setNudge(null)
          }}
        />
      )}

      {checkInOpen && (
        <CheckIn
          onSubmit={(v) => {
            window.anchor.reportStress(v)
            setCheckInOpen(false)
          }}
          onClose={() => setCheckInOpen(false)}
        />
      )}
    </div>
  )
}
