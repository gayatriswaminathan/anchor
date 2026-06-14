# Decision Record — DR-001 — Form factor & core architecture

> Pattern #13. Logged with evidence cited.

- **Date:** 2026-06-13
- **Owner of the call:** Gayatri Swaminathan
- **Status:** accepted
- **Phase:** Build (entered build-first; validation debt logged)

## Context
First product through the TPM Builder Mode kit: a wellness app to help engineers who live in Claude Desktop manage stress. Inspiration: Arokiyam (cross-platform Electron app that reads keyboard/mouse activity as stress signals, runs a "health battery," and nudges breaks). We need a form factor, a stress-sensing approach, and a v1 scope that lets the framework prove itself.

## Options considered

**Form factor**
1. **Electron desktop app** — can passively sense activity *and* interrupt with overlays + tray. Heaviest. ✅ chosen.
2. Menu-bar/tray only — lighter, but weak interruption surface.
3. Web app — fastest, but can't sense native activity or overlay. ❌ kills the core mechanic.
4. Claude Desktop extension/MCP — novel, but no stable surface to passively sense strain yet. Parked.

**Stress signal**
1. Activity-based — passive, zero effort, but noisy.
2. Self-report — honest, but high friction.
3. **Hybrid** — activity proxy triggers, user confirms. Best signal. ✅ chosen, behind a pluggable interface.
4. Time-based — simplest, but ignores actual strain.

## Decision
- **Electron desktop app** (tray + overlays), reusing Arokiyam's validated stack: Electron + electron-vite + React + Tailwind + Bun, `uiohook-napi` for global activity events.
- **Hybrid signal**, implemented as a pluggable `SignalSource` so activity-based and self-report are swappable providers; Claude Desktop foreground time is an input weight.
- **v1 = the framework + two reference interventions** (break-nudge, breathing). Mood-journal and session-guardrail are scaffolded stubs.

## Evidence cited
- Arokiyam ships this exact stack to Win/Mac/Linux today (`uiohook-napi`, electron-vite, health-battery model) — de-risks the technical path. (Inspiration repo, v1.5.0.)
- The kit's own scope discipline (#5): the differentiator is *the wedge* (engineers in Claude Desktop) + *privacy posture* (local-only, no content capture), not feature count.
- No user-demand evidence yet — see Consequences.

## Consequences
- Commits us to native build tooling and per-OS packaging (real cost), but that's reversible and copies a proven path.
- The pluggable `SignalSource` / `Intervention` design means the bet is on the *engine*, not on any one feature — cheap to pivot the signal or interventions later.
- **We are building before validation.** Logged as diligence debt (pattern #7), to be paid down with ≥5 target-user conversations.

## Where this could be wrong
The biggest risk isn't technical — Arokiyam proves the build. It's that activity-intensity is a poor proxy for *felt* stress (a calm engineer can type fast; a stressed one can stare at a wall). If the battery model doesn't track felt strain, the nudges will fire at the wrong moments and acceptance will crater. The hybrid check-in is the hedge, but I may be over-confident that passive sensing adds enough signal over a plain timer to justify the native-app cost. That's the thing to validate first.
