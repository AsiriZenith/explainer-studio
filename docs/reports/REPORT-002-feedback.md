# REPORT-002 — Creative director feedback & decisions
Date: 2026-12-05 · Applies to: docs/reports/REPORT-002.md · Status: **approved with changes**

## Decisions on the report's questions

| # | Question | Decision |
|---|---|---|
| 1 | Script | **Approved** with the two fixes below. |
| 2 | Structure | **Approved:** 15 scenes, algorithms = overview + 4 scenes. |
| 3 | Vertical slice | **S02 + S04 + S08.** For the slice, S04's mask-wipe opens onto **S08** (S05 is not built in the slice). |
| 4 | EP02 | **Consistent Hashing** (keep the S15 teaser). |
| 5 | TASK-003 scope | **Slice needs only:** NetworkGraph core + topology changes over time (S04: node entrances, glide, LB materialise, edge re-route) + extension **(d)** (badges, request tags, service rings — S08). **Deferred** to a later task before the full build: **(a)** direct mode + capacity/queue/503 (S01, S03), **(b)** IP-hash pool change + session markers + hash chip (S09), **(c)** LB failover (S12). Design the API so these can be added without breaking it. |
| 6 | Toy hash on screen | **Yes**, labelled "toy hash", with the off-by-one fix below. |
| 7 | Think-holds | **3s (90f) each**, with a visible "Pause & think" cue (keep the ●●● dots, add the words). |
| 8 | Interview questions | **Approved.** |

## Required fixes (applied in TASK-002A via the generator, never by hand-editing frames)

1. **S09 off-by-one clarity.** Change the hash chip / key text from
   `326 mod 3 = 2 → Server 3` to **`326 mod 3 = 2 → index 2 → Server 3`** (keep "toy hash" tag).
   Apply the same "index → Server" form to B and C results and to the `mod 2` re-computation in B4.
2. **S13 think-holds 60f → 90f** (×3, +90f total). Cue during each hold: "Pause & think" (32px `ink2`)
   above the ●●● dots. Re-generate S13 and all later episode times (S14, S15) and the total runtime.

## Other notes
- Scratch helpers were copied to `docs/tools/ep01/` (gen.py, narration.txt, sim.py, sim2.py,
  timing.py), but **`frags.md` and `timing.json` are missing**, so `gen.py` cannot re-run. Recover or rebuild them in TASK-002A.
- `sim.py` / `sim2.py` are the **reference oracle** for TASK-003's tests: the TS `simulate()` must
  reproduce the storyboard's request tables exactly.
