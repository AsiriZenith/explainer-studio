"""TASK-007 validation: forced-alignment word times vs the pause-based beat frames of TASK-004 (legacy/timing.json).

  python tools/legacy-ep01/check_alignment.py [S04 S08 ...]

For each beat of a voiced scene: aligned frame = scene lead + round(aligned start seconds * fps) of the beat's trigger word
(`wordIdx` = whitespace word index of the scene text, same indexing as build/alignment.json). Prints a markdown table.
"""
import json, os, sys
sys.stdout.reconfigure(encoding="utf-8")
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
from episodes_dir import episode_dir

ed = episode_dir()
FPS = 30
timing = {s["id"]: s for s in json.load(open(os.path.join(ed, "legacy", "timing.json"), encoding="utf-8"))}
align = {s["id"]: s for s in json.load(open(os.path.join(ed, "build", "alignment.json"), encoding="utf-8"))["scenes"]}
want = sys.argv[1:] or ["S04", "S08"]
allv = []
for sid in want:
    t, al = timing[sid], align[sid]
    lead = t["lead"]
    print(f"\n### {sid} (lead {lead}f)\n\n| Beat | Trigger word | Pause-based f | Aligned f | Diff f | Word status |\n|---|---|---|---|---|---|")
    for b in t["beats"]:
        wi = b.get("wordIdx")
        if wi is None or wi >= len(al["words"]):
            continue
        w = al["words"][wi]
        f = lead + round(w["start"] * FPS)
        d = f - b["frame"]
        allv.append(abs(d))
        print(f"| {b['id']} | {w['w']} | {b['frame']} | {f} | {d:+d} | {w['status']} |")
if allv:
    print(f"\nBeats: {len(allv)} · within 3f: {sum(v <= 3 for v in allv)} · within 6f: {sum(v <= 6 for v in allv)} · max |diff| {max(allv)}f · mean {sum(allv)/len(allv):.1f}f")
