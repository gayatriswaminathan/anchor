import { useState } from 'react'

interface Props {
  onSubmit: (value: number) => void
  onClose: () => void
}

const LEVELS = [
  { label: 'Calm', value: 0.1 },
  { label: 'Okay', value: 0.35 },
  { label: 'Tense', value: 0.6 },
  { label: 'Frazzled', value: 0.85 }
]

export default function CheckIn({ onSubmit, onClose }: Props): JSX.Element {
  const [selected, setSelected] = useState<number | null>(null)

  return (
    <section className="rounded-2xl bg-slate-900 border border-slate-800 p-5 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">How are you right now?</h2>
        <button onClick={onClose} className="text-slate-500 hover:text-slate-300 text-sm">
          ✕
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {LEVELS.map((l) => (
          <button
            key={l.label}
            onClick={() => setSelected(l.value)}
            className={`rounded-xl py-3 text-sm font-medium transition-colors border ${
              selected === l.value
                ? 'bg-teal-500 text-slate-950 border-teal-400'
                : 'bg-slate-800 border-slate-700 hover:bg-slate-700'
            }`}
          >
            {l.label}
          </button>
        ))}
      </div>
      <button
        disabled={selected === null}
        onClick={() => selected !== null && onSubmit(selected)}
        className="rounded-xl bg-teal-500 disabled:opacity-40 hover:bg-teal-400 text-slate-950 font-medium py-2.5 text-sm transition-colors"
      >
        Log it
      </button>
    </section>
  )
}
