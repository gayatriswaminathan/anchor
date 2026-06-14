import type { Intervention, NudgeContext } from './types'

/**
 * InterventionRegistry — holds the available interventions and picks one when
 * the scheduler decides it's time. Selection is weighted-random among the
 * *eligible* ones, which avoids the rigid-reminder fatigue Arokiyam calls out:
 * the user can't perfectly predict which prompt they'll get.
 */
export class InterventionRegistry {
  private readonly items: Intervention[] = []

  register(intervention: Intervention): this {
    this.items.push(intervention)
    return this
  }

  list(): readonly Intervention[] {
    return this.items
  }

  /** Weighted-random pick among eligible interventions, or null if none apply. */
  pick(ctx: NudgeContext, rng: () => number = Math.random): Intervention | null {
    const eligible = this.items.filter((i) => i.isEligible(ctx))
    if (eligible.length === 0) return null

    const total = eligible.reduce((sum, i) => sum + Math.max(0, i.weight), 0)
    if (total <= 0) return eligible[Math.floor(rng() * eligible.length)]

    let roll = rng() * total
    for (const i of eligible) {
      roll -= Math.max(0, i.weight)
      if (roll <= 0) return i
    }
    return eligible[eligible.length - 1]
  }
}
