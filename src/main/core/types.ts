/**
 * Anchor core types — the contracts the whole engine is built on.
 * Everything else (signal sources, interventions) plugs into these.
 */

/** A normalized strain reading at a moment in time, 0..1. */
export interface StrainSample {
  /** 0 = relaxed, 1 = maximum sustained strain. */
  value: number
  /** When the sample was taken (epoch ms). */
  at: number
  /** Which source produced it (for debugging / weighting). */
  source: string
}

/**
 * A SignalSource emits StrainSamples. Activity-based, self-report, or anything
 * else are all just implementations of this — that's the pluggability the
 * decision record (DR-001) bets on.
 */
export interface SignalSource {
  readonly id: string
  /** Start emitting; call `emit` with each new sample. */
  start(emit: (sample: StrainSample) => void): void
  stop(): void
}

/** Health-battery snapshot the UI renders and the scheduler reads. */
export interface BatteryState {
  /** 0..100. Drains under sustained strain, recovers during breaks. */
  level: number
  /** True while the user is actively engaged in a break/intervention. */
  recovering: boolean
  updatedAt: number
}

/** Why the scheduler decided to surface (or hold) a nudge. */
export interface NudgeContext {
  battery: BatteryState
  /** Minutes since the last accepted break. */
  minutesSinceBreak: number
  /** Local hour 0..23 — used for late-night weighting / quiet hours. */
  hour: number
}

/** The result a user gives after a nudge is shown. */
export type NudgeOutcome = 'accepted' | 'dismissed' | 'snoozed'

/**
 * An Intervention is one kind of recovery prompt (break, breathing, etc.).
 * The registry picks one when the scheduler decides it's time.
 */
export interface Intervention {
  readonly id: string
  readonly title: string
  /** Higher = more likely to be picked when eligible. */
  readonly weight: number
  /** Is this intervention appropriate right now? */
  isEligible(ctx: NudgeContext): boolean
  /** Render payload handed to the renderer to display the overlay/card. */
  present(ctx: NudgeContext): InterventionPayload
}

export interface InterventionPayload {
  interventionId: string
  kind: 'break' | 'breathing' | 'journal' | 'guardrail'
  title: string
  body: string
  /** Optional structured config the renderer uses (e.g. breathing timings). */
  meta?: Record<string, unknown>
}

export interface AnchorPreferences {
  /** Minimum minutes between nudges. */
  minGapMinutes: number
  /** Maximum minutes of sustained work before a nudge is forced. */
  maxFocusMinutes: number
  /** Quiet hours (no nudges), [startHour, endHour). */
  quietHours: [number, number]
  /** Master toggle for the passive activity source. */
  activitySensing: boolean
}

export const DEFAULT_PREFERENCES: AnchorPreferences = {
  minGapMinutes: 25,
  maxFocusMinutes: 90,
  quietHours: [0, 7],
  activitySensing: true
}
