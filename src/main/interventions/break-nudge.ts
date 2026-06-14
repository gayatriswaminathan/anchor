import type { Intervention, InterventionPayload, NudgeContext } from '../core/types'

/**
 * BreakNudge — the bread-and-butter intervention: a short micro-break, varied
 * each time (eye rest / hydration / stretch) so it doesn't get stale.
 */
const BREAKS = [
  {
    title: 'Rest your eyes',
    body: 'Look at something ~20 feet away for 20 seconds. Let your focus soften.'
  },
  {
    title: 'Hydrate',
    body: 'Grab a glass of water. Even mild dehydration nudges up perceived stress.'
  },
  {
    title: 'Unlock your shoulders',
    body: 'Roll your shoulders back 5 times and drop them away from your ears.'
  },
  {
    title: 'Stand & reset',
    body: 'Stand up, take three slow breaths, and look out a window if you can.'
  }
]

export class BreakNudge implements Intervention {
  readonly id = 'break-nudge'
  readonly title = 'Micro-break'
  readonly weight = 3

  isEligible(_ctx: NudgeContext): boolean {
    return true
  }

  present(_ctx: NudgeContext): InterventionPayload {
    const pick = BREAKS[Math.floor(Math.random() * BREAKS.length)]
    return {
      interventionId: this.id,
      kind: 'break',
      title: pick.title,
      body: pick.body,
      meta: { durationSec: 30 }
    }
  }
}
