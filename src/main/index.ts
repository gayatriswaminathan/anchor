import { app, BrowserWindow, ipcMain, Tray, Menu, nativeImage } from 'electron'
import { join } from 'path'
import { AnchorEngine } from './core/engine'
import { BreakNudge } from './interventions/break-nudge'
import { Breathing } from './interventions/breathing'
import { MoodJournal } from './interventions/mood-journal'
import { SessionGuardrail } from './interventions/session-guardrail'
import type { InterventionPayload } from './core/types'

let tray: Tray | null = null
let win: BrowserWindow | null = null
let engine: AnchorEngine | null = null

function createWindow(): BrowserWindow {
  const w = new BrowserWindow({
    width: 420,
    height: 560,
    show: false,
    resizable: false,
    fullscreenable: false,
    title: 'Anchor',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  if (process.env['ELECTRON_RENDERER_URL']) {
    w.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    w.loadFile(join(__dirname, '../renderer/index.html'))
  }
  // Show the dashboard once it's painted (it's a tray app, but first-run should
  // be visible). The tray menu can re-open it after you close the window.
  w.on('ready-to-show', () => w.show())
  return w
}

/** Crude foreground check — replace with a platform-native check later. */
function isClaudeForeground(): boolean {
  // Stub: until a native active-window check is wired, assume true so the
  // activity weight applies. Tracked as a follow-up, not a silent gap.
  return true
}

function buildEngine(): AnchorEngine {
  const e = new AnchorEngine(
    {
      onNudge: (payload: InterventionPayload) => {
        win?.webContents.send('anchor:nudge', payload)
        if (win && !win.isVisible()) win.show()
      },
      onBattery: (state) => win?.webContents.send('anchor:battery', state),
      isClaudeForeground
    },
    {}
  )
  // Register interventions: two live, two stubs (weight 0 / ineligible).
  e.registry
    .register(new BreakNudge())
    .register(new Breathing())
    .register(new MoodJournal())
    .register(new SessionGuardrail())
  return e
}

function createTray(): void {
  // A 1px transparent placeholder; ship a real template image in resources/.
  const icon = nativeImage.createEmpty()
  tray = new Tray(icon)
  tray.setToolTip('Anchor — wellness for deep work')
  const menu = Menu.buildFromTemplate([
    { label: 'Open Anchor', click: () => win?.show() },
    { label: 'Quick check-in', click: () => win?.webContents.send('anchor:open-checkin') },
    { type: 'separator' },
    { label: 'Quit', click: () => app.quit() }
  ])
  tray.setContextMenu(menu)
}

app.whenReady().then(() => {
  win = createWindow()
  createTray()
  engine = buildEngine()
  engine.start()

  // IPC from the renderer.
  ipcMain.on('anchor:report-stress', (_e, value: number) => engine?.reportStress(value))
  ipcMain.on('anchor:resolve-nudge', (_e, outcome) => engine?.resolveNudge(outcome))
  ipcMain.handle('anchor:get-interventions', () =>
    engine?.registry.list().map((i) => ({ id: i.id, title: i.title, weight: i.weight }))
  )

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) win = createWindow()
  })
})

// Anchor is a tray app — keep running when the window closes.
app.on('window-all-closed', () => {
  // intentionally do not quit on macOS / tray app
})

app.on('before-quit', () => engine?.stop())
