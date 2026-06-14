interface Props {
  battery: { level: number; recovering: boolean }
  onCheckIn: () => void
}

export default function Dashboard({ battery, onCheckIn }: Props): JSX.Element {
  const tone =
    battery.level > 60 ? 'text-teal-400' : battery.level > 30 ? 'text-amber-400' : 'text-rose-400'
  const bar =
    battery.level > 60 ? 'bg-teal-400' : battery.level > 30 ? 'bg-amber-400' : 'bg-rose-400'

  return (
    <section className="rounded-2xl bg-slate-900/60 border border-slate-800 p-5 flex flex-col gap-4">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-500">Health battery</p>
          <p className={`text-4xl font-semibold ${tone}`}>{battery.level}%</p>
        </div>
        <p className="text-xs text-slate-500">
          {battery.recovering ? 'recovering…' : 'tracking strain'}
        </p>
      </div>

      <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
        <div className={`h-full ${bar} transition-all duration-500`} style={{ width: `${battery.level}%` }} />
      </div>

      <button
        onClick={onCheckIn}
        className="mt-1 rounded-xl bg-slate-800 hover:bg-slate-700 transition-colors py-2.5 text-sm font-medium"
      >
        Quick check-in
      </button>
    </section>
  )
}
