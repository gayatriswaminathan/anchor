import type { Intervention, InterventionPayload, NudgeContext } from '../core/types'

/**
 * SessionGuardrail — STUB (parking-lot in scope.md). The "you've been heads-down
 * 90 min — step away" prompt. Disabled until the battery model is proven to
 * track felt strain (see DR-001 "where this could be wrong"). Left wired so the
 * abstraction is exercised.
 */
export class SessionGuardrail implements Intervention {
  readonly id = 'session-guardrail'
  readonly title = 'Step away'
  readonly weight = 0

  isEligible(_ctx: NudgeContext): boolean {
    return false // stub: not yet active
  }

  present(ctx: NudgeContext): InterventionPayload {
    return {
      interventionId: this.id,
      kind: 'guardrail',
      title: 'Time to step away',
      body: `Stub — you've been heads-down for ${ctx.minutesSinceBreak} min. A real walk-away prompt will live here.`,
      meta: { stub: true }
    }
  }
}
