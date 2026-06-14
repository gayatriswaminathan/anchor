import type { AnchorPreferences, NudgeContext } from './types'

/**
 * Scheduler — decides *whether* to nudge right now. It blends three pressures:
 *   1. battery depletion (low battery → nudge),
 *   2. time since the last break (approaching maxFocus → nudge),
 *   3. randomized jitter (so prompts don't become a predictable metronome).
 * It also hard-respects quiet hours and the minimum gap between nudges.
 */
export class Scheduler {
  private lastNudgeAt = 0

  constructor(private prefs: AnchorPreferences) {}

  setPreferences(prefs: AnchorPreferences): void {
    this.prefs = prefs
  }

  markNudged(at = Date.now()): void {
    this.lastNudgeAt = at
  }

  /** Returns true if a nudge should be surfaced now. */
  shouldNudge(ctx: NudgeContext, rng: () => number = Math.random): boolean {
    const { quietHours, minGapMinutes, maxFocusMinutes } = this.prefs

    // Quiet hours: never nudge.
    const [qStart, qEnd] = quietHours
    const inQuiet =
      qStart <= qEnd ? ctx.hour >= qStart && ctx.hour < qEnd : ctx.hour >= qStart || ctx.hour < qEnd
    if (inQuiet) return false

    // Respect the minimum gap since the last nudge.
    const minsSinceNudge = (Date.now() - this.lastNudgeAt) / 60_000
    if (this.lastNudgeAt !== 0 && minsSinceNudge < minGapMinutes) return false

    // Hard ceiling: too long heads-down → force it.
    if (ctx.minutesSinceBreak >= maxFocusMinutes) return true

    // Pressure from a draining battery (0..1).
    const batteryPressure = 1 - ctx.battery.level / 100

    // Pressure from elapsed focus time (0..1).
    const timePressure = Math.min(1, ctx.minutesSinceBreak / maxFocusMinutes)

    // Combined pressure, lightly jittered so timing feels organic.
    const pressure = 0.6 * batteryPressure + 0.4 * timePressure
    const jitter = 0.15 * (rng() - 0.5)
    return pressure + jitter >= 0.7
  }
}
