import type { SignalSource, StrainSample } from './types'

/**
 * ActivitySignalSource — derives a strain proxy from global input *intensity*.
 *
 * PRIVACY (non-goal #2 in scope): we read the *rate* of input events and idle
 * gaps only. We never read key codes or content. uiohook gives us raw events;
 * we immediately reduce them to a count and discard everything else.
 *
 * The native `uiohook-napi` module needs a per-platform rebuild. So we load it
 * lazily and fall back to a SimulatedSignalSource if it isn't available — the
 * framework runs in dev without a native build.
 */
export class ActivitySignalSource implements SignalSource {
  readonly id = 'activity'
  private events = 0
  private timer: ReturnType<typeof setInterval> | null = null
  private uiohook: { start(): void; stop(): void; on(e: string, cb: () => void): void } | null = null
  private claudeForeground: () => boolean

  /**
   * @param isClaudeForeground hook the host can supply to weight strain higher
   *        when Claude Desktop is the active app. Defaults to always-true.
   */
  constructor(isClaudeForeground?: () => boolean) {
    this.claudeForeground = isClaudeForeground ?? (() => true)
  }

  start(emit: (sample: StrainSample) => void): void {
    try {
      // Lazy require so a missing native build doesn't crash the app.
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { uIOhook } = require('uiohook-napi')
      this.uiohook = uIOhook
      const bump = (): void => {
        this.events += 1
      }
      uIOhook.on('keydown', bump)
      uIOhook.on('mousemove', bump)
      uIOhook.on('wheel', bump)
      uIOhook.on('click', bump)
      uIOhook.start()
    } catch {
      console.warn('[anchor] uiohook-napi unavailable — falling back to simulated signal')
      new SimulatedSignalSource().start(emit)
      return
    }

    // Sample once a minute: convert event count → 0..1 strain.
    this.timer = setInterval(() => {
      const raw = this.events
      this.events = 0
      // ~600 events/min is "intense"; saturate above that.
      let value = Math.min(1, raw / 600)
      if (this.claudeForeground()) value = Math.min(1, value * 1.2)
      emit({ value, at: Date.now(), source: this.id })
    }, 60_000)
  }

  stop(): void {
    if (this.timer) clearInterval(this.timer)
    this.timer = null
    try {
      this.uiohook?.stop()
    } catch {
      /* ignore */
    }
  }
}

/**
 * SelfReportSignalSource — the hybrid confirm. The renderer pushes a 0..1
 * stress value from a one-tap check-in; we surface it as a sample.
 */
export class SelfReportSignalSource implements SignalSource {
  readonly id = 'self-report'
  private emit: ((s: StrainSample) => void) | null = null

  start(emit: (sample: StrainSample) => void): void {
    this.emit = emit
  }

  /** Called by the host when a check-in arrives from the UI. */
  report(value: number): void {
    this.emit?.({ value: clamp01(value), at: Date.now(), source: this.id })
  }

  stop(): void {
    this.emit = null
  }
}

/** Dev fallback: a gentle sine-ish wave so the engine has something to chew on. */
export class SimulatedSignalSource implements SignalSource {
  readonly id = 'simulated'
  private timer: ReturnType<typeof setInterval> | null = null
  private t = 0

  start(emit: (sample: StrainSample) => void): void {
    this.timer = setInterval(() => {
      this.t += 1
      const value = 0.5 + 0.5 * Math.sin(this.t / 6)
      emit({ value, at: Date.now(), source: this.id })
    }, 5_000)
  }

  stop(): void {
    if (this.timer) clearInterval(this.timer)
    this.timer = null
  }
}

function clamp01(n: number): number {
  return Math.min(1, Math.max(0, n))
}
