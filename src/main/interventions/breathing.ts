import type { Intervention, InterventionPayload, NudgeContext } from '../core/types'

/**
 * Breathing — a guided box-breathing overlay (4-4-4-4). Weighted to appear more
 * when the battery is low (i.e. sustained strain), since it's the stronger
 * down-regulation tool. The renderer animates the cycle from `meta`.
 */
export class Breathing implements Intervention {
  readonly id = 'breathing'
  readonly title = 'Box breathing'
  readonly weight = 2

  isEligible(ctx: NudgeContext): boolean {
    // Prefer breathing when the battery is genuinely low.
    return ctx.battery.level <= 60
  }

  present(_ctx: NudgeContext): InterventionPayload {
    return {
      interventionId: this.id,
      kind: 'breathing',
      title: 'Box breathing',
      body: 'Follow the box: breathe in, hold, out, hold — four counts each. Four rounds.',
      meta: { inhaleSec: 4, holdSec: 4, exhaleSec: 4, holdEmptySec: 4, rounds: 4 }
    }
  }
}
