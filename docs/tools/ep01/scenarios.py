"""timing.json + sim.json (+ sim2.json) -> scenarios.json: everything an episode project needs per scene,
so no EP01 frame, request list or beat time is hand-typed in TypeScript.

Per scene: frames, lead, tail, beats {B1: frame, ...}, narration words with their start frames (captions),
the VO block when the scene is voiced (vo_timing.py), and -- for NetworkGraph scenes -- the exact simulation
input the Python oracle used (nodes, layout, algorithm, requests with start/service frames, state events,
health-check config). The _kit oracle tests feed these inputs to the TS simulate() and compare with sim.json.

Usage: python scenarios.py [timing.json] [sim.json] [sim2.json] [scenarios.json]
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
a = sys.argv[1:] + [None] * 4
TIMING = a[0] or os.path.join(HERE, "timing.json")
SIMS = [a[1] or os.path.join(HERE, "sim.json"), a[2] or os.path.join(HERE, "sim2.json")]
OUT = a[3] or os.path.join(HERE, "scenarios.json")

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
