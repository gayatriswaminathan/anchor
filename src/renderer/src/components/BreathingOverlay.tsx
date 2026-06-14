import { useEffect, useState } from 'react'

interface Payload {
  title: string
  body: string
  meta?: Record<string, unknown>
}
interface Props {
  payload: Payload
  onResolve: (o: 'accepted' | 'dismissed' | 'snoozed') => void
}

type Phase = 'Breathe in' | 'Hold' | 'Breathe out' | 'Hold'
const PHASES: Phase[] = ['Breathe in', 'Hold', 'Breathe out', 'Hold']

export default function BreathingOverlay({ payload, onResolve }: Props): JSX.Element {
  const meta = (payload.meta ?? {}) as {
    inhaleSec?: number
    holdSec?: number
    exhaleSec?: number
    holdEmptySec?: number
    rounds?: number
  }
  const durations = [meta.inhaleSec ?? 4, meta.holdSec ?? 4, meta.exhaleSec ?? 4, meta.holdEmptySec ?? 4]
  const totalRounds = meta.rounds ?? 4

  const [phaseIdx, setPhaseIdx] = useState(0)
  const [round, setRound] = useState(1)

  useEffect(() => {
    const ms = durations[phaseIdx] * 1000
    const t = setTimeout(() => {
      const next = (phaseIdx + 1) % PHASES.length
      if (next === 0) {
        if (round >= totalRounds) {
          onResolve('accepted')
          return
        }
        setRound((r) => r + 1)
      }
      setPhaseIdx(next)
    }, ms)
    return () => clearTimeout(t)
  }, [phaseIdx, round])

  const expanding = PHASES[phaseIdx] === 'Breathe in'
  const scale = expanding ? 'scale-100' : PHASES[phaseIdx] === 'Breathe out' ? 'scale-50' : 'scale-75'

  return (
    <section className="rounded-2xl bg-slate-900 border border-teal-500/30 p-6 flex flex-col items-center gap-5">
      <p className="text-sm text-slate-400">
        Round {round} / {totalRounds}
      </p>
      <div className="relative h-40 w-40 flex items-center justify-center">
        <div
          className={`absolute h-40 w-40 rounded-full bg-teal-500/20 border border-teal-400/40 transition-transform duration-[3500ms] ease-in-out ${scale}`}
        />
        <span className="relative text-lg font-medium text-teal-200">{PHASES[phaseIdx]}</span>
      </div>
      <button
        onClick={() => onResolve('dismissed')}
        className="text-xs text-slate-500 hover:text-slate-300 transition-colors"
      >
        End early
      </button>
    </section>
  )
}
