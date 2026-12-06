"""Scratch reference simulator for EP01 schedules (NOT production code; TASK-003 re-implements in TS).
Conventions (frames @30fps):
  HOP = 18f client->LB and 18f LB->server. Decision at LB arrival d = start + 18.
  Server arrival a = start + 36. Connection is active on the LB's books from d until a + service.
  Tie-break everywhere: lowest server index.

Inputs: request start frames come from timing.json beats (+ fixed offsets/spacing set in each
scenario below). No beat frame is typed here as a literal.
Outputs: stdout (human-readable, saved as sim.out) + sim.json (structured; gen.py fills the
request tables and sim-derived numbers in frags.md from it).
Each scenario ends with STORY checks: if a VO re-time breaks the story the narration tells
(e.g. LC no longer avoids the busy server), the run stops with a message instead of silently
writing a different story into the storyboard.

Usage: python sim.py [timing.json] [sim.json]
S01 (overload) and S12 (LB failover) live in sim2.py.
"""
import json, os, sys

sys.stdout.reconfigure(encoding="utf-8")  # ✓/✗ in the S09 trace; Windows consoles default to cp1252

import sys as _sys
_sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
from episodes_dir import legacy_dir
HERE = legacy_dir()   # data folder = <episode>/legacy (env EXPLAINER_EPISODE_DIR / EXPLAINER_EPISODES_DIR)
TIMING = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "timing.json")
OUT_JSON = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, "sim.json")
_scenes = json.load(open(TIMING, encoding="utf-8"))
_beat = {(s["id"], b["id"]): b["frame"] for s in _scenes for b in s["beats"]}
_len = {s["id"]: s["frames"] for s in _scenes}


def B(ref, k=0):
    """Scene-relative frame of beat 'S08.B4' (+ fixed offset k)."""
    sid, bid = ref.split(".")
    return _beat[(sid, bid)] + k


def LEN(sid):
    return _len[sid]


def story(cond, msg):
    if not cond:
        sys.exit(f"STORY CHECK FAILED: {msg}\n  -> the re-timed beats no longer produce the narrated story; "
                 "adjust the scenario offsets in sim.py (or the narration), then re-run.")


HOP = 18
SERVERS = ["s1", "s2", "s3"]
OUT = {}
IPS = {"c1": "203.0.113.10", "c2": "203.0.113.21", "c3": "203.0.113.35"}


def sim_input(algorithm, reqs, weights=None, **extra):
    """The exact simulation input of a scenario, in the TS SimInput shape (scenarios.py -> scenarios.json).
    reqs: (id, client, start[, service[, tag]]). The TS simulate() must reproduce this scenario's rows from it."""
    out = []
    for r in reqs:
        q = {"id": r[0], "clientId": r[1], "startFrame": r[2]}
        if len(r) > 3:
            q["serviceFrames"] = r[3]
        if len(r) > 4 and r[4]:
            q["tag"] = r[4]
        out.append(q)
    d = {"algorithm": algorithm, "requests": out}
    if weights:
        d["weights"] = dict(zip(SERVERS, weights))
    d.update(extra)
    return d


def rr(reqs, down_at=None):
    """reqs: list of (id, client, start). down_at: fn(frame)->set of servers the LB considers down."""
    out, ptr = [], -1
    for rid, c, st in reqs:
        d = st + HOP
        down = down_at(d) if down_at else set()
        for k in range(1, 4):
            cand = (ptr + k) % 3
            if SERVERS[cand] not in down:
                break
        ptr = cand
        out.append((rid, c, st, d, SERVERS[cand]))
    return out


def swrr(reqs, weights):
    cur = [0] * len(weights); tot = sum(weights); out = []
    for rid, c, st in reqs:
        cur = [x + w for x, w in zip(cur, weights)]
        i = max(range(len(cur)), key=lambda j: (cur[j], -j))
        cur[i] -= tot
        out.append((rid, c, st, st + HOP, SERVERS[i]))
    return out


def lc(reqs):
    """reqs: (id, client, start, service)"""
    active = []  # (server, end)
    out = []
    for rid, c, st, svc in reqs:
        d = st + HOP
        counts = [sum(1 for s, e in active if s == sv and e > d) for sv in SERVERS]
        i = min(range(3), key=lambda j: (counts[j], j))
        end = st + 2 * HOP + svc
        active.append((SERVERS[i], end))
        out.append((rid, c, st, d, SERVERS[i], counts, end))
    return out


def iphash(ip, n=3):
    return sum(int(o) for o in ip.split(".")) % n


def show(title, rows):
    print("==", title)
    for r in rows:
        print("  ", r)


def counters(servers):
    return " · ".join(f"{sv} {servers.count(sv)}" for sv in SERVERS)


def rr_rows(res):
    return [dict(id=r, client=c, start=st, decision=d, server=sv, arrive=st + 2 * HOP) for r, c, st, d, sv in res]


# ---------- S03 problem: direct client->server, server crashes at B4 ----------
# Scenario: one request every 40f from B1 until B5; server down at B4; a request fails if it
# arrives (start + 36, direct hop) at or after the crash.
S03_STEP, DIRECT = 40, 2 * HOP
down3 = B("S03.B4")
s3reqs, k = [], 0
while B("S03.B1") + S03_STEP * k <= B("S03.B5"):
    s3reqs.append((k, B("S03.B1") + S03_STEP * k)); k += 1
rows3 = [dict(id=f"r{k}", client=f"c{k % 3 + 1}", start=st, arrive=st + DIRECT, failed=st + DIRECT >= down3) for k, st in s3reqs]
served3 = [r for r in rows3 if not r["failed"]]; failed3 = [r for r in rows3 if r["failed"]]
print("== S03 direct, s1 down at", down3)
for r in rows3:
    print(f"   S03 {r['id']} {r['client']} start={r['start']} arrive={r['arrive']} {'FAIL' if r['failed'] else 'served'}")
story(served3 and failed3 and all(not a["failed"] for a in rows3[:len(served3)]), "S03 needs served requests, then failures after the crash")
OUT["S03"] = dict(rows=rows3, facts=dict(
    step=S03_STEP, k_last=s3reqs[-1][0], last_start=s3reqs[-1][1],
    served_last=served3[-1]["id"][1:], served_last_start=served3[-1]["start"],
    fail_first=failed3[0]["id"][1:], fail_first_start=failed3[0]["start"], n_fail=len(failed3)))

# ---------- S04 preview: 6 requests RR from B6, 20f apart ----------
# Clients deliberately NOT in step with the servers (TASK-004 review F1): with c1, c2, c3 rotating, round robin
# maps client N -> server N every time, which reads as pinning. This order sends each client to 2 servers.
S04_CLIENTS = ["c1", "c3", "c2", "c2", "c1", "c3"]
res4 = rr([(f"r{i+1}", S04_CLIENTS[i], B("S04.B6") + 20 * i) for i in range(6)])
story(len({(r[1], r[4]) for r in res4}) == 6, "S04: no client may hit the same server twice (reads as pinning)")
show("S04 B6", res4)
OUT["S04"] = dict(rows=rr_rows(res4), facts={}, input=sim_input("roundRobin", [r[:3] for r in res4]))

# ---------- S06 round robin: r1-r4 on beats B2-B5, r5-r6 24f apart after B5 ----------
st6 = [B("S06.B2"), B("S06.B3"), B("S06.B4"), B("S06.B5"), B("S06.B5", 24), B("S06.B5", 48)]
res6 = rr([(f"r{i+1}", f"c{i%3+1}", s) for i, s in enumerate(st6)])
show("S06 RR", res6)
story([r[4] for r in res6] == SERVERS * 2, "S06 must rotate s1, s2, s3, s1, s2, s3")
rows6 = rr_rows(res6)
for row, beat in zip(rows6, ["B2", "B3", "B4", "B5"]):
    row["beat"] = beat
OUT["S06"] = dict(rows=rows6, facts=dict(counters=counters([r[4] for r in res6])), input=sim_input("roundRobin", [r[:3] for r in res6]))

# ---------- S07 weighted: 8 requests 14f apart from B3 ----------
res7 = swrr([(f"r{i+1}", f"c{i%3+1}", B("S07.B3") + 14 * i) for i in range(8)], [1, 1, 2])
show("S07 SWRR w=1,1,2", res7)
last7 = res7[-1][2] + 2 * HOP
story(abs(last7 - B("S07.B4")) <= 12, f"S07 counters settle at f{last7}, too far from B4 (f{B('S07.B4')}) for 'pulse at B4'")
OUT["S07"] = dict(rows=rr_rows(res7), facts=dict(counters=counters([r[4] for r in res7]), last_arrival=last7),
                 input=sim_input("weightedRoundRobin", [r[:3] for r in res7], weights=[1, 1, 2]))

# ---------- S08 least connections ----------
# r1 = the slow "report" at B2; its service is sized so the ring completes REPORT_LEAD frames before B5
# ("When it frees up"). TASK-004 VO re-fit: 24f -> 12f, because on the scratch VO the B4..B5 window is
# shorter and r7 (B4 + 120 + 18) would otherwise decide after the report ends and go to s1.
# ("When it frees up"). r2, r3 follow B3; r4-r7 follow B4; r8 at B5. Short service 60f.
SH = 60
REPORT_LEAD = 12
REPORT_SVC = B("S08.B5", -REPORT_LEAD) - (B("S08.B2") + 2 * HOP)
s8 = [("r1", "c1", B("S08.B2"), REPORT_SVC), ("r2", "c2", B("S08.B3", 48), SH), ("r3", "c3", B("S08.B3", 96), SH),
      ("r4", "c1", B("S08.B4"), SH), ("r5", "c2", B("S08.B4", 36), SH), ("r6", "c3", B("S08.B4", 84), SH), ("r7", "c1", B("S08.B4", 120), SH),
      ("r8", "c2", B("S08.B5"), SH)]
res8 = lc(s8)
show("S08 LC (id,client,start,decision,server,counts@decision,end)", res8)
rr8 = rr([(a, b, c) for a, b, c, _ in s8])
show("S08 what RR would do", rr8)
story(res8[0][4] == "s1" and all(r[4] != "s1" for r in res8[1:7]) and res8[7][4] == "s1",
      "S08: report must pin s1, r2-r7 must avoid s1, r8 must return to s1")
story(res8[0][6] < res8[7][3], "S08: the report must finish before r8's decision")
story(res8[0][6] - res8[6][3] >= 6, "S08: r7 must decide >= 6f before the report ends (no near-tie with s1 freeing up)")
rr_busy = [r[0] for r in rr8[1:7] if r[4] == "s1"]
OUT["S08"] = dict(
    rows=[dict(id=r, client=c, start=st, service=svc, decision=d, counts=cn, server=sv, done=e, tag="report" if r == "r1" else "")
          for (r, c, st, d, sv, cn, e), (_, _, _, svc) in zip(res8, s8)],
    facts=dict(report_service=REPORT_SVC, report_done=res8[0][6], r8_decision=res8[7][3], short_service=SH,
               rr_busy=" and ".join(rr_busy)),
    input=sim_input("leastConnections", [(r, c, st, svc, "report" if r == "r1" else "") for r, c, st, svc in s8]))

# ---------- S09 IP hash ----------
ips = IPS
hash_map = {}
for c, ip in ips.items():
    hash_map[c] = dict(ip=ip, sum=sum(int(o) for o in ip.split(".")), n3=SERVERS[iphash(ip)],
                       n4=["s1", "s2", "s3", "s4"][iphash(ip, 4)], n2=SERVERS[iphash(ip, 2)])
    print("== S09", c, ip, "sum", sum(int(o) for o in ip.split(".")), "->", SERVERS[iphash(ip)],
          "| with 4 servers ->", ["s1", "s2", "s3", "s4"][iphash(ip, 4)], "| with 2 servers ->", SERVERS[iphash(ip, 2)])
# Requests: A at B2; B, C, A, B, C 18f apart from B3; s3 leaves the pool at B4; A, C, B at B4 + 60/96/132.
USER = {"c1": "A", "c2": "B", "c3": "C"}
s9 = [("rA1", "c1", B("S09.B2"))] + \
     [(f"r{USER[c]}{n}", c, B("S09.B3", 18 * i)) for i, (c, n) in enumerate([("c2", 1), ("c3", 1), ("c1", 2), ("c2", 2), ("c3", 2)])] + \
     [("rA3", "c1", B("S09.B4", 60)), ("rC3", "c3", B("S09.B4", 96)), ("rB3", "c2", B("S09.B4", 132))]
POOL_EVENT = (B("S09.B4"), "s3")
pool, carts, rows9, pool_done = list(SERVERS), {}, [], False
print("== S09 requests (pool event: %s leaves at f%d)" % (POOL_EVENT[1], POOL_EVENT[0]))
for rid, c, st in s9:
    d = st + HOP
    if not pool_done and POOL_EVENT[0] <= d:
        pool.remove(POOL_EVENT[1]); pool_done = True
        lost = [USER[k] for k, v in carts.items() if v == POOL_EVENT[1]]
        rows9.append(dict(event=True, frame=POOL_EVENT[0], server=POOL_EVENT[1], lost=lost))
        print(f"   S09 f{POOL_EVENT[0]} {POOL_EVENT[1]} leaves the pool; carts lost: {lost}")
    n = len(pool); sv = pool[iphash(ips[c], n)]; u = USER[c]
    if c not in carts:
        carts[c] = sv; session = f"cart {u} created on {sv}"
    elif carts[c] == sv:
        session = "cart found ✓"
    else:
        old = carts[c]
        session = "✗ no cart" + (f" ({u} moved although {old} is fine)" if old in pool else "")
    rows9.append(dict(event=False, id=rid, client=c, user=u, start=st, decision=d, n=n, server=sv, session=session))
    print(f"   S09 {rid} {c} start={st} dec={d} N={n} -> {sv} | {session}")
story(pool_done and POOL_EVENT[0] > max(r["decision"] for r in rows9 if not r["event"] and r["n"] == 3),
      "S09: the pool change must come after the first six requests")
OUT["S09"] = dict(rows=rows9, facts={}, hash_map=hash_map,
                 input=sim_input("ipHash", s9, stateEvents=[{"frame": POOL_EVENT[0], "nodeId": POOL_EVENT[1], "type": "removeFromPool"}]))

# ---------- S10 health checks ----------
# Crash at B3, recovery at B7, checks from B2 every 60f (reply 24f later), 2 fails / 2 passes.
# Requests every 40f from B1 + 40 while the start is >= 70f before the scene cut.
CRASH, RECOVER = B("S10.B3"), B("S10.B7")
CHECK0, PERIOD, RTT, FAILS, PASSES = B("S10.B2"), 60, 24, 2, 2
REQ0, REQ_STEP, REQ_TAIL = B("S10.B1", 40), 40, 70
checks = list(range(CHECK0, LEN("S10"), PERIOD))
status_changes = []  # (frame, 'down'|'up')
check_rows = []
state, fails, passes = "up", 0, 0
for ck in checks:
    alive = not (CRASH <= ck < RECOVER)
    res_at = ck + RTT
    changed = False
    if alive:
        passes += 1; fails = 0
        if state == "down" and passes >= PASSES:
            state = "up"; status_changes.append((res_at, "up")); changed = True
    else:
        fails += 1; passes = 0
        if state == "up" and fails >= FAILS:
            state = "down"; status_changes.append((res_at, "down")); changed = True
    check_rows.append(dict(sent=ck, ok=alive, result_at=res_at, state=state, changed=changed,
                           fails=fails, passes=passes))
    print(f"   S10 check@{ck} s2 {'ok' if alive else 'TIMEOUT'} result@{res_at} lb_state={state}")
print("   S10 s2 status changes:", status_changes)
story([s for _, s in status_changes] == ["down", "up"], "S10: s2 must go down once and come back up once")
DOWN_F, UP_F = status_changes[0][0], status_changes[1][0]


def down_at(f):
    st = "up"
    for fr, s in status_changes:
        if fr <= f:
            st = s
    return {"s2"} if st == "down" else set()


reqs10, k = [], 0
while REQ0 + REQ_STEP * k <= LEN("S10") - REQ_TAIL:
    reqs10.append((f"r{k+1}", f"c{k%3+1}", REQ0 + REQ_STEP * k)); k += 1
res10 = rr(reqs10, down_at)
rows10 = []
for rid, c, st, d, sv in res10:
    arr = st + 36
    fail = sv == "s2" and CRASH <= arr < RECOVER
    rows10.append(dict(id=rid, client=c, start=st, decision=d, server=sv, arrive=arr, failed=fail))
    print(f"   S10 {rid} {c} start={st} dec={d} -> {sv} arrive={arr} {'FAIL' if fail else ''}")
fails10 = [r for r in rows10 if r["failed"]]
rejoin = [r for r in rows10 if r["decision"] >= UP_F and r["server"] == "s2"]
story(fails10 and not any(r["server"] == "s2" and DOWN_F <= r["decision"] < UP_F for r in rows10),
      "S10: at least one request must fail before DOWN, none may target s2 while down")
story(rejoin, "S10: a request must reach s2 after it rejoins (before the scene ends)")
OUT["S10"] = dict(checks=check_rows, rows=rows10, facts=dict(
    down_at=DOWN_F, up_at=UP_F, period=PERIOD, rtt=RTT, req0=REQ0, req_step=REQ_STEP,
    k_last=len(reqs10) - 1, last_start=reqs10[-1][2],
    fail_ids=", ".join(r["id"] for r in fails10), n_fail=len(fails10),
    n_fail_word={1: "one", 2: "two", 3: "three", 4: "four"}.get(len(fails10), str(len(fails10))),
    fail1_id=fails10[0]["id"], fail1_start=fails10[0]["start"], fail1_arrive=fails10[0]["arrive"],
    fail_check1=next(c["sent"] for c in check_rows if not c["ok"]),
    fail_check1_at=next(c["result_at"] for c in check_rows if not c["ok"]),
    down_check=next(c["sent"] for c in check_rows if c["changed"] and c["state"] == "down"),
    pass_checks=" and ".join(f"@{c['sent']}" for c in check_rows if c["ok"] and c["sent"] >= RECOVER and c["result_at"] <= UP_F),
    rejoin_id=rejoin[0]["id"], rejoin_decision=rejoin[0]["decision"]),
    input=sim_input("roundRobin", reqs10,
                    stateEvents=[{"frame": CRASH, "nodeId": "s2", "type": "crash"}, {"frame": RECOVER, "nodeId": "s2", "type": "recover"}],
                    healthChecks={"start": CHECK0, "every": PERIOD, "rtt": RTT, "unhealthyAfter": FAILS, "healthyAfter": PASSES, "until": LEN("S10")}))

json.dump(OUT, open(OUT_JSON, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
