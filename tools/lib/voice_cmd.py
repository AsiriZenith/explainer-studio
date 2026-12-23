"""`studio.py voice`: generate narration (cached) with a Whisper speech check, or build a voice audition."""
import json, os, shutil, subprocess

import voice as V

AUDITION_LUFS = -19.0
GAP_SCENE, GAP_CANDIDATE = 1.0, 2.0
CANDIDATES = [("af_heart", 0.9), ("af_heart", 1.0), ("af_bella", 0.9), ("af_heart*0.6+af_bella*0.4", 0.9), ("am_michael", 0.9)]
SR = 48000


class _LazyWhisper:
    """Loads Whisper only if a transcript is not cached."""

    def __init__(self, load):
        self._load, self._m = load, None

    def transcribe(self, *a, **k):
        self._m = self._m or self._load()
        return self._m.transcribe(*a, **k)


def _check(S, ed, model, name, wav, scene):
    """Convert like `intake` does (so `align` reuses the transcript), transcribe, compare."""
    tmp = os.path.join(S._TMP, "voice-check.wav")
    ok, err = S.convert_wav(wav, tmp)
    if not ok:
        raise SystemExit(f"cannot convert {wav}: {err}")
    asr, _ = S.transcribe(model, tmp, os.path.join(ed, "build", "align-cache"), name)
    heard = " ".join(w["word"] for w in asr)
    expected = str(scene["asr"]) if scene.get("asr") else scene["text"]
    diffs = V.speech_diff(expected, heard)
    return {"ok": not diffs, "expected": expected, "heard": heard, "diffs": diffs}


def _scenes(S, ed, want):
    ep, scenes, errors, _ = S.load_episode(ed)
    if errors:
        raise SystemExit("episode/script errors:\n  " + "\n  ".join(errors))
    unknown = set(want or []) - {s["id"] for s in scenes}
    if unknown:
        raise SystemExit(f"unknown scene(s): {', '.join(sorted(unknown))}")
    silent = [s["id"] for s in scenes if want and s["id"] in want and s["audio_none"]]
    if silent:
        raise SystemExit(f"scene(s) with 'audio: none' have nothing to say: {', '.join(silent)}")
    return ep, [s for s in scenes if not s["audio_none"] and (not want or s["id"] in want)]


def _diff_table(rows):
    lines = ["| Scene | Expected | Heard |", "|---|---|---|"]
    for sid, chk in rows:
        lines += [f"| {sid} | {e or '(nothing)'} | {h or '(nothing)'} |" for e, h in chk["diffs"]]
    return "\n".join(lines)


def generate(S, a, ed, model, want):
    ep, scenes = _scenes(S, ed, want)
    raw = ep.get("voice") or {}
    if not a.preview:
        V.require_kokoro(raw)
    cfg = V.voice_config(raw)
    lex = V.load_lexicon(V.SERIES_LEXICON, os.path.join(ed, "lexicon.yaml"))
    vdir = os.path.join(ed, "build", "voice")
    out_dir = os.path.join(vdir, "preview") if a.preview else os.path.join(ed, "audio")
    rpath = os.path.join(vdir, "preview.json" if a.preview else "report.json")
    report = json.load(open(rpath, encoding="utf-8")) if os.path.isfile(rpath) else {"scenes": {}}
    synth, mid = V.Synth(), V.model_id()
    # Refuse before generating anything: a file we did not make is someone's own recording.
    if not a.preview and not a.force:
        foreign = []
        for sc in scenes:
            made = report["scenes"].get(sc["id"], {}).get("sha1")
            for ext in S.AUDIO_EXT:
                p = os.path.join(out_dir, sc["id"] + ext)
                if os.path.isfile(p) and S.sha1(p) != made:
                    foreign.append(os.path.basename(p))
        if foreign:
            raise SystemExit(f"audio/ has files `voice` did not generate: {', '.join(foreign)}.\n"
                             "Move them to audio/source/ (or pass --force to replace them).")
    bad = []
    for sc in scenes:
        sid = sc["id"]
        spoken = V.spoken_text(sc, lex, bool((raw or {}).get("drop_closing_quotes")))
        key = V.cache_key(spoken, cfg, mid)
        wav = os.path.join(out_dir, sid + ".wav")
        old = report["scenes"].get(sid, {})
        cached = not a.force and old.get("key") == key and os.path.isfile(wav) and S.sha1(wav) == old.get("sha1")
        if not cached:
            synth.write(spoken, cfg, wav)
            if not a.preview:       # another extension would be a stale second recording of the same scene
                for ext in S.AUDIO_EXT:
                    p = os.path.join(out_dir, sid + ext)
                    if ext != ".wav" and os.path.isfile(p):
                        os.remove(p)
        chk = _check(S, ed, model, a.model, wav, sc)
        dur = S.wav_seconds(wav)
        report["scenes"][sid] = {"key": key, "sha1": S.sha1(wav), "duration": round(dur, 3), "spoken": spoken, "check": chk}
        report["voice"] = cfg
        S.write_json(rpath, report)
        print(f"{sid}: {'cached' if cached else 'generated'} {dur:.1f}s, speech check {'OK' if chk['ok'] else 'DIFF'}", flush=True)
        if not chk["ok"]:
            bad.append((sid, chk))
    print(f"wrote {out_dir}, {os.path.relpath(rpath, ed)}")
    if bad:
        print(f"\nSPEECH CHECK FAILED for {len(bad)} scene(s). Listen first: fix a wrong word with the lexicon or `say:`; "
              "add `asr:` only if the audio is correct.\n")
        print(_diff_table(bad))
        raise SystemExit(1)


def _pcm(path):
    import numpy as np
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype="<f4").copy()


def _match_loudness(S, x, tmp):
    """Gain to AUDITION_LUFS (a limiter only catches peaks that the gain would push over -1 dBFS)."""
    import soundfile as sf
    sf.write(tmp, x, SR, subtype="FLOAT")
    lufs, peak = S.loudness(tmp)
    gain = AUDITION_LUFS - lufs
    if peak + gain <= -1.0:
        return x * 10 ** (gain / 20)
    out = tmp + ".lim.wav"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", tmp, "-af",
                    f"volume={gain:.2f}dB,alimiter=limit=0.89:level=false", "-ar", str(SR), "-c:a", "pcm_f32le", out], check=True)
    return _pcm(out)


def _mmss(t):
    return f"{int(t // 60)}:{t % 60:04.1f}"


def audition(S, a, ed, model, want):
    import numpy as np
    import soundfile as sf
    if not want:
        raise SystemExit("--audition needs --scenes, e.g. --scenes S04,S08")
    _, scenes = _scenes(S, ed, want)
    lex = V.load_lexicon(V.SERIES_LEXICON, os.path.join(ed, "lexicon.yaml"))
    work = os.path.join(ed, "build", "voice", "audition")
    out = os.path.join(ed, "renders", "audition")
    os.makedirs(work, exist_ok=True)
    os.makedirs(out, exist_ok=True)
    ref_dir = os.path.join(ed, "audio", "source", "higgsfield")
    ref_dir = ref_dir if os.path.isdir(ref_dir) else os.path.join(ed, "audio")
    ref = {}
    for sc in scenes:
        for ext in S.AUDIO_EXT:
            p = os.path.join(ref_dir, sc["id"] + ext)
            if os.path.isfile(p):
                ref[sc["id"]] = p
                break
    synth = V.Synth()
    items = [(f"Kokoro `{v}`, speed {sp}", V.voice_config({"voice": v, "speed": sp})) for v, sp in CANDIDATES]
    if len(ref) == len(scenes):
        items.append(("Reference: current Higgsfield", None))
    else:
        print("warning: no current audio for every scene, reference left out")
    silence = lambda s: np.zeros(int(s * SR), "f4")
    pieces, rows, t = [], [], 0.0
    for n, (label, cfg) in enumerate(items, 1):
        clips, checks = [], []
        for sc in scenes:
            if cfg:
                wav = os.path.join(work, f"{n}-{sc['id']}.wav")
                synth.write(V.spoken_text(sc, lex), cfg, wav)
                checks.append((sc["id"], _check(S, ed, model, a.model, wav, sc)))
            else:
                wav = ref[sc["id"]]
            clips.append(_pcm(wav))
        parts, offsets, at = [], [], 0.0
        for sc, clip in zip(scenes, clips):
            if parts:
                parts.append(silence(GAP_SCENE))
                at += GAP_SCENE
            offsets.append((sc["id"], at))
            parts.append(clip)
            at += len(clip) / SR
        x = _match_loudness(S, np.concatenate(parts), os.path.join(work, f"{n}.wav"))
        if pieces:
            pieces.append(silence(GAP_CANDIDATE))
            t += GAP_CANDIDATE
        pieces.append(x)
        bad = [(sid, c) for sid, c in checks if not c["ok"]]
        rows.append({"n": n, "label": label, "start": _mmss(t), "end": _mmss(t + len(x) / SR),
                     "marks": ", ".join(f"{sid} {_mmss(t + o)}" for sid, o in offsets),
                     "check": "-" if not cfg else "DIFF" if bad else "OK", "bad": bad})
        t += len(x) / SR
        print(f"{n}. {label}: {rows[-1]['start']} - {rows[-1]['end']}, check {rows[-1]['check']}", flush=True)
    wav = os.path.join(out, "voice-audition.wav")
    sf.write(wav, np.concatenate(pieces), SR, subtype="PCM_16")
    mp3 = os.path.join(out, "voice-audition.mp3")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", wav, "-c:a", "libmp3lame", "-b:a", "160k", mp3], check=True)
    md = [f"# Voice audition: {', '.join(s['id'] for s in scenes)}", "",
          f"Every candidate is matched to {AUDITION_LUFS:.0f} LUFS. {GAP_SCENE:.0f} s between scenes, "
          f"{GAP_CANDIDATE:.0f} s between candidates.", "",
          "| # | Candidate | Starts | Ends | Scenes at | Speech check |", "|---|---|---|---|---|---|"]
    md += [f"| {r['n']} | {r['label']} | {r['start']} | {r['end']} | {r['marks']} | {r['check']} |" for r in rows]
    for r in rows:
        if r["bad"]:
            md += ["", f"## {r['n']}. {r['label']}: heard differently", "", _diff_table(r["bad"])]
    S.write_text(os.path.join(out, "audition.md"), "\n".join(md) + "\n")
    shutil.rmtree(work, ignore_errors=True)
    print(f"wrote {wav}\n      {mp3}\n      {os.path.join(out, 'audition.md')}")


def run(S, a):
    ed = S.episode_dir(a.episode)
    S.need_tool("ffmpeg")
    want = [x.strip() for x in a.scenes.split(",")] if a.scenes else None
    model = _LazyWhisper(lambda: S.load_whisper(a.model, a.threads, a.model_dir))
    try:
        (audition if a.audition else generate)(S, a, ed, model, want)
    except V.VoiceError as e:
        raise SystemExit(str(e))
