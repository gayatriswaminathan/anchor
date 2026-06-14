import BreathingOverlay from './BreathingOverlay'

interface Payload {
  interventionId: string
  kind: 'break' | 'breathing' | 'journal' | 'guardrail'
  title: string
  body: string
  meta?: Record<string, unknown>
}
interface Props {
  payload: Payload
  onResolve: (o: 'accepted' | 'dismissed' | 'snoozed') => void
}

export default function NudgeCard({ payload, onResolve }: Props): JSX.Element {
  if (payload.kind === 'breathing') {
    return <BreathingOverlay payload={payload} onResolve={onResolve} />
  }

  return (
    <section className="rounded-2xl bg-teal-500/10 border border-teal-500/30 p-5 flex flex-col gap-3">
      <p className="text-xs uppercase tracking-wide text-teal-300">Time for a moment</p>
      <h2 className="text-xl font-semibold">{payload.title}</h2>
      <p className="text-sm text-slate-300">{payload.body}</p>
      <div className="flex gap-2 mt-1">
        <button
          onClick={() => onResolve('accepted')}
          className="flex-1 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-medium py-2.5 text-sm transition-colors"
        >
          Done
        </button>
        <button
          onClick={() => onResolve('snoozed')}
          className="rounded-xl bg-slate-800 hover:bg-slate-700 px-4 py-2.5 text-sm transition-colors"
        >
          Snooze
        </button>
        <button
          onClick={() => onResolve('dismissed')}
          className="rounded-xl bg-slate-800 hover:bg-slate-700 px-4 py-2.5 text-sm transition-colors"
        >
          Skip
        </button>
      </div>
    </section>
  )
}
