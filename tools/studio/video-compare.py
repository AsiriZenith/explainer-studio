#!/usr/bin/env python
"""Compare two renders of the same episode (TASK-029 Step 7): duration, frame count, audio levels, and N stills pixel-compared.
  python tools/studio/video-compare.py <reference.mp4> <new.mp4> [--stills 5]
Exit 1 when the frame counts differ or a still's mean absolute difference is > 0.5 (of 255)."""
import json, subprocess, sys, tempfile, os, re
import numpy as np
from PIL import Image

def probe(p):
    j = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-count_frames", "-of", "json", p], capture_output=True, text=True).stdout)
    v = next(s for s in j["streams"] if s["codec_type"] == "video")
    a = next(s for s in j["streams"] if s["codec_type"] == "audio")
    return {"duration": float(j["format"]["duration"]), "frames": int(v["nb_read_frames"]), "size": f'{v["width"]}x{v["height"]}', "vcodec": v["codec_name"], "acodec": a["codec_name"]}

def loud(p):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True)
    t = r.stderr.split("Summary:")[-1]
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", t)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", t)[-1])

def frame(p, t, dst):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.3f}", "-i", p, "-frames:v", "1", dst], check=True)

def main():
    ref, new = sys.argv[1], sys.argv[2]
    n = int(sys.argv[sys.argv.index("--stills") + 1]) if "--stills" in sys.argv else 5
    a, b = probe(ref), probe(new)
    print(f"reference: {a}\nnew:       {b}")
    la, lb = loud(ref), loud(new)
    print(f"loudness: ref {la[0]:.2f} LUFS / {la[1]:.2f} dBFS peak; new {lb[0]:.2f} LUFS / {lb[1]:.2f} dBFS peak")
    bad = []
    if a["frames"] != b["frames"]: bad.append(f"frame count {a['frames']} vs {b['frames']}")
    d = b["duration"] - a["duration"]
    print(f"duration difference {d:+.3f} s, frame count {'equal' if a['frames'] == b['frames'] else 'DIFFERENT'}")
    tmp = tempfile.mkdtemp(dir=os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", ".cache", "tmp"))
    for i in range(n):
        t = a["duration"] * (i + 0.5) / n
        fa, fb = os.path.join(tmp, f"a{i}.png"), os.path.join(tmp, f"b{i}.png")
        frame(ref, t, fa); frame(new, t, fb)
        x, y = np.asarray(Image.open(fa).convert("RGB"), dtype="int16"), np.asarray(Image.open(fb).convert("RGB"), dtype="int16")
        mad = float(np.abs(x - y).mean())
        print(f"still {i + 1} at {t:7.2f} s: mean abs difference {mad:.4f} / 255, max {int(np.abs(x - y).max())}")
        if mad > 0.5: bad.append(f"still at {t:.1f}s differs ({mad:.2f})")
    for m in bad: print("FAIL:", m)
    sys.exit(1 if bad else 0)

if __name__ == "__main__":
    main()
