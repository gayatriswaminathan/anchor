import type { BatteryState, StrainSample } from './types'

/**
 * HealthBattery — the drain/recover model at the centre of Anchor.
 *
 * It drains while sustained strain is high and recovers while the user is on a
 * break. The model is deliberately simple and tunable: the bet (see DR-001) is
 * that the *engine* is right; the exact constants are what we'll calibrate
 * against real users once DD-001 (validation debt) is paid down.
 */
export class HealthBattery {
  private level = 100
  private recovering = false
  private lastTick = Date.now()

  /** How fast the battery drains at full strain, points per minute. */
  private readonly drainRate: number
  /** How fast it recovers during a break, points per minute. */
  private readonly recoverRate: number
  /** Strain below this is treated as restful (slow passive recovery). */
  private readonly restThreshold: number

  constructor(opts?: { drainRate?: number; recoverRate?: number; restThreshold?: number }) {
    this.drainRate = opts?.drainRate ?? 4
    this.recoverRate = opts?.recoverRate ?? 12
    this.restThreshold = opts?.restThreshold ?? 0.25
  }

  /** Feed a strain sample; advances the model by the elapsed time. */
  ingest(sample: StrainSample): void {
    const now = sample.at
    const minutes = Math.max(0, (now - this.lastTick) / 60_000)
    this.lastTick = now

    if (this.recovering) {
      this.level += this.recoverRate * minutes
    } else if (sample.value <= this.restThreshold) {
      // Idle / restful work: gentle passive recovery.
      this.level += this.recoverRate * 0.25 * minutes
    } else {
      // Strain scales the drain; sustained high strain drains fastest.
      this.level -= this.drainRate * sample.value * minutes
    }
    this.level = clamp(this.level, 0, 100)
  }

  beginRecovery(): void {
    this.recovering = true
  }

  endRecovery(): void {
    this.recovering = false
    this.lastTick = Date.now()
  }

  get state(): BatteryState {
    return { level: Math.round(this.level), recovering: this.recovering, updatedAt: this.lastTick }
  }
}

function clamp(n: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, n))
}
