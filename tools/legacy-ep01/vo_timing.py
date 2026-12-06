"""Scratch-VO re-fit (TASK-004 step 4b): scratch timing.json + VO WAVs -> a VO timing.json (same format).

  python vo_timing.py [--mode pauses|uniform] [--base timing.json] [--out timing.vo.json] S04=<wav> S08=<wav> ...

For every voiced scene: frames = lead + VO length + tail; the audio starts at frame `lead`.
Word and beat frames are placed on the VO in one of two ways:

  uniform  every scratch beat/word offset (frame - lead) is scaled by VO frames / scratch narration frames.
           The literal first pass of TASK-004. Ignores the speaker's pauses.
  pauses   (default) speech segments are detected with ffmpeg silencedetect (-40 dB, >= 0.25 s). The narration
           is cut at punctuation into as many runs as there are segments (dynamic programming on the
           cumulative letter-weight vs. speech-time fractions), and inside a segment words are spread by
           letter weight. Still not word-level alignment (Phase 5), but a beat on a sentence start lands on
           the frame the voice starts that sentence instead of drifting by up to ~2 s.

The script prints, per voiced scene, both placements and the beat-by-beat difference, so the choice is visible.
Deterministic: same WAV -> same segments -> same frames.
"""
import argparse, json, os, re, subprocess, sys

sys.stdout.reconfigure(encoding="utf-8")
import sys as _sys
_sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
from episodes_dir import legacy_dir
HERE = legacy_dir()   # data folder = <episode>/legacy (env EXPLAINER_EPISODE_DIR / EXPLAINER_EPISODES_DIR)
FPS = 30
SIL_DB, SIL_D = -40, 0.25

ap = argparse.ArgumentParser()
ap.add_argument("--mode", choices=["pauses", "uniform"], default="pauses")
ap.add_argument("--base", default=os.path.join(HERE, "timing.json"))
ap.add_argument("--out", default=os.path.join(HERE, "timing.vo.json"))
ap.add_argument("--public", default=None, help="folder the WAV paths are made relative to (Remotion public/)")
ap.add_argument("vo", nargs="+", help="SCENE=path.wav  or  SCENE=path.wav::served/name.wav (the name written to timing.json vo.file)")
a = ap.parse_args()

scenes = json.load(open(a.base, encoding="utf-8"))
byid = {s["id"]: s for s in scenes}


def probe(path):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", path],
                       capture_output=True, text=True, check=True)
    return float(r.stdout.strip())


def speech_segments(path, dur):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", f"silencedetect=noise={SIL_DB}dB:d={SIL_D}",
                        "-f", "null", "-"], capture_output=True, text=True)
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", r.stderr)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", r.stderr)]
    sil = list(zip(starts, ends + [dur] * (len(starts) - len(ends))))
    segs, t = [], 0.0
    for s0, s1 in sil:
        if s0 - t > 0.05:
            segs.append((t, s0))
        t = s1
    if dur - t > 0.05:
        segs.append((t, dur))
    return segs


def words_of(text):
    return [w for w in text.split() if re.search(r"[A-Za-z0-9]", w)]


def weight(w):
    return len(re.sub(r"[^A-Za-z0-9]", "", w)) + 1.5  # letters + a per-word constant (onset/gap)


def place_on_pauses(words, segs):
    """Start time (s) of each word: runs of words <-> speech segments, split at punctuation."""
    n, S = len(words), len(segs)
    W = [weight(w) for w in words]
    cw = [0.0]
    for x in W:
        cw.append(cw[-1] + x)
    total_w = cw[-1]
    sp = [e - s for s, e in segs]
    ct = [0.0]
    for x in sp:
        ct.append(ct[-1] + x)
    total_t = ct[-1]
    # boundary i = between word i-1 and word i (1..n-1); punctuation after word i-1 makes it a cheap cut
    punct = [bool(re.search(r"[.,:;?!—]$", words[i - 1])) for i in range(1, n)]
    INF = float("inf")
    # dp[j][i]: best cost placing the first j cuts, the j-th cut at boundary i
    dp = [[INF] * (n + 1) for _ in range(S)]
    back = [[0] * (n + 1) for _ in range(S)]
    dp[0][0] = 0.0
    for j in range(1, S):
        target = ct[j] / total_t
        for i in range(j, n - (S - 1 - j)):
            c = (cw[i] / total_w - target) ** 2 + (0 if punct[i - 1] else 0.02)
            best, arg = INF, 0
            for k in range(j - 1, i):
                if dp[j - 1][k] < best:
                    best, arg = dp[j - 1][k], k
            dp[j][i] = best + c
            back[j][i] = arg
    cuts = [n]
    if S > 1:
        i = min(range(n), key=lambda x: dp[S - 1][x])
        for j in range(S - 1, 0, -1):
            cuts.append(i)
            i = back[j][i]
    cuts.append(0)
    cuts = sorted(set(cuts))
    assert len(cuts) == S + 1, f"could not split {n} words into {S} runs"
    starts = []
    for j in range(S):
        lo, hi = cuts[j], cuts[j + 1]
        s0, s1 = segs[j]
        tw = cw[hi] - cw[lo]
        for i in range(lo, hi):
            starts.append(s0 + (s1 - s0) * (cw[i] - cw[lo]) / tw)
    runs = [" ".join(words[cuts[j]:cuts[j + 1]]) for j in range(S)]
    return starts, runs


out = json.loads(json.dumps(scenes))
outby = {s["id"]: s for s in out}
for spec in a.vo:
    sid, path = spec.split("=", 1)
    served = None
    if "::" in path:
        path, served = path.split("::", 1)
    s, o = byid[sid], outby[sid]
    dur = probe(path)
    words = words_of(s["text"])
    nf = round(dur * FPS)
    lead = s["lead"]
    scratch_narr = s["words"] * 12
    k = nf / scratch_narr
    uni_w = [lead + round((f - lead) * k) for f in s["wordFrames"]]
    uni_b = {b["id"]: lead + round((b["frame"] - lead) * k) for b in s["beats"]}
    segs = speech_segments(path, dur)
    starts, runs = place_on_pauses(words, segs)
    pau_w = [lead + round(t * FPS) for t in starts]
    speech_end = lead + round(segs[-1][1] * FPS)
    pau_b = {b["id"]: (pau_w[b["wordIdx"]] if b["wordIdx"] < len(words) else speech_end) for b in s["beats"]}
    use_w, use_b = (pau_w, pau_b) if a.mode == "pauses" else (uni_w, uni_b)
    for b in o["beats"]:
        b["frame"] = use_b[b["id"]]
    o["wordFrames"] = use_w
    o["frames"] = lead + nf + s["tail"]
    o["narr_s"] = round(dur, 1)
    rel = served or (os.path.relpath(path, a.public).replace(os.sep, "/") if a.public else os.path.basename(path))
    o["vo"] = {"file": rel, "durationS": round(dur, 3), "at": lead, "mode": a.mode,
               "segments": [[round(x, 3), round(y, 3)] for x, y in segs]}
    print(f"== {sid}: VO {dur:.2f}s = {nf}f -> scene {o['frames']}f (scratch {s['frames']}f); {len(segs)} speech segments; mode={a.mode}")
    for j, (seg, run) in enumerate(zip(segs, runs)):
        print(f"   seg {j + 1:>2} {seg[0]:6.2f}-{seg[1]:6.2f}s  {run}")
    print("   beat  scratch  uniform  pauses  (uniform - pauses)")
    for b in s["beats"]:
        print(f"   {b['id']:<4} {b['frame']:>7} {uni_b[b['id']]:>8} {pau_b[b['id']]:>7}  {uni_b[b['id']] - pau_b[b['id']]:+5d}f "
              f"({(uni_b[b['id']] - pau_b[b['id']]) / FPS:+.2f}s)  '{b['trigger']}'")

t = 0
for s in out:
    s["start"] = t
    t += s["frames"]
    s["end"] = t
json.dump(out, open(a.out, "w", encoding="utf-8", newline="\n"), indent=1, ensure_ascii=False)
print(f"wrote {a.out}: total {t}f")
