"""Scratch: exact per-frame sim for S01 (overload) and S12 (LB failover).
Inputs come from timing.json beats (+ fixed offsets set below); no beat frame is a literal.
Outputs: stdout (saved as sim2.out) + sim2.json (gen.py fills S01/S12 tables and numbers from it).
Usage: python sim2.py [timing.json] [sim2.json]
"""
import json, os, sys

sys.stdout.reconfigure(encoding="utf-8")
import sys as _sys
_sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
from episodes_dir import legacy_dir
HERE = legacy_dir()   # data folder = <episode>/legacy (env EXPLAINER_EPISODE_DIR / EXPLAINER_EPISODES_DIR)
TIMING = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "timing.json")
OUT_JSON = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, "sim2.json")
_scenes = json.load(open(TIMING, encoding="utf-8"))
_beat = {(s["id"], b["id"]): b["frame"] for s in _scenes for b in s["beats"]}
_len = {s["id"]: s["frames"] for s in _scenes}


def B(ref, k=0):
    sid, bid = ref.split(".")
    return _beat[(sid, bid)] + k


def LEN(sid):
    return _len[sid]


def story(cond, msg):
    if not cond:
        sys.exit(f"STORY CHECK FAILED: {msg}\n  -> adjust the scenario offsets in sim2.py (or the narration), then re-run.")


OUT = {}

# ---------- S01 scenario ----------
# First request at B1; arrivals accelerate; the flood stops 33f after B5 (title stamp).
# The parameter search aims the first queued request at B3 ("The CPU maxes out") and the first
# 503 badge (shown at arrival + 6f) at B4 + 6 ("Then requests start failing").
CAP, QMAX, SVC = 4, 4, 60
S01_START, S01_END = B("S01.B1"), B("S01.B5", 33)
TARGET_Q, TARGET_FAIL = B("S01.B3"), B("S01.B4", 6)


def s01(CAP, QMAX, SVC, MIN_I, BASE, DECAY, END, verbose=False):
    t, k, starts = S01_START, 0, []
    while t <= END:
        starts.append((f"r{k+1}", f"c{k%3+1}", t))
        t += max(MIN_I, round(BASE * DECAY ** k)); k += 1
    arrivals = {}
    for rid, c, st in starts:
        arrivals.setdefault(st + 36, []).append((rid, c, st))
    running, queue, res, rows = [], [], {}, {}
    first_q = first_fail = None
    for f in range(0, END + 36 + (CAP + QMAX + 1) * SVC):  # long enough for the queue to drain
        # completions first
        done = [e for e in running if e[0] == f]
        for e in done:
            running.remove(e)
            if queue:
                rid = queue.pop(0); running.append((f + SVC, rid)); res[rid] += f" -> svc@{f} done@{f+SVC} (waited)"
                rows[rid].update(svc_start=f, done=f + SVC)
        for rid, c, st in arrivals.get(f, []):
            row = dict(id=rid, client=c, start=st, arrive=f, svc_start=None, done=None, q=None, made_full=False)
            if len(running) < CAP:
                running.append((f + SVC, rid)); res[rid] = f"{rid} {c} start={st} arrive={f} served done@{f+SVC}"
                row.update(outcome="served", svc_start=f, done=f + SVC)
                row["made_full"] = len(running) == CAP  # this admission filled the last worker
            elif len(queue) < QMAX:
                queue.append(rid); res[rid] = f"{rid} {c} start={st} arrive={f} QUEUED(q={len(queue)})"
                row.update(outcome="queued", q=len(queue))
                first_q = first_q if first_q is not None else f
            else:
                res[rid] = f"{rid} {c} start={st} arrive={f} FAIL 503"
                row.update(outcome="fail")
                first_fail = first_fail if first_fail is not None else f
            rows[rid] = row
    if verbose:
        for r in res.values():
            print("  ", r)
    n_fail = sum('FAIL' in v for v in res.values())
    rows = list(rows.values())
    # "load 100% from here on": the last admission that filled the server before the first queued
    # request (earlier fills drop back below 100% when a request finishes).
    fills = [r for r in rows if r["made_full"] and first_q is not None and r["arrive"] < first_q]
    for r in rows:
        r["made_full"] = bool(fills) and r is fills[-1]
    full_at = fills[-1]["arrive"] if fills else None
    return len(starts), first_q, first_fail, n_fail, rows, full_at

best = None
for MIN_I in (8, 10, 12):
    for BASE in (30, 36, 42):
        for DECAY in (0.9, 0.92, 0.94):
            n, fq, ff, nf, _, _ = s01(CAP, QMAX, SVC, MIN_I, BASE, DECAY, S01_END)
            if fq and ff:
                score = abs(fq - TARGET_Q) + abs(ff - TARGET_FAIL)
                if best is None or score < best[0]:
                    best = (score, MIN_I, BASE, DECAY, n, fq, ff, nf)
story(best is not None, "S01: no generator parameters produce both a queue and a 503")
print("best S01 params (score, MIN_I, BASE, DECAY, n, firstQueue, firstFail, nFail):", best)
_, MIN_I, BASE, DECAY, *_ = best
n01, fq01, ff01, nf01, rows01, full01 = s01(CAP, QMAX, SVC, MIN_I, BASE, DECAY, S01_END, verbose=True)
story(full01 is not None and full01 < fq01 < ff01 < B("S01.B5"), "S01: full → queue → 503 must happen in order, before B5")
fails01 = [r["id"] for r in rows01 if r["outcome"] == "fail"]
NUMWORD = {1: "one", 2: "two", 3: "three", 4: "four", 5: "five", 6: "six", 7: "seven", 8: "eight", 9: "nine"}
OUT["S01"] = dict(rows=rows01, facts=dict(
    start=S01_START, end=S01_END, min_i=MIN_I, base=BASE, decay=DECAY, n=n01, cap=CAP, qmax=QMAX, svc=SVC,
    full_at=full01, first_queue=fq01, first_fail=ff01, n_fail=nf01, n_fail_word=NUMWORD.get(nf01, str(nf01)),
    more_fails=nf01 - 1, fail_ids=", ".join(fails01)))

# ---------- S12 scenario ----------
# LB 2 (and its heartbeat) enters at B3; LB 1 fails at B4. Requests every 36f from B1 + 20,
# while the start is >= 66f before the scene cut.
print("== S12")
LB_FAIL, HB0, HBP, MISS_LIMIT, CLAIM = B("S12.B4"), B("S12.B3"), 30, 2, 6
REQ0, REQ_STEP, REQ_TAIL = B("S12.B1", 20), 36, 66
beats = list(range(HB0, LEN("S12"), HBP))
missed = [b for b in beats if b >= LB_FAIL]
takeover = missed[MISS_LIMIT - 1] + CLAIM  # 2 consecutive missed heartbeats, +6f to claim VIP
print("  heartbeats", beats[:8], "... missed", missed[:2], "takeover", takeover)
SERVERS = ["s1", "s2", "s3"]
ptr = {"lb1": -1, "lb2": -1}
rows12 = []
i = 0
while REQ0 + REQ_STEP * i <= LEN("S12") - REQ_TAIL:
    st = REQ0 + REQ_STEP * i
    vip = st + 18
    rid, c = f"r{i+1}", f"c{i%2+1}"
    i += 1
    if vip <= LB_FAIL: lb = "lb1"
    elif vip < takeover:
        print(f"  {rid} {c} start={st} VIP@{vip} -> FAIL (no LB owns VIP)")
        rows12.append(dict(id=rid, client=c, start=st, vip=vip, lb=None, server=None)); continue
    else: lb = "lb2"
    ptr[lb] = (ptr[lb] + 1) % 3
    print(f"  {rid} {c} start={st} VIP@{vip} {lb} -> {SERVERS[ptr[lb]]}")
    rows12.append(dict(id=rid, client=c, start=st, vip=vip, lb=lb, server=SERVERS[ptr[lb]]))
fails12 = [r["id"] for r in rows12 if r["lb"] is None]
story(fails12 and rows12[-1]["lb"] == "lb2", "S12: some requests must fail during the takeover, then flow via LB 2")
OUT["S12"] = dict(rows=rows12, facts=dict(
    hb0=HB0, hb_every=HBP, lb_fail=LB_FAIL, missed1=missed[0], missed2=missed[1], takeover=takeover, claim=CLAIM,
    req0=REQ0, req_step=REQ_STEP, i_last=len(rows12) - 1, last_start=rows12[-1]["start"],
    fail_ids=", ".join(fails12), n_fail=len(fails12)))

json.dump(OUT, open(OUT_JSON, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
