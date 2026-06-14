import type { Intervention, InterventionPayload, NudgeContext } from '../core/types'

/**
 * MoodJournal — STUB (parking-lot in scope.md). Registered but disabled by
 * default. Build out only when ≥3 users say nudges alone don't help them notice
 * patterns. Kept here so the registry shape is proven end-to-end.
 */
export class MoodJournal implements Intervention {
  readonly id = 'mood-journal'
  readonly title = 'Quick mood check'
  readonly weight = 0 // 0 = never picked until we raise it

  isEligible(_ctx: NudgeContext): boolean {
    return false // stub: not yet active
  }

  present(_ctx: NudgeContext): InterventionPayload {
    return {
      interventionId: this.id,
      kind: 'journal',
      title: 'How are you feeling?',
      body: 'Stub — a quick stress/mood log with a trend view will live here.',
      meta: { stub: true }
    }
  }
}
