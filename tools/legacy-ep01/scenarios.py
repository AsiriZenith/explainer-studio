"""timing.json + sim.json (+ sim2.json) -> scenarios.json: everything an episode project needs per scene,
so no EP01 frame, request list or beat time is hand-typed in TypeScript.

Per scene: frames, lead, tail, beats {B1: frame, ...}, narration words with their start frames (captions),
the VO block when the scene is voiced (vo_timing.py), and -- for NetworkGraph scenes -- the exact simulation
input the Python oracle used (nodes, layout, algorithm, requests with start/service frames, state events,
health-check config). The _kit oracle tests feed these inputs to the TS simulate() and compare with sim.json.

Usage: python scenarios.py [timing.json] [sim.json] [sim2.json] [scenarios.json]
"""
import json, os, re, sys

import sys as _sys
_sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
from episodes_dir import legacy_dir
HERE = legacy_dir()   # data folder = <episode>/legacy (env EXPLAINER_EPISODE_DIR / EXPLAINER_EPISODES_DIR)
a = sys.argv[1:] + [None] * 4
TIMING = a[0] or os.path.join(HERE, "timing.json")
SIMS = [a[1] or os.path.join(HERE, "sim.json"), a[2] or os.path.join(HERE, "sim2.json")]
OUT = a[3] or os.path.join(HERE, "scenarios.json")

FRAGS = os.path.join(HERE, "frags.md")
scenes = json.load(open(TIMING, encoding="utf-8"))
sim = {}
for f in SIMS:
    sim.update(json.load(open(f, encoding="utf-8")))

# BASE graph (storyboard README "BASE_LAYOUT"; IPs = RFC 5737 documentation range, decision D7)
LAYOUT = {"c1": [300, 300], "c2": [300, 500], "c3": [300, 700], "lb": [960, 500],
          "s1": [1620, 300], "s2": [1620, 500], "s3": [1620, 700]}
IPS = {"c1": "203.0.113.10", "c2": "203.0.113.21", "c3": "203.0.113.35"}
BASE_NODES = ([{"id": c, "kind": "client", "label": "Client", "ip": IPS[c]} for c in ("c1", "c2", "c3")]
              + [{"id": "lb", "kind": "loadBalancer", "label": "Load balancer"}]
              + [{"id": f"s{i}", "kind": "server", "label": f"Server {i}"} for i in (1, 2, 3)])


def frag_lines(sid, prefix):
    """Machine cue lines `- <prefix>: ...` (up to ' — ' commentary) of FRAG <sid> in frags.md."""
    txt = open(FRAGS, encoding="utf-8").read()
    m = re.search(rf"^### FRAG {sid}\r?\n(.*?)(?=^### FRAG |\Z)", txt, flags=re.M | re.S)
    if not m:
        return []
    out = []
    for ln in m.group(1).splitlines():
        mm = re.match(rf"^- {prefix}: (.*)$", ln)
        if mm:
            out.append(mm.group(1).split(" — ")[0].strip())
    return out


def norm_word(w):
    return re.sub(r"[^a-z0-9']", "", w.lower())


def resolve(sid, anchor, beats, words, facts):
    """Anchor -> scene-relative frame, or a symbolic anchor ('demote' | 'landings') resolved by the TS scene code."""
    if anchor in ("demote", "landings"):
        return anchor
    if anchor == "start":
        return 0
    m = re.fullmatch(r"sim:(\w+)([+-]\d+)?", anchor)
    if m:
        return int(facts[m.group(1)]) + int(m.group(2) or 0)
    m = re.fullmatch(r"(B\d+)(?:([+-]\d+)|~([A-Za-z0-9']+))?", anchor)
    assert m, f"{sid}: bad anchor {anchor!r}"
    f = beats[m.group(1)]
    if m.group(2):
        return f + int(m.group(2))
    if m.group(3):
        want = norm_word(m.group(3))
        for w in words:
            if w["f"] >= f and norm_word(w["w"]) == want:
                return w["f"]
        raise AssertionError(f"{sid}: word {m.group(3)!r} not found at/after {m.group(1)} (frame {f})")
    return f


def kv(parts):
    return dict(p.split("=", 1) for p in parts if "=" in p)


def words_of(text):
    return [w for w in text.split() if re.search(r"[A-Za-z0-9]", w)]


out = {"_generated": "by docs/tools/ep01/scenarios.py from timing.json + sim*.json -- do not edit",
       "fps": 30, "layout": {k: {"x": v[0], "y": v[1]} for k, v in LAYOUT.items()}, "scenes": {}}
total = 0
for s in scenes:
    words = words_of(s["text"])
    wf = s.get("wordFrames") or []
    assert len(wf) == len(words), f"{s['id']}: {len(wf)} word frames for {len(words)} words"
    d = {"id": s["id"], "title": s["title"], "start": s["start"], "frames": s["frames"], "lead": s["lead"], "tail": s["tail"],
         "beats": {b["id"]: b["frame"] for b in s["beats"]},
         "words": [{"w": w, "f": f} for w, f in zip(words, wf)],
         "vo": s.get("vo")}
    facts = sim.get(s["id"], {}).get("facts", {})
    cams = []
    for ln in frag_lines(s["id"], "cam"):
        a = dict(p.split("=", 1) for p in ln.split())
        k = {"at": resolve(s["id"], a["at"], d["beats"], d["words"], facts),
             "focus": "all" if a["focus"] == "all" else a["focus"].split(",")}
        if "zoom" in a:
            k["zoom"] = float(a["zoom"])
        if "dim" in a:
            k["dimOthers"] = float(a["dim"])
        if "dur" in a:
            k["dur"] = int(a["dur"])
        cams.append(k)
    if cams:
        d["camera"] = cams
    sfx = []
    for ln in frag_lines(s["id"], "sfx"):
        toks = ln.split()
        a = kv(toks[1:])
        at = next(t[1:] for t in toks[1:] if t.startswith("@"))
        c = {"sound": toks[0], "at": resolve(s["id"], at, d["beats"], d["words"], facts), "vol": float(a.get("vol", 1))}
        if "first" in a:
            c["first"] = int(a["first"])
        sfx.append(c)
    if sfx:
        d["sfx"] = sfx
    si = sim.get(s["id"], {}).get("input")
    if si:
        nodes = []
        for n in BASE_NODES:
            n = dict(n)
            if si.get("weights") and n["id"] in si["weights"]:
                n["weight"] = si["weights"][n["id"]]
            nodes.append(n)
        d["sim"] = {"nodes": nodes, "algorithm": si["algorithm"], "requests": si["requests"]}
        for k in ("stateEvents", "healthChecks"):
            if k in si:
                d["sim"][k] = si[k]
    out["scenes"][s["id"]] = d
    total = s["end"]
out["totalFrames"] = total
json.dump(out, open(OUT, "w", encoding="utf-8", newline="\n"), indent=1, ensure_ascii=False)
print(f"scenarios.json: {len(out['scenes'])} scenes, {sum(1 for v in out['scenes'].values() if 'sim' in v)} with sim input, "
      f"{sum(1 for v in out['scenes'].values() if v['vo'])} voiced, total {total}f")
