# Scope & Non-Goals — Anchor — last updated 2026-06-13

> Pattern #5. The discipline is in what we deliberately don't do, and in the bar to change scope.

## What this delivers
A desktop wellness companion for engineers who spend long, intense sessions in Claude Desktop (and the IDE/terminal around it). Anchor senses sustained work strain passively, then nudges short, well-timed recovery breaks — eye rest, breathing, hydration, stepping away — to keep stress from compounding across a workday.

## Three things this deliberately does NOT do
1. **No clinical or mental-health claims, no diagnosis.** Anchor is a nudge tool, not a therapeutic device — because medical claims invite regulatory burden and false reassurance we can't stand behind pre-validation.
2. **No keystroke *content* capture, ever.** We read activity *intensity* (event rate, idle gaps), never what is typed — because the moment we log content we become a liability and a privacy non-starter for our exact audience.
3. **No cloud account or server in v1.** Everything is local-only — because the wedge audience (privacy-conscious engineers) will not install a wellness tool that phones home, and a backend is an irreversible cost before we've proven anyone wants the nudges.

## Anti-features (no, even under pressure)
- **Gamified streaks / guilt mechanics** — wellness tools that shame you into compliance backfire; we will not ship streak-loss anxiety.
- **Productivity surveillance / manager dashboards** — Anchor serves the engineer, never their boss. Selling aggregated "team wellness" telemetry is a permanent no.
- **Always-on webcam / biometric capture** — disproportionate intrusion for the value.

## In scope (v1 — the framework + two reference interventions)
- [ ] Core engine: pluggable `SignalSource`, `HealthBattery` model, `Intervention` registry, randomized `Scheduler` — serves the whole product
- [ ] Activity-based signal source (event-rate + continuous-session + late-night), with Claude Desktop foreground as a weight
- [ ] Optional one-tap self-report check-in (the hybrid confirm)
- [ ] Reference intervention: break-nudge (eye rest / hydration / stretch, randomized)
- [ ] Reference intervention: breathing overlay (box-breathing)
- [ ] Menu-bar/tray presence + a minimal dashboard showing the health battery
- [ ] Local-only persistence of preferences and a rolling activity window

## Parking lot (not now — with a trigger, not a vague "later")
| Item | Why deferred | Reconsider when… |
|---|---|---|
| Mood journaling + trends | scaffolded as a stub; not core to the nudge loop | ≥3 users say nudges alone don't help them notice patterns |
| Session guardrails ("step away after 90m") | stubbed; needs the battery model proven first | the battery model demonstrably tracks felt strain |
| Cloud sync / multi-device | violates local-only non-goal for now | a validated user need + a privacy model we'd stake our name on |
| Claude Desktop deep integration (MCP) | depends on a stable extension surface | the standalone app shows the nudges actually land |

## Bar to change scope
A change is accepted ONLY when:
1. ≥3 real target-users (engineers who live in Claude Desktop, used Anchor in the last 30 days) say they can't get value without it, AND
2. it serves the core nudge loop (or there's evidence we need a new loop), AND
3. the decision is logged in `docs/decisions/` with the evidence cited.

## Validation status (honest)
⏳ **Unvalidated.** Built before the 5 target-user conversations the kit calls for. This is a deliberate, *logged* debt — see `docs/diligence-debt.md`, not a silent skip (pattern #7).
