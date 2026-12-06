"""Scratch timing calculator for EP01 storyboard (not production code).
seconds = words / 2.5  ->  12 frames per word @30fps. Beat frame = lead + 12*words_before + holds_before.
wordFrames[i] = start frame of narration word i (same rule) -> captions. A VO timing (vo_timing.py) replaces
beats[].frame, wordFrames and frames of the voiced scenes and adds a "vo" block.
"""
import re, sys, json, os

import sys as _sys
_sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
from episodes_dir import legacy_dir
HERE = legacy_dir()   # data folder = <episode>/legacy (env EXPLAINER_EPISODE_DIR / EXPLAINER_EPISODES_DIR)
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "narration.txt")
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, "timing.json")

FPW = 12  # frames per word at 150 wpm, 30 fps
FIXED = {"S02": 170}  # GlowOrbIntro, no narration

src = open(SRC, encoding="utf-8").read()
scenes = []
for block in re.split(r"^## ", src, flags=re.M)[1:]:
    head, body = block.split("\n", 1)
    parts = [p.strip() for p in head.split("|")]
    sid, slug, title = parts[0], parts[1], parts[2]
    lead = int(parts[3].split("=")[1]); tail = int(parts[4].split("=")[1])
    body = body.strip()
    tokens = re.findall(r"\[B\d+:[^\]]*\]|\[HOLD \d+\]|\S+", body)
    words, holds, beats, narr, wframes = 0, 0, [], [], []
    for t in tokens:
        if t.startswith("[B"):
            m = re.match(r"\[(B\d+):\s*(.*)\]", t, re.S)
            desc, card, hold = [x.strip() for x in m.group(2).split("||")]
            beats.append({"id": m.group(1), "desc": desc, "card": card, "hold": hold, "frame": lead + words * FPW + holds, "wordIdx": words})
        elif t.startswith("[HOLD"):
            holds += int(t[6:-1])
        else:
            if re.search(r"[A-Za-z0-9]", t):
                wframes.append(lead + words * FPW + holds)
                words += 1
            narr.append(t)
    # trigger word = first word after marker
    flat = [w for w in narr if re.search(r"[A-Za-z0-9]", w)]
    for b in beats:
        b["trigger"] = flat[b["wordIdx"]] if b["wordIdx"] < len(flat) else "(end)"
    dur = FIXED.get(sid, lead + words * FPW + holds + tail)
    scenes.append({"id": sid, "slug": slug, "title": title, "lead": lead, "tail": tail, "words": words,
                   "holds": holds, "narr_s": round(words / 2.5, 1), "frames": dur, "beats": beats,
                   "text": " ".join(narr), "wordFrames": wframes})

t = 0
for s in scenes:
    s["start"] = t; t += s["frames"]; s["end"] = t

def tc(f):
    s = f / 30
    return f"{int(s // 60)}:{s % 60:04.1f}"

total_words = sum(s["words"] for s in scenes)
print(f"TOTAL words={total_words}  frames={t}  runtime={tc(t)}")
for s in scenes:
    print(f"{s['id']} {s['slug']:<18} w={s['words']:>3} narr={s['narr_s']:>5}s frames={s['frames']:>4} ({s['frames']/30:5.1f}s) {tc(s['start'])}–{tc(s['end'])}")
    for b in s["beats"]:
        print(f"    {b['id']:<3} f{b['frame']:>4} ({b['frame']/30:5.2f}s) '{b['trigger']}'")
json.dump(scenes, open(OUT, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
