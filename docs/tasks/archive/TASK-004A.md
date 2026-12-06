# TASK-004A — NetworkGraph extensions (a) direct/queue/503, (b) IP-hash pool change, (c) LB failover

**Type:** kit features + tests + dev renders. **Prerequisite:** TASK-004B approved (camera/tint/sound exist,
so the dev renders use the final look). Run in `explainer-studio`.
**Output:** `_kit` extensions, oracle tests, dev MP4s, `docs/reports/REPORT-004A.md` · **Gate:** stop.

Scope from `docs/reports/REPORT-002-feedback.md` Q5 and the extension points in REPORT-003:
- **(a) direct mode + capacity/queue/503** for S01, S03 (oracle: `docs/tools/ep01/sim2.json` S01, `sim.json` S03).
  Load bar re-enabled for these scenes.
- **(b) IP-hash pool change + session markers + hash chip** for S09 (oracle: `sim.json` S09). Hash chip = stacked
  list per REPORT-002A-feedback Q1, "mod → index → Server" wording, "toy hash" tag.
- **(c) LB failover** (heartbeat, VIP chip, standby takeover) for S12 (oracle: `sim2.json` S12).
- All inputs from `scenarios.json`; story checks unchanged; tests for each extension (unit + oracle).
- Dev compositions `Dev-EP01-S01`, `-S03`, `-S09`, `-S12` with GraphCamera + chapter hue; independent review
  focused on correctness (picture = simulation) and legibility of the new elements.
