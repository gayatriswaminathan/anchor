import { HealthBattery } from './health-battery'
import { InterventionRegistry } from './intervention'
import { Scheduler } from './scheduler'
import { ActivitySignalSource, SelfReportSignalSource } from './signal-source'
import type {
  AnchorPreferences,
  BatteryState,
  InterventionPayload,
  NudgeContext,
  NudgeOutcome,
  SignalSource,
  StrainSample
} from './types'
import { DEFAULT_PREFERENCES } from './types'

export interface EngineHooks {
  /** Surface a nudge to the user (the host wires this to a window/overlay). */
  onNudge: (payload: InterventionPayload) => void
  /** Battery changed — host pushes this to the dashboard. */
  onBattery?: (state: BatteryState) => void
  /** Is Claude Desktop the foreground app right now? */
  isClaudeForeground?: () => boolean
}

/**
 * AnchorEngine — composes the core pieces into the running loop:
 *   signal sources → battery → (tick) → scheduler decides → registry picks →
 *   onNudge. The host (Electron main) owns windows/tray/IPC and just calls in.
 *
 * This is the "framework" the kit asked us to build: every product decision is
 * a swap of a part here, not a rewrite.
 */
export class AnchorEngine {
  readonly battery = new HealthBattery()
  readonly registry = new InterventionRegistry()
  readonly selfReport = new SelfReportSignalSource()
  private readonly scheduler: Scheduler
  private readonly activity: ActivitySignalSource
  private readonly sources: SignalSource[]
  private prefs: AnchorPreferences
  private lastBreakAt = Date.now()
  private tick: ReturnType<typeof setInterval> | null = null

  constructor(
    private hooks: EngineHooks,
    prefs: Partial<AnchorPreferences> = {}
  ) {
    this.prefs = { ...DEFAULT_PREFERENCES, ...prefs }
    this.scheduler = new Scheduler(this.prefs)
    this.activity = new ActivitySignalSource(hooks.isClaudeForeground)
    this.sources = [this.activity, this.selfReport]
  }

  start(): void {
    const ingest = (s: StrainSample): void => {
      this.battery.ingest(s)
      this.hooks.onBattery?.(this.battery.state)
    }
    if (this.prefs.activitySensing) this.activity.start(ingest)
    this.selfReport.start(ingest)

    // Decision loop, every 30s.
    this.tick = setInterval(() => this.evaluate(), 30_000)
  }

  stop(): void {
    if (this.tick) clearInterval(this.tick)
    this.tick = null
    this.sources.forEach((s) => s.stop())
  }

  setPreferences(p: Partial<AnchorPreferences>): void {
    this.prefs = { ...this.prefs, ...p }
    this.scheduler.setPreferences(this.prefs)
  }

  /** Called by the host when a self-report check-in comes from the UI. */
  reportStress(value: number): void {
    this.selfReport.report(value)
  }

  /** Record the user's response to a shown nudge. */
  resolveNudge(outcome: NudgeOutcome): void {
    if (outcome === 'accepted') {
      this.lastBreakAt = Date.now()
      this.battery.beginRecovery()
      // Recovery is finite — end it after a short window.
      setTimeout(() => this.battery.endRecovery(), 45_000)
    }
    // 'dismissed' / 'snoozed' just let the scheduler's min-gap apply.
  }

  private context(): NudgeContext {
    return {
      battery: this.battery.state,
      minutesSinceBreak: (Date.now() - this.lastBreakAt) / 60_000,
      hour: new Date().getHours()
    }
  }

  private evaluate(): void {
    const ctx = this.context()
    if (!this.scheduler.shouldNudge(ctx)) return
    const intervention = this.registry.pick(ctx)
    if (!intervention) return
    this.scheduler.markNudged()
    this.hooks.onNudge(intervention.present(ctx))
  }
}
