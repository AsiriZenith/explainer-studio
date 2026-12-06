#!/usr/bin/env python
"""Level report for the BGM bed (TASK-008 4b): BGM-only level outside VO, BGM level under VO, VO level, margin per scene,
v2 vs v3. Needs the separately rendered stems (STEMS=1 bash tools/studio/render-slice.sh <ep> Episode <name>.mp4):
  <episode>/renders/stems/<name>.{vo,bgm,sfx}.wav    and the episode's build/scenes.json (windows come from it).
v3 = measured on the stems. v2 = the v2 envelope constants (rest 0.33 / ducked 0.15) applied to the SAME track, measured with ffmpeg
over the same windows (the v2 renders are baked MP4s with BGM+VO+SFX mixed, so their stems cannot be separated after the fact).

  python tools/studio/measure_audio.py <episode> [name=ep01-slice-v3]
"""
import json, os, re, subprocess, sys, tempfile

sys.stdout.reconfigure(encoding="utf-8")

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))
TMP = os.path.join(REPO, ".cache", "tmp")
os.makedirs(TMP, exist_ok=True)
os.environ["TEMP"] = os.environ["TMP"] = TMP
tempfile.tempdir = TMP
sys.path.insert(0, os.path.join(HERE, "..", "lib"))
from episodes_dir import episode_dir  # noqa: E402

FPS = 30
V2 = {"rest": 0.33, "ducked": 0.15}
V3 = {"rest": 0.186, "ducked": 0.037}


def lufs(path, windows, gain=1.0):
    """Integrated LUFS of the concatenation of [(a, b), ...] seconds of `path`, optionally scaled by `gain`."""
    if not windows:
        return None
    parts = [f"[0:a]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS[s{i}]" for i, (a, b) in enumerate(windows)]
    chain = "".join(f"[s{i}]" for i in range(len(windows)))
    fg = ";".join(parts) + f";{chain}concat=n={len(windows)}:v=0:a=1,volume={gain},ebur128=peak=true"
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-filter_complex", fg, "-f", "null", "-"], capture_output=True, text=True)
    m = re.findall(r"I:\s+(-?[\d.]+) LUFS", r.stderr.split("Summary:")[-1])
    return float(m[-1]) if m else None


def main():
    ep = episode_dir(sys.argv[1])
    name = sys.argv[2] if len(sys.argv) > 2 else "ep01-slice-v3"
    sc = json.load(open(os.path.join(ep, "build", "scenes.json"), encoding="utf-8"))
    st = os.path.join(ep, "renders", "stems")
    vo, bgm = os.path.join(st, f"{name}.vo.wav"), os.path.join(st, f"{name}.bgm.wav")
    track = os.path.join(REPO, "packages", "kit", "public", "audio", "bgm", "g-eazy-nba-type.mp3")
    total = sc["totalFrames"] / FPS
    # windows
    voice = [(s["id"], (s["start"] + s["vo"]["at"]) / FPS, (s["start"] + s["vo"]["at"]) / FPS + s["vo"]["durationS"]) for s in sc["scenes"] if s["vo"]]
    spans = [(a["startFrame"] / FPS, a["endFrame"] / FPS) for a in sc["voSpans"]]
    # "rest" windows: between merged VO spans, 1.2 s after the previous span ends (release done) to 0.8 s before the next starts,
    # and clear of the 2 s fade-in / 3 s fade-out; only windows >= 1.5 s count
    rest, prev = [], 0.0
    for a, b in spans + [(total, total)]:
        lo, hi = max(prev + 1.2, 2.0), min(a - 0.8, total - 3.0)
        if hi - lo >= 1.5:
            rest.append((lo, hi))
        prev = b
    rows = []
    for sid, a, b in voice:
        v_lvl = lufs(vo, [(a, b)])
        b3 = lufs(bgm, [(a, b)])
        b2 = lufs(track, [(a + 0.0, b)], gain=V2["ducked"])      # v2: ducked 0.15 under VO (same track position as v3 uses, starts at 0)
        rows.append((sid, v_lvl, b2, b3))
    rest3 = lufs(bgm, rest)
    rest2 = lufs(track, rest, gain=V2["rest"])
    L = [f"# Audio levels — {name} (v2 vs v3)", "",
         f"Windows from build/scenes.json: VO per scene = first word (alignment) to end of file; BGM-only = {len(rest)} gap window(s) outside the VO "
         f"(≥1.2 s after a span, ≥0.8 s before the next, clear of the fades): " + ", ".join(f"{a:.1f}-{b:.1f}s" for a, b in rest) + ".", "",
         "| Measure | v2 | v3 | target v3 |", "|---|---|---|---|",
         f"| BGM bed, no VO (LUFS) | {rest2:.1f} | {rest3:.1f} | ≈ −31 |",
         ]
    for sid, v, b2, b3 in rows:
        L.append(f"| BGM under VO {sid} (LUFS) | {b2:.1f} | {b3:.1f} | ≈ −45 |")
    for sid, v, b2, b3 in rows:
        L.append(f"| VO {sid} (LUFS) | {v:.1f} | {v:.1f} | unchanged |")
    for sid, v, b2, b3 in rows:
        L.append(f"| Margin VO − BGM {sid} (dB) | {v - b2:.1f} | {v - b3:.1f} | ≥ 22 |")
    L += ["", "v2 = the v2 envelope (rest 0.33, ducked 0.15 on the same track) measured with ffmpeg over the same windows; v3 = measured on the rendered BGM/VO stems.", ""]
    out = "\n".join(L)
    print(out)
    qa = os.path.join(ep, "renders", "qa")
    os.makedirs(qa, exist_ok=True)
    open(os.path.join(qa, "audio-levels-v2-v3.md"), "w", encoding="utf-8").write(out)


if __name__ == "__main__":
    main()
