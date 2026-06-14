# Anchor

A desktop wellness companion for engineers who live in **Claude Desktop**. Anchor passively senses sustained work strain and nudges short recovery breaks — eye rest, breathing, hydration, stepping away — so stress doesn't compound across a workday.

> **Status:** v0.1 framework skeleton. ⏳ Unvalidated (built before user research — see [`docs/diligence-debt.md`](docs/diligence-debt.md)). Codename "Anchor" pending name clearance.

## Principles
- **Local-only.** No cloud, no account, no telemetry in v1.
- **No content capture.** Reads input *intensity* (event rate, idle gaps) only — never what you type.
- **Serves the engineer, never their manager.** No surveillance, no team dashboards.

See [`docs/scope-and-non-goals.md`](docs/scope-and-non-goals.md) for the full scope contract.

## Architecture — the framework

The whole product is a small, swappable engine. Every product decision is a *part swap*, not a rewrite.

```
src/main/core/
  types.ts            # the contracts: SignalSource, Intervention, BatteryState…
  signal-source.ts    # ActivitySignalSource (privacy-safe) · SelfReportSignalSource · Simulated fallback
  health-battery.ts   # the drain/recover model
  intervention.ts     # weighted-random registry of interventions
  scheduler.ts        # decides WHEN to nudge (battery + time + jitter, quiet hours)
  engine.ts           # composes it all into the running loop
src/main/interventions/
  break-nudge.ts      # ✅ live  — varied micro-breaks
  breathing.ts        # ✅ live  — box-breathing overlay
  mood-journal.ts     # ⏳ stub  — parking-lot
  session-guardrail.ts# ⏳ stub  — parking-lot
src/main/index.ts     # Electron host: tray, window, IPC
src/preload/index.ts  # the minimal, sandboxed bridge
src/renderer/         # React + Tailwind UI (dashboard, nudge card, breathing, check-in)
```

**To add an intervention:** implement `Intervention` and `registry.register(...)` it. **To change how stress is sensed:** implement `SignalSource`. That's the extent of it.

## Run it

Requires [Bun](https://bun.sh). The native activity module (`uiohook-napi`) needs a per-platform rebuild; without it, Anchor falls back to a **simulated signal** so the app still runs in dev.

```bash
bun install
bun run native:rebuild   # optional — enables real activity sensing
bun run dev              # launches the Electron app
```

Build installers: `bun run build:mac` / `build:win` / `build:linux`.

## Validate before you scale
The first job isn't features — it's paying down [`docs/diligence-debt.md`](docs/diligence-debt.md): talk to 5 engineers who live in Claude Desktop and test whether passive sensing nudges at *useful* moments, or whether a plain timer would do. Success metrics and the "what would fool us" list are in [`docs/success-metrics.md`](docs/success-metrics.md).

## Inspiration
Concept and stack informed by open-source desktop wellness apps for developers (activity-driven "health battery," randomized break logic). Anchor's adaptations and code are original.
