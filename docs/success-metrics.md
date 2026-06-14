# Launch Success & False-Positives — Anchor — 2026-06-13

> Pattern #6. Lock the success metric before launch; pre-register what would *look* like success but isn't.

## Primary success metric
- **Metric:** weekly **nudge-acceptance rate** among activated users — % of surfaced nudges a user actually engages with (does the breathing exercise / takes the break) rather than dismissing. A rate tied to value, not a vanity count.
- **Target:** ≥ 35% acceptance sustained past week 2, for ≥ 40% of activated users.
- **Leading indicator:** day-1 → day-3 retention of the tray app running (if they quit it day one, nothing else matters).

## Activation criterion
A user is **activated** when they've accepted ≥ 3 nudges across ≥ 2 distinct days within their first week — i.e. the loop has actually helped them step away more than once.

## Guardrail metrics (must not regress)
- **Interruption annoyance:** dismiss-without-engage rate stays < 50% (above that, we're nagging, not helping).
- **Resource cost:** idle CPU < 1%, RAM < 150 MB (a wellness app that heats your laptop is self-defeating).
- **Privacy:** zero network egress in local-only mode (assert in tests).

## False positives — "what would fool us"
| # | Looks like success because… | …but it's fake if | Evidence that tells real from fake |
|---|---|---|---|
| 1 | Install spike from a Show HN / Reddit post | the tray app is quit within a day | day-1→day-3 app-running retention curve |
| 2 | High nudge *acceptance* in week 1 | it's pure novelty and decays by week 3 | acceptance-rate cohort curve over 3+ weeks |
| 3 | Friendly engineers (your network) love it | they're being kind, not signaling need | exclude known-contact installs from the metric |
| 4 | Users keep it open all day | but never engage a nudge (it's just running) | acceptance rate, not uptime, is primary |

## Reporting cadence
- **Weekly:** activation funnel (install → 3 nudges/2 days), acceptance-rate cohort curve.
- **At any boundary event:** re-check against the false-positive list before calling a win (pattern #9).

## Readout checklist (post-launch)
- [ ] Did we hit acceptance ≥ 35% past week 2 — and is it real (not a listed false positive)?
- [ ] Did any guardrail regress (annoyance / CPU / egress)?
- [ ] Feed lessons into a scored retro (pattern #3).
