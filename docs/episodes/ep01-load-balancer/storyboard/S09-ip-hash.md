# S09 — Algorithm 4: IP hash

- Episode time (scratch): **2:52.4–3:26.3** · duration 33.9s · lead 15f + 81 words × 12f + tail 30f = **1017f**
- Scene type: ARCH (algorithm walk-through) · Transition in: hard cut · Big move: Server 3 leaves pool → re-hash
- Words: 81 · status: draft, scratch timing (words/2.5)

## Narration with beats

> **[B1: sub-label "4 · IP hash"; clients relabel "User A · 203.0.113.10", "User B · …21", "User C · …35"; packets carry the user letter]** Sometimes a user should stay on the same server, say, because their shopping cart lives in that server's memory. **[B2: rA1 leaves User A; hash chip at the LB computes "203+0+113+10 = 326 · 326 mod 3 = 2 → index 2 → Server 3" (toy hash, labelled); rA1 → s3; cart icon A appears on s3]** IP hash runs the client's IP address through a hash function and uses the result to pick a server. **[B3: rB1, rC1, rA2, rB2, rC2 (18f apart): B → s2, C → s1, A → s3 again; chip shows each result: "337 mod 3 = 1 → index 1 → Server 2" (B), "351 mod 3 = 0 → index 0 → Server 1" (C); carts B on s2, C on s1]** Same IP, same server, every time. That's a sticky session. **[B4: Server 3 leaves the pool (coral, removed); chip re-computes with mod 2: "326 mod 2 = 0 → index 0 → Server 1" (A), "351 mod 2 = 1 → index 1 → Server 2" (C), "337 mod 2 = 1 → index 1 → Server 2" (B); rA3 → s1, rC3 → s2, rB3 → s2: A and C land on servers without their cart (coral ✗ on cart)]** The catch: if a server dies, or you add a new one, many users suddenly hash somewhere else and lose their carts. **[B5: note card "Better: keep sessions in a shared store" fades in top-right]** That's why many teams keep sessions in a shared store instead.

## Beat list

| Beat | Trigger word | Frame (scene) | Episode time | Motion | Shot card · style-key / component | Hold |
|---|---|---|---|---|---|---|
| B1 | Sometimes | 15 | 2:52.9 | sub-label "4 · IP hash"; clients relabel "User A · 203.0.113.10", "User B · …21", "User C · …35"; packets carry the user letter | NetworkGraph | — |
| B2 | IP | 243 | 3:00.5 | rA1 leaves User A; hash chip at the LB computes "203+0+113+10 = 326 · 326 mod 3 = 2 → index 2 → Server 3" (toy hash, labelled); rA1 → s3; cart icon A appears on s3 | NetworkGraph (ipHash) + hash chip | ≥1s on result |
| B3 | Same | 471 | 3:08.1 | rB1, rC1, rA2, rB2, rC2 (18f apart): B → s2, C → s1, A → s3 again; chip shows each result: "337 mod 3 = 1 → index 1 → Server 2" (B), "351 mod 3 = 0 → index 0 → Server 1" (C); carts B on s2, C on s1 | NetworkGraph (ipHash) | — |
| B4 | The | 591 | 3:12.1 | Server 3 leaves the pool (coral, removed); chip re-computes with mod 2: "326 mod 2 = 0 → index 0 → Server 1" (A), "351 mod 2 = 1 → index 1 → Server 2" (C), "337 mod 2 = 1 → index 1 → Server 2" (B); rA3 → s1, rC3 → s2, rB3 → s2: A and C land on servers without their cart (coral ✗ on cart) | NetworkGraph (pool change → re-hash) | ≥1s |
| B5 | That's | 855 | 3:20.9 | note card "Better: keep sessions in a shared store" fades in top-right | paper-title-card · paper-title-card (takeaway variant) | ≥1.5s |

## Layout at scene end
- Base graph with clients relabelled "User A · 203.0.113.10", "User B · 203.0.113.21", "User C · 203.0.113.35" (IPs from the RFC 5737 documentation range; 36px mono for the IP).
- `s3` removed (coral, "OUT", edge gone).
- Cart icons: B's cart on `s2` ✓. A's cart was lost with `s3`. C's cart sits orphaned on `s1` while C now lands on `s2` (coral ✗ "cart empty").
- Hash chip under the LB shows the current rule ("… mod 2 → index → Server").
- Top-right note card "Better: keep sessions in a shared store" (B5).

## On-screen text & colours
- Packets carry the user letter (A/B/C, mono). **No per-user colours**: the palette semantics reserve colour, so identity comes from letters and labels.
- Hash chip (mono 34px), with the small tag "toy hash" (32px `ink2`). Every result is written **"mod → index → Server"**, because the index is 0-based and the server names are 1-based (off-by-one clarity, REPORT-002-feedback fix 1):
  - B2 (A): "203+0+113+10 = 326 · 326 mod 3 = 2 → index 2 → Server 3"
  - B3 (B): "337 mod 3 = 1 → index 1 → Server 2" · (C): "351 mod 3 = 0 → index 0 → Server 1"
  - B4 re-hash, pool [Server 1, Server 2]: (A) "326 mod 2 = 0 → index 0 → Server 1" · (C) "351 mod 2 = 1 → index 1 → Server 2" · (B) "337 mod 2 = 1 → index 1 → Server 2"
- **Karaoke** on "Same IP, same server, every time."

## NetworkGraph schedule
Nodes: BASE with client labels above. Algorithm: **ipHash** with toy hash `h(ip) = sum of the four octets`. Index = `h mod N` over the ordered pool of servers currently in the pool (index 0 = first in the pool).
- A: 326 · B: 337 · C: 351.
- Pool [s1, s2, s3] (N = 3): A → idx 2 = **s3** · B → idx 1 = **s2** · C → idx 0 = **s1**.
- State event f591 (B4): `s3` leaves the pool. Pool [s1, s2] (N = 2): A → idx 0 = **s1** · B → idx 1 = **s2** · C → idx 1 = **s2**.

| req | client | start | decision | N | → server | session |
|---|---|---|---|---|---|---|
| rA1 | c1 (A) | 243 | 261 | 3 | s3 | cart A created on s3 |
| rB1 | c2 (B) | 471 | 489 | 3 | s2 | cart B created on s2 |
| rC1 | c3 (C) | 489 | 507 | 3 | s1 | cart C created on s1 |
| rA2 | c1 (A) | 507 | 525 | 3 | s3 | cart found ✓ |
| rB2 | c2 (B) | 525 | 543 | 3 | s2 | cart found ✓ |
| rC2 | c3 (C) | 543 | 561 | 3 | s1 | cart found ✓ |
| — | — | 591 | — | — | s3 leaves the pool | cart A lost |
| rA3 | c1 (A) | 651 | 669 | 2 | s1 | ✗ no cart |
| rC3 | c3 (C) | 687 | 705 | 2 | s2 | ✗ no cart (C moved although s1 is fine) |
| rB3 | c2 (B) | 723 | 741 | 2 | s2 | cart found ✓ |

## SFX
Tick on rA1 landing plus a soft "click" when the hash chip resolves. B4: one muted thud for s3 leaving, plus two quiet "miss" blips on the ✗ carts.

## Transition out
Hard cut to S10.

## Components & props
- `NetworkGraph` — `{ algorithm: 'ipHash', hash: 'octetSum', clients: { c1: {label:'User A', ip:'203.0.113.10'}, … }, poolEvents: [{ frame: 591, remove: 's3' }], requests: table, show: { sessions: true, hashChip: true, requestLetters: true } }`.
- `TitleStamp` (paper-title-card takeaway variant, kit #3) — `{ text: 'Better: keep sessions in a shared store', start: 855, size: 48 }`.
