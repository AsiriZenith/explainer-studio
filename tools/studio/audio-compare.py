#!/usr/bin/env python
"""Compare two audio masters of the same episode (TASK-029 Step 3): the Remotion master vs the ffmpeg-engine master.
  python tools/studio/audio-compare.py <episode> <dir A (reference, e.g. renders/audio)> <dir B (e.g. a --out dir of audio-mix.mjs --master)>
Each dir holds master.wav, master.json and stem-vo/bgm/sfx.wav. Reports (and exits 1 when a tolerance is broken):
  integrated LUFS and true peak of the masters (±0.2) · VO offsets of each master vs the source VO (0 ± 1 frame)
  BGM-only window levels and BGM-under-VO levels / margins on the final-mix scale (±0.5 dB)
  null test: A − B, residual level in dBFS and as dB below A (whole file; and the loudest 1 s)
"""
import importlib.util, json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "lib"))
spec = importlib.util.spec_from_file_location("qa", os.path.join(HERE, "qa.py"))
qa = importlib.util.module_from_spec(spec)
spec.loader.exec_module(qa)
import numpy as np  # noqa: E402
from episodes_dir import episode_dir  # noqa: E402


def pcm(path):
    r = subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", path, "-f", "f32le", "-ac", "2", "-ar", "48000", "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype="<f4").reshape(-1, 2)


def db(x):
    return 20 * np.log10(max(float(x), 1e-12))


def main():
    ep = episode_dir(sys.argv[1])
    A, B = os.path.abspath(sys.argv[2]), os.path.abspath(sys.argv[3])
    sc = json.load(open(os.path.join(ep, "build", "scenes.json"), encoding="utf-8"))
    fps = sc["episode"]["fps"]
    bad, rows = [], []

    def row(name, a, b, tol, unit=""):
        d = None if a is None or b is None else b - a
        ok = d is not None and abs(d) <= tol
        rows.append(f"| {name} | {a:.2f}{unit} | {b:.2f}{unit} | {d:+.2f} | ±{tol} | {'ok' if ok else 'FAIL'} |")
        if not ok:
            bad.append(f"{name}: {a} vs {b}")

    la, lb = qa.lufs(os.path.join(A, "master.wav"), 0, 1e6), qa.lufs(os.path.join(B, "master.wav"), 0, 1e6)
    ma, mb = (json.load(open(os.path.join(d, "master.json"), encoding="utf-8")) for d in (A, B))
    row("master integrated LUFS", la, lb, 0.2)
    row("master true peak dBTP", ma["out"]["TP"], mb["out"]["TP"], 0.2)
    row("master gain dB", ma["gainDb"], mb["gainDb"], 0.5)
    row("pre-master integrated LUFS", ma["in"]["I"], mb["in"]["I"], 0.2)

    oa = dict(qa.vo_offsets(ep, sc["scenes"], os.path.join(A, "master.wav"), fps))
    ob = dict(qa.vo_offsets(ep, sc["scenes"], os.path.join(B, "master.wav"), fps))
    offs = "\n".join(f"| VO offset {i} (frames) | {oa[i]:+.2f} | {ob[i]:+.2f} | | ±1 | {'ok' if abs(ob[i]) <= 1 else 'FAIL'} |" for i in ob)
    for i in ob:
        if abs(ob[i]) > 1:
            bad.append(f"VO offset {i} {ob[i]:+.2f} frames")

    ga, gb = ma["gainDb"], mb["gainDb"]
    mga, fa, ra, rla, _ = qa.audio_levels(sc, A, fps)
    mgb, fb, rb, rlb, _ = qa.audio_levels(sc, B, fps)
    for (lo, hi), x, y in zip(ra, rla, rlb):
        row(f"BGM-only {lo:.0f}-{hi:.0f}s (final-mix LUFS)", x + ga, y + gb, 0.5)
    for (i, v1, g1, m1), (_, v2, g2, m2) in zip(mga, mgb):
        row(f"BGM under VO {i} (final-mix LUFS)", g1 + ga, g2 + gb, 0.5)
        row(f"VO-BGM margin {i} (dB)", m1, m2, 0.5)

    # null test. Remotion places every asset on a ~1/3 ms grid (±16 samples of jitter, a different one per asset: VO, bed and each SFX), which is
    # inaudible but makes a sample-exact subtraction of the SUM meaningless. So: per STEM, per scene, B is aligned to A by cross-correlation
    # (±64 samples) and the residual is measured; the master is done the same way (best single lag per scene) for information.
    sr = 48000
    null = []

    def aligned_null(label, fa, fb):
        x, y = pcm(fa), pcm(fb)
        m = min(len(x), len(y))
        e_res = e_ref = 0.0
        lags, worst = [], (-999.0, 0)
        BL, PAD = sr, 64
        for b0 in range(PAD, m - BL - PAD, BL):               # 1 s blocks
            xa = x[b0:b0 + BL, 0].astype("float64")
            if not np.any(xa):
                continue
            yb = y[b0 - PAD:b0 + BL + PAD, 0].astype("float64")   # B with +-PAD samples around the block
            nf = 1 << (BL + 2 * PAD).bit_length()
            xc = np.fft.irfft(np.fft.rfft(yb, nf) * np.conj(np.fft.rfft(xa, nf)), nf)[: 2 * PAD + 1]
            k = int(np.argmax(xc)) - PAD                     # B[t + k] ~ A[t]
            d = xa - y[b0 + k:b0 + k + BL, 0].astype("float64")
            er, ef = float((d ** 2).sum()), float((xa ** 2).sum())
            e_res += er; e_ref += ef; lags.append(k)
            rr = 10 * np.log10((er + 1e-18) / (ef + 1e-18))
            if ef > 1e-6 and rr > worst[0]:
                worst = (rr, b0 // sr)
        null.append(f"{label}: length A {len(x)} / B {len(y)} samples; block lag {min(lags)}..{max(lags)} samples; "
                    f"residual after alignment {10 * np.log10((e_res + 1e-18) / (e_ref + 1e-18)):.1f} dB re the signal (worst 1 s block at {worst[1]} s: {worst[0]:.1f} dB)")

    def envelope(stem):
        """100 ms RMS envelope of each stem, B vs A: the ducking curve is the thing that must match (not the waveform phase)."""
        x, y = pcm(os.path.join(A, f"stem-{stem}.wav"))[:, 0], pcm(os.path.join(B, f"stem-{stem}.wav"))[:, 0]
        m = min(len(x), len(y)) // 4800 * 4800
        ea = np.sqrt((x[:m].reshape(-1, 4800).astype("float64") ** 2).mean(axis=1))
        eb = np.sqrt((y[:m].reshape(-1, 4800).astype("float64") ** 2).mean(axis=1))
        keep = (ea > 10 ** (-80 / 20)) & (eb > 10 ** (-80 / 20))
        dd = 20 * np.log10(eb[keep] / ea[keep])
        null.append(f"stem {stem} 100 ms envelope, B vs A over {int(keep.sum())} windows: mean {dd.mean():+.2f} dB, 95th percentile |Δ| {np.percentile(np.abs(dd), 95):.2f} dB, max |Δ| {np.abs(dd).max():.2f} dB")

    for stem in ("vo", "bgm", "sfx"):
        envelope(stem)
    for stem in ("vo", "bgm", "sfx"):
        aligned_null(f"stem {stem}", os.path.join(A, f"stem-{stem}.wav"), os.path.join(B, f"stem-{stem}.wav"))
    aligned_null("master", os.path.join(A, "master.wav"), os.path.join(B, "master.wav"))
    out = ["# Audio engine comparison", "", f"A (reference): {A}", f"B: {B}", "",
           "| check | A | B | B−A | tolerance | |", "|---|---|---|---|---|---|", *rows, offs, "", "## Null test (A − B)", "", *[f"- {l}" for l in null], ""]
    print("\n".join(out))
    if len(sys.argv) > 4:
        open(sys.argv[4], "w", encoding="utf-8").write("\n".join(out))
    for b in bad:
        print("FAIL:", b)
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
