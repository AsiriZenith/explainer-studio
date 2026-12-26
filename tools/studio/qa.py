#!/usr/bin/env python
"""QA after `studio render` (TASK-009). Reads the episode's build/scenes.json + the render outputs; writes renders/qa/ (draft: qa-draft/):
  stills/SNN-fFFFF-<beat>.png   key-beat frames cut from the rendered scene chunks
  sheet-chNN-<title>.png        contact sheet per chapter (scenes without a chapter -> sheet-ch00)
  vo-offset.md / audio-margins.md / summary.json
Checks (exit 1 when one fails):
  * VO offset = 0 ± 1 frame: cross-correlation of the final MP4's audio with each scene's source VO at its expected position
  * TASK-012 audio checks on the FINAL mix levels (stem + master gain; skipped in --draft, which renders no stems):
    (a) BGM-only windows -30 LUFS +-1.5 · (b) BGM under VO <= -40 and VO-BGM margin >= 28 dB per scene
    (c) no window without VO louder than -20 LUFS momentary · (d) intro card section >= 8 dB below the VO loudness

  python tools/studio/qa.py <episode> [--draft | --quick] [--scenes S03,S07]
"""
import json, os, re, subprocess, sys, tempfile

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))
TMP = os.environ.get("STUDIO_TMP") or os.path.join(REPO, ".cache", "tmp")
os.makedirs(TMP, exist_ok=True)
os.environ["TEMP"] = os.environ["TMP"] = TMP
tempfile.tempdir = TMP
sys.path.insert(0, os.path.join(HERE, "..", "lib"))
from episodes_dir import episode_dir  # noqa: E402

import numpy as np  # noqa: E402
from PIL import Image, ImageDraw  # noqa: E402

SR = 16000
MARGIN_MIN_DB = 28.0          # TASK-012: VO − BGM under VO, measured on the final mix levels (stems + master gain)
BGM_ONLY_LUFS, BGM_ONLY_TOL = -30.0, 1.5
BGM_UNDER_VO_MAX = -40.0       # target -42; louder than this fails
NO_VO_MOMENTARY_MAX = -20.0    # no window without VO may be louder than this (400 ms momentary)
INTRO_BELOW_VO_DB = 8.0
OFFSET_MAX_FRAMES = 1.0


def decode(path, start=None, dur=None):
    cmd = ["ffmpeg", "-v", "error", "-nostdin"]
    if start is not None:
        cmd += ["-ss", f"{max(0.0, start):.4f}"]
    if dur is not None:
        cmd += ["-t", f"{dur:.4f}"]
    cmd += ["-i", path, "-vn", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"]
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, dtype=np.float32)


def lufs(path, a, b):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", f"atrim={a:.3f}:{b:.3f},ebur128=peak=true", "-f", "null", "-"],
                       capture_output=True, text=True)
    m = re.findall(r"I:\s+(-?[\d.]+) LUFS", r.stderr.split("Summary:")[-1])
    return float(m[-1]) if m else None


def momentary(path):
    """[(t, M LUFS)] every 100 ms from ebur128 (400 ms momentary)."""
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True)
    out = []
    for m in re.finditer(r"t:\s*([\d.]+)\s+TARGET:\S+ LUFS\s+M:\s*(-?[\d.]+|-inf)", r.stderr):
        out.append((float(m.group(1)), float("-inf") if m.group(2) == "-inf" else float(m.group(2))))
    return out


def vo_offsets(ep, subset, audio_path, fps):
    """[(scene id, offset in frames)] of each scene's VO in `audio_path` (episode-timeline audio of exactly these scenes) vs its source
    VO, by cross-correlation of the first 6 s (+ = VO late). Works on a mix (VO is >= 22 dB above the bed) or on the VO stem."""
    rows, pos = [], 0
    for s in subset:
        if s["vo"]:
            at = (pos + s["vo"]["at"]) / fps
            # with a hold inside the scene only the voice before the first hold is where the file has it (TASK-038: holds may be shorter than the search window)
            seg = s["vo"].get("segments")
            ref = decode(os.path.join(ep, "build", "audio", f"{s['id']}.wav"), 0, min(6.0, seg[0]["frames"] / fps) if seg else 6.0)
            pad = 0.5
            mix = decode(audio_path, at - pad, 6.0 + 2 * pad)
            nfft = 1 << (len(mix) + len(ref) - 1).bit_length()
            xc = np.fft.irfft(np.fft.rfft(mix, nfft) * np.conj(np.fft.rfft(ref, nfft)), nfft)
            best = int(np.argmax(xc[: int(2 * pad * SR) + 1]))   # lag 0 = reference starts at the window start
            rows.append((s["id"], (best - pad * SR) / SR * fps))
        pos += s["frames"]
    return rows


def key_frames(s):
    """(frame, label) pairs inside the scene: where something happens."""
    c = [(max(0, s["words"][0]["f"] - 3) if s["words"] else 20, "first-word")]
    g = s.get("graph") or {}
    if g.get("keyText"):
        c.append((g["keyText"]["start"] + 20, "key-text"))
    if g.get("trace"):
        c.append((g["trace"]["start"] + 12, "trace"))
    if isinstance(s["transitionOut"], dict) and s["transitionOut"].get("type") == "mask-wipe":
        c.append((s["transitionOut"]["at"] + 6, "wipe"))
    if s["type"] in ("intro", "chapter"):
        c.append((min(s["frames"] - 1, 75), "card"))
    c += [(s["frames"] // 2, "mid"), (max(0, s["frames"] - 8), "end")]
    out, taken = [], []
    for f, lab in sorted(c):
        f = max(0, min(s["frames"] - 1, f))
        if all(abs(f - t) >= 12 for t in taken):
            out.append((f, lab))
            taken.append(f)
    return out[:7]


def grab(chunk, frame, fps, dst):
    subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-y", "-i", chunk, "-vf", f"select=eq(n\\,{frame})", "-vframes", "1", dst], check=True)


def audio_levels(sc, adir, fps):
    """VO-vs-BGM margin per scene + the BGM-only windows, from the stems in `adir` (pre-master levels).
    -> (margins [(id, vo, bgm, margin)], failures, rest windows, rest LUFS, total seconds). Also used by audio-compare.py."""
    failures, margins = [], []
    vo_s, bgm_s = os.path.join(adir, "stem-vo.wav"), os.path.join(adir, "stem-bgm.wav")
    for s in sc["scenes"]:
        if not s["vo"] or not s["words"]:
            continue
        a = (s["start"] + s["words"][0]["f"]) / fps
        b = (s["start"] + s["vo"]["at"]) / fps + s["vo"]["durationS"]
        if s["vo"].get("segments"):  # think-holds lengthen the scene: the VO ends later than at + durationS
            b = (s["start"] + s["frames"]) / fps
        if True:  # voSpans already exclude the silent holds
            # only narration spans inside the scene (a >2 s pause inside a scene legitimately un-ducks the bed)
            wins = [(max(a, sp["startFrame"] / fps), min(b, sp["endFrame"] / fps)) for sp in sc.get("voSpans", [])
                    if sp["endFrame"] / fps > a and sp["startFrame"] / fps < b]
            wins = [w for w in wins if w[1] - w[0] > 1.0] or [(a, b)]
        # worst window decides (a margin must hold wherever the voice is speaking)
        per = [(lufs(vo_s, x, y), lufs(bgm_s, x, y)) for x, y in wins if y - x > 0.5]
        per = [(pv, pg) for pv, pg in per if pv is not None and pg is not None] or [(lufs(vo_s, a, b), lufs(bgm_s, a, b))]
        v, g = min(per, key=lambda t: t[0] - t[1])
        margins.append((s["id"], v, g, v - g))
        if v - g < MARGIN_MIN_DB:
            failures.append(f"VO-BGM margin {s['id']}: {v - g:.1f} dB (< {MARGIN_MIN_DB})")
    total = sc["totalFrames"] / fps
    rest, prev = [], 0.0
    for sp in sc["voSpans"] + [{"startFrame": total * fps, "endFrame": total * fps}]:
        lo, hi = max(prev + 1.2, 2.0), min(sp["startFrame"] / fps - 0.8, total - 3.0)
        if hi - lo >= 1.5:
            rest.append((lo, hi))
        prev = sp["endFrame"] / fps
    rest_l = [lufs(bgm_s, lo, hi) for lo, hi in rest[:6]]
    return margins, failures, rest, rest_l, total


def main():
    args = sys.argv[1:]
    if "--offset-only" in args:      # render.mjs: check an audio file right after the audio pass:  qa.py <ep> --offset-only <wav>
        ep = episode_dir(args[0])
        sc = json.load(open(os.path.join(ep, "build", "scenes.json"), encoding="utf-8"))
        rows = vo_offsets(ep, sc["scenes"], args[args.index("--offset-only") + 1], sc["episode"]["fps"])
        print(json.dumps(rows))
        sys.exit(1 if any(abs(o) > OFFSET_MAX_FRAMES for _, o in rows) else 0)
    quick = "--quick" in args
    draft = "--draft" in args or quick
    sfx = "-quick" if quick else "-draft" if draft else ""
    scenes_arg = args[args.index("--scenes") + 1].split(",") if "--scenes" in args else None
    ep = episode_dir(args[0])
    eid = os.path.basename(ep)
    sc = json.load(open(os.path.join(ep, "build", "scenes.json"), encoding="utf-8"))
    fps = sc["episode"]["fps"]
    byid = {s["id"]: s for s in sc["scenes"]}
    subset = [byid[i] for i in scenes_arg] if scenes_arg else sc["scenes"]
    chunks = os.path.join(ep, "renders", "scenes" + sfx)
    qa = os.path.join(ep, "renders", "qa" + sfx)
    os.makedirs(os.path.join(qa, "stills"), exist_ok=True)
    tag = args[args.index("--tag") + 1] if "--tag" in args else None
    name = (f"{eid}-{'+'.join(scenes_arg)}" if scenes_arg else eid) + (f"-{tag}" if tag else "") + sfx
    final = os.path.join(ep, "renders", name + ".mp4")
    failures = []

    # ---- stills + contact sheets per chapter
    shots = {}
    for s in subset:
        for f, lab in key_frames(s):
            dst = os.path.join(qa, "stills", f"{s['id']}-f{f:04d}-{lab}.png")
            grab(os.path.join(chunks, f"{s['id']}.mp4"), f, fps, dst)
            shots.setdefault(s["chapter"]["no"] if s["chapter"] else "00", []).append((s["id"], f, lab, dst))
    for no, items in sorted(shots.items()):
        title = next((s["chapter"]["title"] for s in subset if s["chapter"] and s["chapter"]["no"] == no), "intro")
        w, h = sc["episode"].get("width", 1920), sc["episode"].get("height", 1080)
        cols, tw = (6, 300) if h > w else (3, 560)      # a vertical short: narrow pictures, more in a row
        th = tw * h // w
        rows = (len(items) + cols - 1) // cols
        sheet = Image.new("RGB", (cols * tw, rows * (th + 26)), (12, 14, 18))
        d = ImageDraw.Draw(sheet)
        for i, (sid, f, lab, p) in enumerate(items):
            im = Image.open(p).convert("RGB").resize((tw, th), Image.LANCZOS)
            x, y = (i % cols) * tw, (i // cols) * (th + 26)
            sheet.paste(im, (x, y))
            d.text((x + 6, y + th + 6), f"{sid}  f{f}  {lab}   ({f / fps:.1f}s)", fill=(200, 205, 214))
        slug = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")
        sheet.save(os.path.join(qa, f"sheet-ch{no}-{slug}.png"))
    print(f"qa: {sum(len(v) for v in shots.values())} stills, {len(shots)} contact sheet(s) -> {os.path.relpath(qa, ep)}")

    # ---- VO offset on the final MP4's audio
    rows = vo_offsets(ep, subset, final, fps)
    for i, o in rows:
        if abs(o) > OFFSET_MAX_FRAMES:
            failures.append(f"VO offset {i}: {o:+.2f} frames (limit ±{OFFSET_MAX_FRAMES})")
    md = ["# VO offset (final MP4 audio vs source VO)", "", "| Scene | offset (frames) | |", "|---|---|---|"]
    md += [f"| {i} | {o:+.2f} | {'ok' if abs(o) <= OFFSET_MAX_FRAMES else 'FAIL'} |" for i, o in rows]
    open(os.path.join(qa, "vo-offset.md"), "w", encoding="utf-8").write("\n".join(md) + "\n")
    print("VO offset (frames): " + ", ".join(f"{i} {o:+.2f}" for i, o in rows))

    # ---- VO vs BGM margins (stems)
    margins = []
    adir = os.path.join(ep, "renders", "audio-draft" if draft else "audio")
    vo_s, bgm_s = os.path.join(adir, "stem-vo.wav"), os.path.join(adir, "stem-bgm.wav")
    if os.path.isfile(vo_s) and os.path.isfile(bgm_s):
        margins, failures_m, rest, rest_l, total = audio_levels(sc, adir, fps)
        failures += failures_m
        gain = json.load(open(os.path.join(adir, "master.json"), encoding="utf-8"))["gainDb"]
        # --- TASK-012 final-mix checks (stems carry the pre-master level; the master gain is one constant) ---
        vo_all = (lufs(vo_s, 0, total) or -99) + gain
        for (lo, hi), x in zip(rest, rest_l):
            if x is not None and abs(x + gain - BGM_ONLY_LUFS) > BGM_ONLY_TOL:
                failures.append(f"BGM-only {lo:.0f}-{hi:.0f}s: {x + gain:.1f} LUFS on the final mix (target {BGM_ONLY_LUFS:.0f} ±{BGM_ONLY_TOL})")
        for i, v, g, m in margins:
            if g + gain > BGM_UNDER_VO_MAX:
                failures.append(f"BGM under VO {i}: {g + gain:.1f} LUFS on the final mix (> {BGM_UNDER_VO_MAX:.0f})")
        master = os.path.join(adir, "master.wav")
        mom = momentary(master)
        spans = [(sp["startFrame"] / fps - 0.4, sp["endFrame"] / fps + 0.4) for sp in sc["voSpans"]]
        quiet = [(t, m) for t, m in mom if t > 0.5 and not any(a <= t <= b for a, b in spans)]
        worst = max(quiet, key=lambda x: x[1]) if quiet else (0, -99)
        if worst[1] > NO_VO_MOMENTARY_MAX:
            failures.append(f"momentary {worst[1]:.1f} LUFS at {worst[0]:.1f}s with no VO (limit {NO_VO_MOMENTARY_MAX:.0f})")
        intro_rows = []
        for s in sc["scenes"]:
            if s["type"] == "intro":
                a, b = s["start"] / fps, (s["start"] + s["frames"]) / fps
                mx = max((m for t, m in mom if a + 0.4 <= t <= b), default=-99)
                intro_rows.append((s["id"], mx))
                if mx > vo_all - INTRO_BELOW_VO_DB:
                    failures.append(f"intro {s['id']}: momentary max {mx:.1f} LUFS is not {INTRO_BELOW_VO_DB:.0f} dB below the VO ({vo_all:.1f})")
        print(f"final mix: VO {vo_all:.1f} LUFS; BGM-only " + ", ".join(f"{x + gain:.1f}" for x in rest_l if x is not None) + "; BGM under VO mean "
              f"{sum(g for _, _, g, _ in margins) / max(1, len(margins)) + gain:.1f}; no-VO momentary max {worst[1]:.1f} @ {worst[0]:.1f}s; intro " + ", ".join(f"{i} {m:.1f}" for i, m in intro_rows))
        open(os.path.join(qa, "final-mix-levels.json"), "w").write(json.dumps({"gainDb": gain, "voLufs": vo_all, "bgmOnly": [(lo, hi, x + gain) for (lo, hi), x in zip(rest, rest_l) if x is not None],
              "bgmUnderVo": [(i, g + gain) for i, _, g, _ in margins], "noVoMomentaryMax": worst, "intro": intro_rows}, indent=1))
        md = ["# Audio margins (pre-master stem levels; add the master gain for the final mix)", "",
              "| Scene | VO (LUFS) | BGM under VO (LUFS) | margin (dB) |", "|---|---|---|---|"]
        md += [f"| {i} | {v:.1f} | {g:.1f} | {m:.1f} {'ok' if m >= MARGIN_MIN_DB else 'FAIL'} |" for i, v, g, m in margins]
        md += ["", "BGM-only windows (LUFS): " + ", ".join(f"{lo:.0f}-{hi:.0f}s {x:.1f}" for (lo, hi), x in zip(rest, rest_l) if x is not None)]
        open(os.path.join(qa, "audio-margins.md"), "w", encoding="utf-8").write("\n".join(md) + "\n")
        print("margins (dB): " + ", ".join(f"{i} {m:.1f}" for i, _, _, m in margins))
    else:
        print("margins: skipped (no stems in a draft render)")
    json.dump({"offsets": rows, "margins": margins, "failures": failures}, open(os.path.join(qa, "summary.json"), "w"), indent=1)
    for f in failures:
        print("QA FAIL:", f)
    sys.exit(1 if failures else 0)


if __name__ == "__main__":
    main()
