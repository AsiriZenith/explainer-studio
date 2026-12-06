"""Scratch generator: narration.txt + frags.md -> script.md, storyboard/README.md, storyboard/Sxx-*.md.
Numbers (word counts, frames) come only from timing.json; request tables and simulated numbers come
only from sim.json / sim2.json. So every file agrees, and a VO re-time moves everything at once.
Usage: python gen.py [episode-dir] [data-dir]   (data-dir holds timing.json, sim.json, sim2.json;
script.md is written to <episode-dir>/legacy/script.md, the storyboard to <episode-dir>/storyboard/)"""
import json, re, sys, os

import sys as _sys
_sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
from episodes_dir import legacy_dir, episode_dir
HERE = legacy_dir()   # data folder = <episode>/legacy (env EXPLAINER_EPISODE_DIR / EXPLAINER_EPISODES_DIR)
# Output root = the episode folder. Default: docs/episodes/ep01-load-balancer. Pass another dir to dry-run.
ROOT = sys.argv[1] if len(sys.argv) > 1 else episode_dir()   # episode folder; storyboard/ + legacy/script.md are written here
DATA = sys.argv[2] if len(sys.argv) > 2 else HERE
scenes = json.load(open(os.path.join(DATA, "timing.json"), encoding="utf-8"))
SIM = {}
for _f in ("sim.json", "sim2.json"):
    SIM.update(json.load(open(os.path.join(DATA, _f), encoding="utf-8")))
_beat = {(s["id"], b["id"]): b["frame"] for s in scenes for b in s["beats"]}
_trig = {(s["id"], b["id"]): b["trigger"] for s in scenes for b in s["beats"]}
_len = {s["id"]: s["frames"] for s in scenes}
_total_s = round(scenes[-1]["end"] / 30)


# ---------------- request tables (from sim JSON) ----------------
def _row(cells):
    return ("| " + " | ".join(str(c) for c in cells) + " |").replace("|  |", "| |")


def _span(rows, key):
    return f"{rows[0][key]}…{rows[-1][key]}" if len(rows) > 1 else str(rows[0][key])


def _ids(rows):
    return f"{rows[0]['id']}–{rows[-1]['id']}" if len(rows) > 1 else rows[0]["id"]


def _groups(items, key):
    out = []
    for it in items:
        k = key(it)
        if out and out[-1][0] == k:
            out[-1][1].append(it)
        else:
            out.append((k, [it]))
    return out


def t_s01():
    d = SIM["S01"]; f = d["facts"]; rows = d["rows"]
    first_fail = next(r["arrive"] for r in rows if r["outcome"] == "fail")
    last_q_before_fail = [r for r in rows if r["outcome"] == "queued" and r["arrive"] < first_fail][-1]["id"]
    L = ["| req | client | start | arrive | outcome | service start → done |", "|---|---|---|---|---|---|"]
    seen_q = seen_f = False
    for r in rows:
        if r["outcome"] == "served":
            out = "served" + (f" ({f['cap']}/{f['cap']} busy → load 100%)" if r["made_full"] else "")
        elif r["outcome"] == "queued":
            out = "**queued** (first)" if not seen_q else (f"queued (queue {r['q']}/{f['qmax']})" if r["id"] == last_q_before_fail else "queued")
            seen_q = True
        else:
            out = "**503** (first)" if not seen_f else "503"
            seen_f = True
        svc = "—" if r["svc_start"] is None else f"{r['svc_start']} → {r['done']}" + (f" (scene cuts at {_len['S01']})" if r["done"] > _len["S01"] else "")
        L.append(_row([r["id"], r["client"], r["start"], r["arrive"], out, svc]))
    return "\n".join(L)


def t_s04():
    L = ["| req | client | start | LB decision | → server | trigger |", "|---|---|---|---|---|---|"]
    for i, r in enumerate(SIM["S04"]["rows"]):
        trig = f"\"{_trig[('S04', 'B6')]}\" (B6)" if i == 0 else ""
        L.append(_row([r["id"], r["client"], r["start"], r["decision"], r["server"], trig]))
    return "\n".join(L)


def t_s06():
    L = ["| req | client | start | decision | → server | arrival / counter++ | trigger word |", "|---|---|---|---|---|---|---|"]
    for r in SIM["S06"]["rows"]:
        trig = f"\"{_trig[('S06', r['beat'])]}\" ({r['beat']})" if r.get("beat") else ""
        L.append(_row([r["id"], r["client"], r["start"], r["decision"], r["server"], r["arrive"], trig]))
    return "\n".join(L)


def t_s07():
    L = ["| req | client | start | decision | → server |", "|---|---|---|---|---|"]
    for r in SIM["S07"]["rows"]:
        L.append(_row([r["id"], r["client"], r["start"], r["decision"], r["server"]]))
    return "\n".join(L)


def t_s08():
    L = ["| req | client | start | service | decision | active (s1,s2,s3) at decision | → server | done |", "|---|---|---|---|---|---|---|---|"]
    for r in SIM["S08"]["rows"]:
        svc = f"{r['service']} (\"{r['tag']}\")" if r["tag"] else r["service"]
        L.append(_row([r["id"], r["client"], r["start"], svc, r["decision"], ",".join(map(str, r["counts"])), r["server"], r["done"]]))
    return "\n".join(L)


def t_s09():
    L = ["| req | client | start | decision | N | → server | session |", "|---|---|---|---|---|---|---|"]
    for r in SIM["S09"]["rows"]:
        if r["event"]:
            lost = ("cart " if len(r["lost"]) == 1 else "carts ") + ", ".join(r["lost"]) + " lost" if r["lost"] else ""
            L.append(_row(["—", "—", r["frame"], "—", "—", f"{r['server']} leaves the pool", lost]))
        else:
            L.append(_row([r["id"], f"{r['client']} ({r['user']})", r["start"], r["decision"], r["n"], r["server"], r["session"]]))
    return "\n".join(L)


def t_s10_checks():
    d = SIM["S10"]; f = d["facts"]; ck = d["checks"]
    last_change = max(i for i, c in enumerate(ck) if c["changed"])
    ck = ck[:last_change + 1]

    def notable(c):
        return c["changed"] or (not c["ok"] and c["state"] == "up") or (c["ok"] and c["state"] == "down")

    def plural(n, w):
        return f"{n} {w}" + ("" if n == 1 else "s")

    L = [f"| check sent | s2 result (at +{f['rtt']}) | LB view of s2 |", "|---|---|---|"]
    for k, grp in _groups(ck, lambda c: ("n", id(c)) if notable(c) else ("g", c["ok"], c["state"])):
        c = grp[0]
        res = "ok" if c["ok"] else "timeout"
        if k[0] == "n":
            view = (f"**{c['state']} at f{c['result_at']}**" if c["changed"]
                    else f"{c['state']} ({plural(c['fails'], 'fail') if not c['ok'] else plural(c['passes'], 'pass')})")
            L.append(_row([c["sent"], f"{res} ({c['result_at']})", view]))
        else:
            L.append(_row([_span(grp, "sent"), res, c["state"]]))
    return "\n".join(L)


def t_s10_requests():
    d = SIM["S10"]; f = d["facts"]; rows = d["rows"]
    first_fail = next(i for i, r in enumerate(rows) if r["failed"])
    rejoin = next(i for i, r in enumerate(rows) if r["id"] == f["rejoin_id"])

    def cat(i, r):
        if r["failed"]: return ("fail", i)
        if i == rejoin: return ("rejoin", i)
        if f["down_at"] <= r["decision"] < f["up_at"]: return ("skip",)
        if i < first_fail: return ("normal",)
        return ("after", i > rejoin)

    note = {"normal": "normal", "skip": f"s2 skipped (down from f{f['down_at']})", "after": ""}
    L = ["| req | start | → server | note |", "|---|---|---|---|"]
    for k, grp in _groups(list(enumerate(rows)), lambda x: cat(*x)):
        rs = [r for _, r in grp]
        if k[0] == "fail":
            r = rs[0]
            L.append(_row([r["id"], r["start"], f"**{r['server']}**", f"arrives {r['arrive']}, {r['server']} crashed but not yet marked down → **fails** (✗ at {r['server']})"]))
        elif k[0] == "rejoin":
            r = rs[0]
            L.append(_row([r["id"], r["start"], f"**{r['server']}**", f"first request after rejoin (decision f{r['decision']})"]))
        else:
            L.append(_row([_ids(rs), _span(rs, "start"), ", ".join(r["server"] for r in rs), note[k[0]]]))
    return "\n".join(L)


def t_s12():
    rows = SIM["S12"]["rows"]
    L = ["| req | client | start | VIP at | via | → server |", "|---|---|---|---|---|---|"]
    first_fail = True
    for k, grp in _groups(rows, lambda r: r["lb"] if r["lb"] else ("fail", r["id"])):
        if isinstance(k, tuple):
            r = grp[0]
            L.append(_row([r["id"], r["client"], r["start"], r["vip"], "—", "**fails** (no LB owns the VIP)" if first_fail else "**fails**"]))
            first_fail = False
        else:
            clients = "/".join(dict.fromkeys(r["client"] for r in grp)) if len(grp) > 1 else grp[0]["client"]
            L.append(_row([_ids(grp), clients, _span(grp, "start"), _span(grp, "vip"), k, ", ".join(r["server"] for r in grp)]))
    return "\n".join(L)


TABLES = {"S01": t_s01, "S04": t_s04, "S06": t_s06, "S07": t_s07, "S08": t_s08, "S09": t_s09,
          "S10.checks": t_s10_checks, "S10.requests": t_s10_requests, "S12": t_s12}


def fill(text):
    """Placeholders in frags.md and narration.txt beat descriptions, filled so hand-typed numbers cannot go stale:
    {{S13.B2}} -> scene-relative frame of beat B2 in S13 · {{S04.B2+12}} / {{S08.B5-24}} -> beat frame + fixed offset ·
    {{sim:S08.report_done}} -> a fact from sim.json/sim2.json · {{table:S08}} / {{table:S10.checks}} -> a request table
    rendered from the sim rows · {{RUNTIME}} -> total runtime m:ss (rounded)."""
    text = re.sub(r"\{\{(S\d\d)\.(B\d+)([+-]\d+)?\}\}", lambda m: str(_beat[(m.group(1), m.group(2))] + int(m.group(3) or 0)), text)
    text = re.sub(r"\{\{sim:(S\d\d)\.(\w+)\}\}", lambda m: str(SIM[m.group(1)]["facts"][m.group(2)]), text)
    text = re.sub(r"\{\{table:(S\d\d(?:\.\w+)?)\}\}", lambda m: TABLES[m.group(1)](), text)
    text = text.replace("{{RUNTIME}}", f"{_total_s // 60}:{_total_s % 60:02d}")
    assert "{{" not in text, "unresolved placeholder near: " + text[text.index("{{"):][:40]
    return text


frags = {}
for blk in re.split(r"^### FRAG ", fill(open(os.path.join(HERE, "frags.md"), encoding="utf-8").read()), flags=re.M)[1:]:
    sid, body = blk.split("\n", 1)
    frags[sid.strip()] = body.strip()
src = open(os.path.join(HERE, "narration.txt"), encoding="utf-8").read()
marked = {}
SRC_BEATS = {}  # (scene, beat) -> (desc, card, hold) read from narration.txt (the source), never from timing.json
for block in re.split(r"^## ", src, flags=re.M)[1:]:
    head, body = block.split("\n", 1)
    sid = head.split("|")[0].strip()
    for m in re.finditer(r"\[(B\d+):\s*(.*?)\]", body, re.S):
        SRC_BEATS[(sid, m.group(1))] = tuple(x.strip() for x in m.group(2).split("||"))
    body = re.sub(r"\[(B\d+):\s*([^\]|]*?)\s*\|\|[^\]]*\]", lambda m: f"**[{m.group(1)}: {m.group(2)}]**", fill(body.strip()))
    body = re.sub(r"\[HOLD (\d+)\]", lambda m: f"**[HOLD {m.group(1)}f — think pause, no VO]**", body)
    marked[sid] = body

M = {
 "S01": dict(type="ARCH + EMPH", card="NetworkGraph (gap, direct mode) · paper-title-card", vis="One server flooded: load 100%, queue, 503s → \"What breaks first?\"", tin="— (episode start)", big="Load bar → coral, 503s", key=["What breaks first?"], slice=False),
 "S02": dict(type="INTRO", card="glow-flyline-moves · glow-orb-ambient (GlowOrbIntro)", vis="Episode title card", tin="hard cut", big="Orb bloom (built-in)", key=["System Design · Interview Prep", "Episode 01", "Load Balancer", "One address in front, many servers behind", "Algorithms · Health checks · L4 vs L7 · Interview Qs"], slice=True),
 "S03": dict(type="CHAP + STEP + ARCH", card="title-demote-to-label · doc-park-left-pill-deal · NetworkGraph", vis="Parked one-server graph + 3 pills; the server crashes", tin="≤10f crossfade", big="Server crash", key=["01 / The problem", "Limited capacity", "Bigger machines hit a ceiling", "Single point of failure"], slice=False),
 "S04": dict(type="CHAP + ARCH + CALLOUT + TRANS", card="title-demote-to-label · canvas-materialize-moves · diagram-cascade · marker-underline-title · draw-svg-trace · shot-transitions · mask-wipe · NetworkGraph", vis="Servers 2–3 appear, LB materialises in front, requests fan out", tin="hard cut", big="LB materialises (+ mask-wipe out = full-frame impact #1)", key=["02 / The fix", "Scale out, not up", "Load balancer", "one address"], slice=True),
 "S05": dict(type="CHAP + STEP", card="title-demote-to-label · list-reveal", vis="List of four algorithms", tin="mask-wipe (from S04)", big="— (list reveal only)", key=["03 / Algorithms", "Round robin — take turns", "Weighted round robin — turns, scaled to capacity", "Least connections — pick the least busy", "IP hash — same client, same server"], slice=False),
 "S06": dict(type="ARCH (algorithm walk-through)", card="NetworkGraph (hops: glow-flyline-moves · orb-flyline-relay)", vis="Round-robin rotation, counters end 2/2/2", tin="hard cut", big="— (counters only)", key=["1 · Round robin", "handled 2 / 2 / 2"], slice=False),
 "S07": dict(type="ARCH (algorithm walk-through)", card="NetworkGraph (weightedRoundRobin)", vis="Server 3 is bigger (w2); counters end 2/2/4", tin="hard cut", big="Server 3 grows", key=["2 · Weighted round robin", "w1 / w1 / w2", "2× capacity", "handled 2 / 2 / 4"], slice=False),
 "S08": dict(type="ARCH (algorithm walk-through)", card="NetworkGraph (leastConnections)", vis="A slow \"report\" pins server 1; new requests avoid it until it frees", tin="hard cut", big="Slow-request ring on server 1", key=["3 · Least connections", "active n", "report"], slice=True),
 "S09": dict(type="ARCH (algorithm walk-through)", card="NetworkGraph (ipHash) · paper-title-card", vis="Users stick to servers by hash; server 3 leaves → users re-map, carts lost", tin="hard cut", big="Server 3 leaves pool → re-hash", key=["4 · IP hash", "User A · 203.0.113.10 (B, C)", "326 mod 3 = 2 → index 2 → Server 3 (toy hash)", "Better: keep sessions in a shared store"], slice=False),
 "S10": dict(type="CHAP + ARCH + CALLOUT", card="title-demote-to-label · NetworkGraph (health checks) · draw-svg-trace", vis="Server 2 fails checks → DOWN → traffic skips it → rejoins", tin="hard cut", big="Server 2 marked DOWN", key=["04 / Health checks", "GET /health", "DOWN"], slice=False),
 "S11": dict(type="CHAP + CMP", card="title-demote-to-label · CompareTable (gap) · marker-underline-title", vis="L4 vs L7 table, row by row", tin="hard cut", big="— (row reveals only)", key=["05 / L4 vs L7", "Sees: IP address + port | the HTTP request: path, headers, cookies", "Good at: fast, simple, any TCP/UDP | routing by content: /api, /images", "Trade-off: can't route by what's inside | more work per request", "NGINX · HAProxy · cloud load balancers → both layers"], slice=False),
 "S12": dict(type="CHAP + ARCH + CALLOUT", card="title-demote-to-label · NetworkGraph (LB failover) · canvas-materialize-moves · diagram-cascade · draw-svg-trace", vis="Active-passive LB pair; LB 1 dies, VIP moves to LB 2", tin="hard cut", big="LB 1 fails, VIP slides to LB 2", key=["06 / Redundancy", "LB 1 · active / LB 2 · standby", "VIP"], slice=False),
 "S13": dict(type="CHAP + REVEAL", card="title-demote-to-label · card-flip-reveal", vis="Three question cards flip to answers after think-pauses", tin="hard cut", big="Card flips (element-level, one per question)", key=["07 / Interview corner", "3 questions + answers (see S13)"], slice=False),
 "S14": dict(type="RECAP", card="title-demote-to-label · list-reveal (checklist)", vis="Six-item checklist with ticks", tin="≤10f crossfade", big="—", key=["Recap", "6 checklist items (see S14)"], slice=False),
 "S15": dict(type="RECAP (outro, INTRO variant)", card="glow-flyline-moves · glow-orb-ambient (GlowOrbIntro variant)", vis="Next-episode card: Consistent Hashing", tin="≤10f crossfade", big="—", key=["Next episode", "Consistent Hashing", "Add a server without reshuffling everyone"], slice=False),
}

def tc(f):
    s = f / 30
    return f"{int(s // 60)}:{s % 60:04.1f}"


def vo_of(s):
    return s.get("vo")


def timing_line(s, bold=True):
    """Scene length formula: VO-based when the scene is voiced (vo_timing.py), else the scratch word rule."""
    b = (lambda x: f"**{x}**") if bold else (lambda x: x)
    v = vo_of(s)
    if v:
        nf = s["frames"] - s["lead"] - s["tail"]
        return f"lead {s['lead']}f + VO {v['durationS']:.1f}s ({nf}f) + tail {s['tail']}f = {b(str(s['frames']) + 'f')}"
    hold_txt = f" + think-holds {s['holds']}f" if s["holds"] else ""
    return f"lead {s['lead']}f + {s['words']} words × 12f{hold_txt} + tail {s['tail']}f = {b(str(s['frames']) + 'f')}"


def status_of(s):
    v = vo_of(s)
    if v:
        how = "beats on the VO's speech pauses" if v["mode"] == "pauses" else "beats scaled uniformly to the VO"
        return f"scratch VO (`{v['file']}`, {v['durationS']:.1f}s; {how}; word-level alignment is Phase 5)"
    return "draft, scratch timing (words/2.5)"


VOICED = [s["id"] for s in scenes if vo_of(s)]

S13_HOLDS = re.findall(r"\[HOLD (\d+)\]", src.split("\n## S13", 1)[1].split("\n## ", 1)[0])
NUM = {1: "one", 2: "two", 3: "three", 4: "four"}
total_f = scenes[-1]["end"]; total_w = sum(s["words"] for s in scenes)
fname = {s["id"]: f"{s['id']}-{s['slug']}.md" for s in scenes}

# ---------------- script.md ----------------
L = ["# EP01 — Load Balancer · Script (draft v1, scratch timing)", "",
     f"Total narration: **{total_w} words** · scratch runtime **{tc(total_f)}** ({total_f} frames @30fps) · "
     "timing rule `seconds = words / 2.5` (150 wpm), plus per-scene lead-in/tail holds and think-pauses (see storyboard)" +
     (f"; **{', '.join(VOICED)}** are timed to their scratch VO instead." if VOICED else "."),
     "Audience: junior/mid engineers, CS undergrads. Tone: conversational, one idea per sentence. No real-world numbers are claimed; every number on screen counts the animation's own requests or is a labelled toy value.", "",
     "| Scene | Title | Words | Narration (words/2.5) | Scene duration (scratch) |", "|---|---|---|---|---|"]
for s in scenes:
    L.append(f"| {s['id']} | {s['title']} | {s['words']} | {s['narr_s']}s{' (VO)' if vo_of(s) else ''} | {s['frames']/30:.1f}s |")
L.append(f"| **Total** | | **{total_w}** | **{total_w/2.5:.1f}s** | **{total_f/30:.1f}s ({tc(total_f)})** |")
L.append("")
for s in scenes:
    m = M[s["id"]]
    L += [f"## {s['id']} — {s['title']}", ""]
    if s["words"]:
        L += ["> " + s["text"], ""]
    else:
        L += ["> *(no narration — title card)*", ""]
    L += [(f"- Words: **{s['words']}** · {'VO' if vo_of(s) else 'est. narration'} **{s['narr_s']}s** · scene **{s['frames']/30:.1f}s** "
           f"({timing_line(s, bold=False)})") if s["words"] else f"- Scene **{s['frames']/30:.1f}s** (fixed GlowOrbIntro duration)",
          "- On-screen key text (must be readable): " + " · ".join(f"\"{k}\"" for k in m["key"]), ""]
L += ["## Interview questions & model answers", "",
      "Shown in S13 as flip cards (short form on the card back). The fuller spoken model answers below are for the video description and pinned comment.", "",
      "1. **What's the difference between L4 and L7 load balancing?**  ",
      "   L4 works at the transport layer: it sees IP addresses and ports and forwards whole TCP/UDP connections without reading them. That makes it fast, simple and protocol-agnostic. L7 works at the application layer: it reads the HTTP request (path, headers, cookies), so it can route by content, for example `/api` to API servers or cookie-based stickiness. The cost is more work per request.",
      "2. **When would you pick least connections over round robin?**  ",
      "   When requests vary a lot in how long they take, or connections stay open for a long time (WebSockets, streaming). Round robin would keep sending work to a server that is still busy; least connections sends each new request to the server with the fewest active connections.",
      "3. **How do you stop the load balancer from being a single point of failure?**  ",
      "   Run it redundantly. Option 1: an active-passive pair that shares a virtual IP; the standby watches the active one with a heartbeat and takes over the IP if it dies. Option 2: several active load balancers, with DNS spreading clients across them. Add health checks on the servers behind it so the LB routes around failures.", "",
      "## VO / caption notes", "",
      "- Read \"L4 / L7\" as \"layer 4 / layer 7\"; narration already spells it out.",
      "- `/api` → \"slash A-P-I\"; `/images` → \"slash images\". Captions show the written form.",
      "- IP addresses (S09) are on screen only and are not read aloud.",
      f"- S13: no narration during the {NUM[len(S13_HOLDS)]} {'/'.join(sorted(set(S13_HOLDS)))}f think-holds; captions are hidden there and the \"Pause & think\" cue shows instead.", "",
      "## Fact-check notes (why each claim is safe)", "",
      "- Vertical scaling has a ceiling and gets expensive; one server = SPOF: standard, uncontroversial.",
      "- Smooth weighted round robin order (S07) is computed, not asserted; narration only claims \"two requests for every one\", which holds for any WRR variant over a full cycle.",
      "- IP hash: narration says the hash picks a server and that adding/removing servers re-maps many users. That is true for `hash mod N`. The on-screen hash is a labelled toy (octet sum).",
      "- Health checks: \"every few seconds\" and \"a few failed checks in a row\" are qualitative. Thresholds in the animation are illustrative (2 fails / 2 passes, 2s).",
      "- L4/L7: NGINX (stream vs http modules) and HAProxy (`mode tcp` vs `mode http`) both work at either layer, and the major cloud providers offer both L4 and L7 managed load balancers. Kept generic, no product names beyond these.",
      "- Active-passive with a virtual IP plus heartbeat (e.g. VRRP-style) and DNS across several LBs: standard patterns; no protocol named on screen.",
      ]
os.makedirs(os.path.join(ROOT, "legacy"), exist_ok=True)
open(os.path.join(ROOT, "legacy", "script.md"), "w", encoding="utf-8").write("\n".join(L) + "\n")

# ---------------- storyboard/README.md ----------------
R = ["# EP01 — Load Balancer · Storyboard index (draft v1, scratch timing)", "",
     f"**Total scratch runtime: {tc(total_f)}** ({total_f} frames @30fps, {total_w} narration words) — inside the 5:00–8:00 window.",
     "Timing: `scene frames = lead + words × 12 + think-holds + tail` (150 wpm). Crossfades (≤10f) are not subtracted. Re-time to the real VO in Phase 5." +
     (f" Scratch-VO scenes ({', '.join(VOICED)}): `lead + VO length + tail`, beats placed on the VO (see each scene file)." if VOICED else ""),
     "Slice = proposed TASK-004 vertical slice (S02 + S04 + S08). Decisions and deviations: [decisions.md](decisions.md).", "",
     "| Scene | Start–End (scratch) | Duration | Scene type | Shot card · style-key | Key visual | Beats | Transition in |",
     "|---|---|---|---|---|---|---|---|"]
for s in scenes:
    m = M[s["id"]]
    sl = " ⭐ slice" if m["slice"] else ""
    R.append(f"| [{s['id']}]({fname[s['id']]}){sl} | {tc(s['start'])}–{tc(s['end'])} | {s['frames']/30:.1f}s ({s['frames']}f) | {m['type']} | {m['card']} | {m['vis']} | {len(s['beats'])} | {m['tin']} |")
R += ["", "## Runtime by section", "", "| Section | Scenes | Duration |", "|---|---|---|"]
secs = [("Cold open + intro", ["S01", "S02"]), ("Problem → fix", ["S03", "S04"]), ("Algorithms", ["S05", "S06", "S07", "S08", "S09"]),
        ("Health checks", ["S10"]), ("L4 vs L7", ["S11"]), ("Redundancy", ["S12"]), ("Interview corner", ["S13"]), ("Recap + next", ["S14", "S15"])]
byid = {s["id"]: s for s in scenes}
for name, ids in secs:
    f = sum(byid[i]["frames"] for i in ids)
    R.append(f"| {name} | {', '.join(ids)} | {f/30:.1f}s ({tc(f)}) |")
R += ["", "## Energy budget", "", "| Scene | The one big move |", "|---|---|"]
for s in scenes:
    R.append(f"| {s['id']} | {M[s['id']]['big']} |")
R += ["", "Full-frame impacts in the episode: **1** (the mask-wipe S04 → S05). Budget: ≤3. Cuts between scenes are hard cuts or ≤10f crossfades.", "",
      "## Shared conventions (all scenes)", "",
      "- **Canvas** 1920×1080 @30fps. Side safe margin 96px.",
      "- **Section label** (title-demote-to-label end state): top-left (96, 64), \"NN / Title\" 40px Inter 600 caps tracking 0.08em `ink2`; sub-label (algorithms) 40px `teal` after a \" · \". It persists through the chapter and is replaced (not stacked) at the next chapter.",
      "- **Graph area** y 150–840. **Caption band** y 880–1040: sentence captions 56px Inter 500, `ink` at 85%, current word `ink` 100%, ≤2 lines, max width 1500px, centred. Q11 asks ≥56px (stricter than WORKFLOW's 54px), so 56px is used.",
      "- **Base look tokens** (names proposed for `_kit/src/theme/tokens.ts`): `bg` (teal-black gradient + grain + vignette), `ink` (off-white), `ink2` (secondary), `teal` = active / request in flight / healthy, `blue` = structure (edges, outlines), `coral` = failure / overload only. Strokes ≥3px.",
      "- **Fonts**: Inter (all text), JetBrains Mono (counters, IPs, code, badges).",
      "- **BASE_LAYOUT** (node centres): `c1` (300,300) · `c2` (300,500) · `c3` (300,700) · `lb` (960,500) · `s1` (1620,300) · `s2` (1620,500) · `s3` (1620,700). Node boxes: client capsule 220×84, LB 300×130, server 280×124 (REPORT-003-feedback Q4). Labels ≥32px effective. ≤7 nodes per frame.",
      "- **Hop timing**: client→LB 18f, LB→server 18f (direct mode client→server 36f). The LB decides at LB arrival (`start + 18`). Landing frame = node pulse = counter change: one constant per hop (orb-flyline-relay pitfall). Tie-break everywhere: lowest server index.",
      "- **Request visuals**: `teal` dot + short flyline tail (flyline-arc grammar). Failure = `coral` flash + ✗ badge. Responses are not drawn (decision D9).",
      "- **SFX vocabulary** (light, voice-first): landing tick (2 alternating samples, −3 dB steps, first 3 per scene only) · materialize pop · low thud (failure, ≤1 per event) · chapter-demote whoosh (same sound every chapter) · `swoosh-quick` for title stamps · flip \"pa\" · mask-wipe air whoosh. BGM optional, low, ducked under VO.",
      "- **Captions** come from `script.md`. Karaoke word-fill only on: S01 last sentence, S04 \"That's horizontal scaling: scale out, not up.\", S09 \"Same IP, same server, every time.\"",
      ]
open(os.path.join(ROOT, "storyboard", "README.md"), "w", encoding="utf-8").write("\n".join(R) + "\n")

# ---------------- scene files ----------------
for s in scenes:
    m = M[s["id"]]
    timing = timing_line(s) if s["words"] else f"fixed **{s['frames']}f** (GlowOrbIntro)"
    F = [f"# {s['id']} — {s['title']}", "",
         f"- Episode time ({'scratch VO' if vo_of(s) else 'scratch'}): **{tc(s['start'])}–{tc(s['end'])}** · duration {s['frames']/30:.1f}s · {timing}",
         f"- Scene type: {m['type']} · Transition in: {m['tin']} · Big move: {m['big']}" + (" · **TASK-004 slice scene**" if m["slice"] else ""),
         f"- Words: {s['words']} · status: {status_of(s)}", "",
         "## Narration with beats", "", "> " + marked[s["id"]], "",
         "## Beat list", "",
         "| Beat | Trigger word | Frame (scene) | Episode time | Motion | Shot card · style-key / component | Hold |",
         "|---|---|---|---|---|---|---|"]
    for b in s["beats"]:
        desc, card, hold = SRC_BEATS[(s["id"], b["id"])]
        F.append(f"| {b['id']} | {b['trigger'] if b['trigger'] != '(end)' else '— (after narration)'} | {b['frame']} | {tc(s['start'] + b['frame'])} | {fill(desc)} | {card} | {hold} |")
    F += ["", frags[s["id"]], ""]
    open(os.path.join(ROOT, "storyboard", fname[s["id"]]), "w", encoding="utf-8").write("\n".join(F))
print("written", len(scenes), "scene files; total", tc(total_f), total_w, "words")
