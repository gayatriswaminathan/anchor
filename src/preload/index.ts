import { contextBridge, ipcRenderer } from 'electron'

/**
 * Preload — the only bridge between the sandboxed renderer and main. We expose a
 * tiny, explicit API surface (no nodeIntegration), per the security posture.
 */
const api = {
  /** Push a self-report stress value (0..1) from a check-in. */
  reportStress: (value: number): void => ipcRenderer.send('anchor:report-stress', value),
  /** Tell main how the user responded to a nudge. */
  resolveNudge: (outcome: 'accepted' | 'dismissed' | 'snoozed'): void =>
    ipcRenderer.send('anchor:resolve-nudge', outcome),
  /** Subscribe to nudges. Returns an unsubscribe fn. */
  onNudge: (cb: (payload: unknown) => void): (() => void) => {
    const h = (_e: unknown, p: unknown): void => cb(p)
    ipcRenderer.on('anchor:nudge', h)
    return () => ipcRenderer.removeListener('anchor:nudge', h)
  },
  /** Subscribe to battery updates. Returns an unsubscribe fn. */
  onBattery: (cb: (state: unknown) => void): (() => void) => {
    const h = (_e: unknown, s: unknown): void => cb(s)
    ipcRenderer.on('anchor:battery', h)
    return () => ipcRenderer.removeListener('anchor:battery', h)
  },
  onOpenCheckIn: (cb: () => void): (() => void) => {
    const h = (): void => cb()
    ipcRenderer.on('anchor:open-checkin', h)
    return () => ipcRenderer.removeListener('anchor:open-checkin', h)
  }
}

contextBridge.exposeInMainWorld('anchor', api)

export type AnchorApi = typeof api
