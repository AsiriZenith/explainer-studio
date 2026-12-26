#!/usr/bin/env python
"""studio.py - episode scaffold, intake and forced alignment (TASK-007). Python 3.12.

  python tools/studio.py new <epNN-slug | claude-course-MM-LL-slug | short-NN-slug>          (claude-course-... = a lesson of the AI course: module, lesson, topic; short-... = a vertical short, 1080 x 1920)
  python tools/studio.py course <course id> [--module 2]                                     (TASK-A01: finished lessons -> one video, .srt, chapters)
  python tools/studio.py voice  <episode> [--scenes S04,S08] [--force] [--preview | --audition]   (TASK-013: Kokoro narration + speech check)
  python tools/studio.py intake <episode> [--allow-missing-audio]
  python tools/studio.py align  <episode> [--allow-missing-audio] [--model small.en] [--scenes S04,S08]
  python tools/studio.py build  <episode> [--draft] [--scenes S02,S04,S08] [--bgm NAME]   (TASK-008: specs + alignment -> build/scenes.json)
  python tools/studio.py render <episode> [--scenes S03,S07] [--draft | --quick] [--force] [--explain-cache] [--dry-run] [--audio-engine ffmpeg|remotion] [--concurrency N]   (TASK-009/029)
  python tools/studio.py export <episode>                                                    (TASK-009: renders/final/ YouTube deliverables)
  python tools/studio.py make   <episode> [--until voice|align|build|draft|final] [--scenes S03,S07] [--skip voice,align] [--no-review]   (TASK-029: the whole chain, cached)
  python tools/studio.py stills <episode> [--scenes S03,S09:120] [--no-build]                (TASK-A03: stills of every beat + contact sheets, no render)
  python tools/studio.py queue  <lesson> <lesson> ... [--until draft|final]                  (TASK-A03: make, one lesson after the other, log in ai/claude-course/_full-course/)
  python tools/studio.py review <episode> [--gate preview|draft|final]                       (TASK-029: renders/review/index.html)
  python tools/studio.py guide <episode>                                                     (TASK-025: companion/*-guide.md -> <slug>-guide.pdf + .html)
  python tools/studio.py publish-guide <episode> [--keep-pdf]                                             (TASK-025: copy the guide into the guides site folder, regenerate index)

<episode> is an episode id; its folder is found by the id (tools/lib/episodes_dir.py): epNN-... in system-design/, claude-course-MM-LL-... in
ai/claude-course/ of the episodes folder (env EXPLAINER_EPISODES_DIR, default ../explainer-episodes). A path to an episode folder works too. Contract: docs/HANDOVER.md. Deterministic and re-runnable; the only network use is the
one-time Whisper model download (align, voice).
"""
import argparse, atexit, difflib, hashlib, json, os, re, shutil, subprocess, sys, tempfile, wave

sys.stdout.reconfigure(encoding="utf-8")

# Engine rule (REPORT-007-feedback): TEMP/TMP live on the repo's drive, never C: (cleaned when the tool exits).
_REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
# TASK-A03: every run has its OWN folder in .cache/tmp and shares it with the programs it starts (env STUDIO_TMP). Before, one finishing run emptied the
# folder under every other run (random test failures; a render next to a queue would have been hit too).
_TMP_OWNER = "STUDIO_TMP" not in os.environ
_TMP = os.environ.setdefault("STUDIO_TMP", os.path.join(_REPO, ".cache", "tmp", f"py-{os.getpid()}"))
os.makedirs(_TMP, exist_ok=True)
os.environ["TEMP"] = os.environ["TMP"] = os.environ["TMPDIR"] = _TMP
tempfile.tempdir = _TMP


def _clean_tmp():
    if _TMP_OWNER:
        shutil.rmtree(_TMP, ignore_errors=True)


atexit.register(_clean_tmp)
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "lib"))
from episodes_dir import EPISODE_ID, ID_HELP, LESSON_ID, SHORT_ID, episode_copies, episode_dir, episode_home  # noqa: E402
from textnorm import norm_tokens  # noqa: E402

import yaml  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
TEMPLATES = os.path.join(HERE, "templates")
AUDIO_EXT = (".wav", ".mp3", ".m4a", ".flac", ".ogg", ".aac")
SIL_DB = -40.0          # below this = silence
MAX_EDGE_SIL = 1.0      # s, leading / trailing silence limit
MAX_INNER_SIL = 3.0     # s, warn on a pause longer than this inside a scene
WPM_LO, WPM_HI = 120, 180
ID_RE = re.compile(r"^S(\d{2})$")


# ---------------------------------------------------------------- helpers
def sha1(path):
    h = hashlib.sha1()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def write_json(path, obj):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        json.dump(obj, f, indent=1, ensure_ascii=False)
        f.write("\n")


def write_text(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)


def need_tool(name):
    if not shutil.which(name):
        raise SystemExit(f"{name} not found on PATH (needed for audio handling).")


# ---------------------------------------------------------------- new
def cmd_new(a):
    ep, lesson, short = EPISODE_ID.match(a.episode), LESSON_ID.match(a.episode), SHORT_ID.match(a.episode)
    if not (ep or lesson or short):
        raise SystemExit(f"Bad id {a.episode}: {ID_HELP}")
    d = episode_home(a.episode)
    there = [d] if os.path.exists(d) else episode_copies(a.episode)
    if there:
        raise SystemExit(f"Already exists: {there[0]}")
    slug = (ep or lesson or short).groups()[-1]
    # episodes: "Database Sharding" (as before); lessons and shorts: "One request"
    fill = {"id": a.episode, "title": slug.replace("-", " ").title() if ep else slug.replace("-", " ").capitalize()}
    if lesson:
        fill.update(module=lesson.group(1), module_no=str(int(lesson.group(1))), lesson_no=str(int(lesson.group(2))))
    base = TEMPLATES if ep else os.path.join(TEMPLATES, "lesson" if lesson else "short")
    rels = ["episode.yaml", "BRIEF.md", "script/S01-hook.md"] if ep else ["episode.yaml", "script/S01-hook.md", "storyboard/S01-hook.md"] if short else ["episode.yaml", "BRIEF.md", "lexicon.yaml", "script/S01-hook.md", "script/S02-title.md", "storyboard/S02-title.md"]
    for rel in rels:
        txt = open(os.path.join(base, rel), encoding="utf-8").read()
        for k, v in fill.items():
            txt = txt.replace("{{" + k + "}}", v)
        write_text(os.path.join(d, rel), txt)
    os.makedirs(os.path.join(d, "audio", "source"), exist_ok=True)
    print(f"Created {d}")
    print("  " + "  ".join(rels) + "  audio/")
    print(f"Next: fill {'episode.yaml' if short else 'BRIEF.md + episode.yaml'}, write script/SNN-slug.md, then `studio.py voice` (or drop audio/SNN.wav) and `studio.py intake`.")


# ---------------------------------------------------------------- script parsing
def parse_scene(path):
    raw = open(path, encoding="utf-8").read().replace("\r\n", "\n")
    m = re.match(r"^---\n(.*?)\n---\n?(.*)$", raw, re.S)
    if not m:
        return None, "missing front matter (--- ... ---)"
    try:
        fm = yaml.safe_load(m.group(1)) or {}
    except yaml.YAMLError as e:
        return None, f"front matter is not valid YAML: {e}"
    narr, hints = [], []
    for line in m.group(2).split("\n"):
        if line.startswith(">"):
            hints.append(line[1:].strip())
        else:
            narr.append(line)
    text = " ".join(" ".join(narr).split())
    return {"fm": fm, "text": text, "hints": hints}, None


def load_episode(ed):
    errors, warns = [], []
    ep_path = os.path.join(ed, "episode.yaml")
    if not os.path.isfile(ep_path):
        raise SystemExit(f"No episode.yaml in {ed}")
    ep = yaml.safe_load(open(ep_path, encoding="utf-8")) or {}
    base = os.path.basename(ed)
    if ep.get("id") != base:
        errors.append(f"episode.yaml: id '{ep.get('id')}' does not match folder name '{base}'")
    for k in ("title", "chapters"):
        if not ep.get(k) and not (k == "chapters" and SHORT_ID.match(base)):     # a short has no chapters
            errors.append(f"episode.yaml: '{k}' is missing")
    chapters = {}
    for c in ep.get("chapters") or []:
        try:
            no = c["no"] if "no" in c else c[False]   # YAML 1.1 reads an unquoted key `no` as boolean False
            chapters[int(no)] = c.get("title", "")
        except (KeyError, TypeError, ValueError):
            errors.append(f"episode.yaml: bad chapter entry {c!r} (need {{no, title}})")
    sdir = os.path.join(ed, "script")
    files = sorted(f for f in os.listdir(sdir) if f.lower().endswith(".md")) if os.path.isdir(sdir) else []
    if not files:
        errors.append("script/ has no scene files (script/SNN-slug.md)")
    scenes, seen, last = [], set(), 0
    for f in files:
        sc, err = parse_scene(os.path.join(sdir, f))
        if err:
            errors.append(f"script/{f}: {err}")
            continue
        fm = sc["fm"]
        sid = str(fm.get("id", ""))
        mm = ID_RE.match(sid)
        if not mm:
            errors.append(f"script/{f}: id '{sid}' must look like S01..S99")
            continue
        if not f.startswith(sid + "-") and f != sid + ".md":
            errors.append(f"script/{f}: file name must start with its id '{sid}-'")
        if sid in seen:
            errors.append(f"script/{f}: duplicate id {sid}")
        seen.add(sid)
        n = int(mm.group(1))
        if n < last:
            errors.append(f"script/{f}: {sid} is out of play order")
        elif last and n != last + 1:
            warns.append(f"script/{f}: id gap {last:02d} -> {n:02d}")
        last = max(last, n)
        if not fm.get("title"):
            errors.append(f"script/{f}: front matter 'title' missing")
        ch = fm.get("chapter")
        if ch is not None:
            try:
                chi = int(ch)
            except (TypeError, ValueError):
                errors.append(f"script/{f}: chapter '{ch}' is not a number")
                chi = None
            if chi is not None and chi not in chapters:
                errors.append(f"script/{f}: chapter {chi} is not in episode.yaml chapters")
        audio_none = str(fm.get("audio", "")).lower() == "none"
        words = len(sc["text"].split())
        if audio_none and words:
            warns.append(f"script/{f}: 'audio: none' but the scene has narration text ({words} words)")
        if not audio_none and not words:
            errors.append(f"script/{f}: no narration text (use 'audio: none' for silent scenes)")
        scenes.append({"id": sid, "file": f, "title": fm.get("title"), "chapter": fm.get("chapter"),
                       "audio_none": audio_none, "text": sc["text"], "words": words, "hints": sc["hints"],
                       "say": fm.get("say"), "asr": fm.get("asr")})
    return ep, scenes, errors, warns


def find_audio(ed, sid):
    for ext in AUDIO_EXT:
        p = os.path.join(ed, "audio", sid + ext)
        if os.path.isfile(p):
            return p
    return None


# ---------------------------------------------------------------- audio analysis
def convert_wav(src, dst):
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    r = subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", src, "-map_metadata", "-1",
                        "-fflags", "+bitexact", "-ac", "1", "-ar", "48000", "-c:a", "pcm_s16le", dst],
                       capture_output=True, text=True)
    return r.returncode == 0, r.stderr.strip()


def analyse_wav(path):
    """duration, leading/trailing/longest inner silence (s) from 10 ms RMS frames, via numpy."""
    import numpy as np
    with wave.open(path, "rb") as w:
        sr, n = w.getframerate(), w.getnframes()
        x = np.frombuffer(w.readframes(n), dtype="<i2").astype("float64") / 32768.0
    dur = n / sr
    hop = sr // 100
    k = len(x) // hop
    if k == 0:
        return {"duration": dur, "lead": dur, "trail": 0.0, "longest_inner": 0.0}
    rms = np.sqrt((x[: k * hop].reshape(k, hop) ** 2).mean(axis=1) + 1e-12)
    db = 20 * np.log10(rms)
    loud = np.where(db > SIL_DB)[0]
    if len(loud) == 0:
        return {"duration": dur, "lead": dur, "trail": 0.0, "longest_inner": 0.0}
    lead = loud[0] * 0.01
    trail = dur - (loud[-1] + 1) * 0.01
    gaps = np.diff(loud) - 1
    inner = float(gaps.max()) * 0.01 if len(gaps) else 0.0
    return {"duration": dur, "lead": float(lead), "trail": float(max(trail, 0.0)), "longest_inner": inner}


def loudness(path):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"],
                       capture_output=True, text=True)
    summ = r.stderr.split("Summary:")[-1]
    i = re.findall(r"I:\s+(-?[\d.]+) LUFS", summ)
    p = re.findall(r"Peak:\s+(-?[\d.]+) dBFS", summ)
    return (float(i[-1]) if i else None), (float(p[-1]) if p else None)


def wav_seconds(path):
    with wave.open(path, "rb") as w:
        return w.getnframes() / w.getframerate()


def cmd_voice(a):
    import voice_cmd
    voice_cmd.run(sys.modules[__name__], a)


# ---------------------------------------------------------------- intake
def run_intake(ed, allow_missing, quiet=False):
    need_tool("ffmpeg")
    ep, scenes, errors, warns = load_episode(ed)
    out = []
    for sc in scenes:
        sid = sc["id"]
        row = {k: sc[k] for k in ("id", "file", "title", "chapter", "words")}
        row["audio"] = None
        issues = []
        src = find_audio(ed, sid)
        dst = os.path.join(ed, "build", "audio", sid + ".wav")
        if sc["audio_none"]:
            row["audio"] = "none"
            if src:
                warns.append(f"{sid}: has 'audio: none' but audio/{os.path.basename(src)} exists (ignored)")
        elif not src:
            (warns if allow_missing else errors).append(f"{sid}: audio missing (audio/{sid}.wav|.mp3)")
            row["audio"] = "missing"
        else:
            src_hash = sha1(src)
            meta_path = dst + ".json"
            fresh = False
            if os.path.isfile(dst) and os.path.isfile(meta_path):
                fresh = json.load(open(meta_path)).get("source_sha1") == src_hash
            if not fresh:
                ok, err = convert_wav(src, dst)
                if not ok:
                    errors.append(f"{sid}: cannot read audio {os.path.basename(src)}: {err[:200]}")
                    row["audio"] = "unreadable"
                    out.append(row)
                    continue
                write_json(meta_path, {"source_sha1": src_hash})
            an = analyse_wav(dst)
            lufs, peak = loudness(dst)
            speech = max(an["duration"] - an["lead"] - an["trail"], 0.01)
            wpm = sc["words"] / speech * 60 if sc["words"] else 0
            row["audio"] = {"source": os.path.relpath(src, ed).replace("\\", "/"), "wav": f"build/audio/{sid}.wav",
                            "duration": round(an["duration"], 3), "lead_silence": round(an["lead"], 3),
                            "trail_silence": round(an["trail"], 3), "longest_inner_pause": round(an["longest_inner"], 3),
                            "lufs": lufs, "peak_db": peak, "wpm": round(wpm, 1)}
            if an["lead"] > MAX_EDGE_SIL:
                issues.append(f"leading silence {an['lead']:.1f}s > {MAX_EDGE_SIL:.0f}s")
            if an["trail"] > MAX_EDGE_SIL:
                issues.append(f"trailing silence {an['trail']:.1f}s > {MAX_EDGE_SIL:.0f}s")
            if an["longest_inner"] > MAX_INNER_SIL:
                issues.append(f"pause of {an['longest_inner']:.1f}s inside the scene")
            if sc["words"] and not (WPM_LO <= wpm <= WPM_HI):
                issues.append(f"pace {wpm:.0f} wpm outside {WPM_LO}-{WPM_HI}")
        for i in issues:
            warns.append(f"{sid}: {i}")
        row["warnings"] = issues
        out.append(row)
    result = {"episode": ep.get("id"), "scenes": out, "errors": errors, "warnings": warns,
              "totals": {"scenes": len(out), "words": sum(r["words"] for r in out),
                         "audio_seconds": round(sum(r["audio"]["duration"] for r in out if isinstance(r["audio"], dict)), 2)}}
    write_json(os.path.join(ed, "build", "intake.json"), result)
    write_text(os.path.join(ed, "build", "intake.md"), intake_md(result))
    if not quiet:
        print(intake_md(result))
    return result


def intake_md(r):
    L = [f"# Intake - {r['episode']}", "",
         "| Scene | Title | Ch | Words | Audio | Dur s | Lead s | Trail s | LUFS | Peak dB | wpm |",
         "|---|---|---|---|---|---|---|---|---|---|---|"]
    for s in r["scenes"]:
        a = s["audio"]
        if isinstance(a, dict):
            cells = [a["source"].split("/")[-1], f"{a['duration']:.2f}", f"{a['lead_silence']:.2f}", f"{a['trail_silence']:.2f}",
                     "-" if a["lufs"] is None else f"{a['lufs']:.1f}", "-" if a["peak_db"] is None else f"{a['peak_db']:.1f}",
                     f"{a['wpm']:.0f}"]
        else:
            cells = [f"**{a}**" if a == "missing" else (a or "-"), "", "", "", "", "", ""]
        L.append(f"| {s['id']} | {s['title']} | {s['chapter'] if s['chapter'] is not None else ''} | {s['words']} | " + " | ".join(cells) + " |")
    t = r["totals"]
    L += ["", f"Totals: {t['scenes']} scenes, {t['words']} words, {t['audio_seconds']} s of audio.", ""]
    if r["errors"]:
        L += ["## Errors", ""] + [f"- {e}" for e in r["errors"]] + [""]
    if r["warnings"]:
        L += ["## Warnings", ""] + [f"- {w}" for w in r["warnings"]] + [""]
    if not r["errors"]:
        L.append("Result: OK" + (" (with warnings)" if r["warnings"] else ""))
    else:
        L.append(f"Result: FAILED ({len(r['errors'])} error(s))")
    return "\n".join(L) + "\n"


def cmd_intake(a):
    ed = episode_dir(a.episode)
    r = run_intake(ed, a.allow_missing_audio)
    sys.exit(1 if r["errors"] else 0)


# ---------------------------------------------------------------- forced alignment
def tokenize_script(text):
    words = text.split()
    toks = []   # (token, word index)
    for i, w in enumerate(words):
        for t in norm_tokens(w):
            toks.append((t, i))
    return words, toks


def align_words(script_text, asr):
    """asr: [{'word','start','end','prob'}]. Returns per-script-word results + mismatches (see alignment.md)."""
    words, stoks = tokenize_script(script_text)
    atoks = []
    for j, aw in enumerate(asr):
        for t in norm_tokens(aw["word"]):
            atoks.append((t, j))
    sm = difflib.SequenceMatcher(None, [t for t, _ in stoks], [t for t, _ in atoks], autojunk=False)
    tok_asr = {}      # script token idx -> (asr token idx, exact?)
    extra, deleted = [], []
    for op, s0, s1, a0, a1 in sm.get_opcodes():
        if op == "equal":
            for k in range(s1 - s0):
                tok_asr[s0 + k] = (a0 + k, True)
        elif op == "replace":
            if s1 - s0 == a1 - a0:
                for k in range(s1 - s0):
                    tok_asr[s0 + k] = (a0 + k, False)
            else:   # unequal block: map script tokens evenly across the ASR span, all marked changed
                for k in range(s1 - s0):
                    tok_asr[s0 + k] = (a0 + min(a1 - a0 - 1, int(k * (a1 - a0) / (s1 - s0))), False)
        elif op == "insert":
            extra += [(a0 + k) for k in range(a1 - a0)]
    res = [{"i": i, "w": w, "start": None, "end": None, "status": "missing", "conf": 0.0} for i, w in enumerate(words)]
    per_word = {}
    for k, (t, wi) in enumerate(stoks):
        per_word.setdefault(wi, []).append(k)
    for wi, ks in per_word.items():
        hits = [tok_asr[k] for k in ks if k in tok_asr]
        if not hits:
            continue
        aidx = sorted({atoks[h][1] for h, _ in hits})
        a_words = [asr[j] for j in aidx]
        exact = all(e for _, e in hits) and len(hits) == len(ks)
        r = res[wi]
        r["start"] = min(x["start"] for x in a_words)
        r["end"] = max(x["end"] for x in a_words)
        prob = sum(x["prob"] for x in a_words) / len(a_words)
        r["status"] = "match" if exact else "changed"
        r["conf"] = round(prob if exact else prob * 0.5, 3)
        if not exact:
            r["heard"] = " ".join(x["word"].strip() for x in a_words)
    # words that no ASR word covers: interpolate between neighbours, weighted by letter count
    n = len(res)
    first_start = asr[0]["start"] if asr else 0.0
    last_end = asr[-1]["end"] if asr else 0.0
    i = 0
    while i < n:
        if res[i]["start"] is not None:
            i += 1
            continue
        j = i
        while j < n and res[j]["start"] is None:
            j += 1
        left = res[i - 1]["end"] if i > 0 else first_start
        right = res[j]["start"] if j < n else last_end
        if right < left:
            right = left
        wts = [len(re.sub(r"\W", "", res[k]["w"])) + 1 for k in range(i, j)]
        tot = sum(wts)
        t = left
        for k, wgt in zip(range(i, j), wts):
            res[k]["start"] = t
            t += (right - left) * wgt / tot
            res[k]["end"] = t
            res[k]["status"] = "missing"
            res[k]["interpolated"] = True
        i = j
    prev = 0.0
    for r in res:       # monotonic
        r["start"] = round(max(r["start"], prev), 3)
        r["end"] = round(max(r["end"], r["start"]), 3)
        prev = r["start"]
    mism = []
    for r in res:
        if r["status"] == "changed":
            mism.append({"kind": "changed", "i": r["i"], "script": r["w"], "heard": r.get("heard", ""), "t": r["start"]})
        elif r["status"] == "missing":
            mism.append({"kind": "missing", "i": r["i"], "script": r["w"], "t": r["start"]})
    # extra ASR words: only those not absorbed into a 'changed' span
    absorbed = {atoks[h][1] for h, _ in tok_asr.values()}
    for k in extra:
        j = atoks[k][1]
        if j not in absorbed:
            mism.append({"kind": "extra", "heard": asr[j]["word"].strip(), "t": round(asr[j]["start"], 3)})
    mism.sort(key=lambda m: m["t"])
    st = {"words": n, "match": sum(r["status"] == "match" for r in res), "changed": sum(r["status"] == "changed" for r in res),
          "missing": sum(r["status"] == "missing" for r in res), "extra": sum(m["kind"] == "extra" for m in mism)}
    st["confidence"] = round(sum(r["conf"] for r in res) / n, 3) if n else 0.0
    return res, mism, st


SNAP_WINDOW = 0.6       # s: a word start/end within this of a speech edge is snapped to it
EDGE_MIN_SIL = 0.2      # s: silence this long makes a phrase edge


def speech_edges(path):
    """(onsets, offsets) in seconds: where speech starts / ends around every silence >= EDGE_MIN_SIL (10 ms RMS frames)."""
    import numpy as np
    with wave.open(path, "rb") as w:
        sr, n = w.getframerate(), w.getnframes()
        x = np.frombuffer(w.readframes(n), dtype="<i2").astype("float64") / 32768.0
    hop = sr // 100
    k = len(x) // hop
    if k == 0:
        return [], []
    db = 20 * np.log10(np.sqrt((x[: k * hop].reshape(k, hop) ** 2).mean(axis=1) + 1e-12))
    loud = np.where(db > SIL_DB)[0]
    if len(loud) == 0:
        return [], []
    on, off = [loud[0] * 0.01], []
    for a, b in zip(loud[:-1], loud[1:]):
        if (b - a - 1) * 0.01 >= EDGE_MIN_SIL:
            off.append((a + 1) * 0.01)
            on.append(b * 0.01)
    off.append((loud[-1] + 1) * 0.01)
    return on, off


def snap_to_energy(words, wav):
    """Whisper word times are good mid-phrase but loose at phrase edges (first word of a clip starts early, words after a pause
    can be 0.1-0.4 s late). Snap the nearest word start to every speech onset and the nearest word end to every offset.
    Raw ASR times are kept as raw_start / raw_end."""
    on, off = speech_edges(wav)
    for w in words:
        w["raw_start"], w["raw_end"] = w["start"], w["end"]
    for o in on:        # first word that is not entirely inside the preceding silence
        c = next((w for w in words if w["end"] > o - 0.05), None)
        if c and c["start"] >= o - SNAP_WINDOW:
            c["start"], c["snapped_start"] = round(o, 3), True
            c["end"] = max(c["end"], round(c["start"] + 0.04, 3))
    for f in off:       # last word that starts before the silence
        c = next((w for w in reversed(words) if w["start"] < f + 0.05), None)
        if c and c["end"] <= f + SNAP_WINDOW and f > c["start"]:
            c["end"], c["snapped_end"] = round(f, 3), True
    prev = 0.0
    for w in words:     # keep order after snapping
        w["start"] = round(max(w["start"], prev), 3)
        w["end"] = round(max(w["end"], w["start"] + 0.02), 3)
        prev = w["start"]
    return words


def transcribe(model, wav, cache_dir, model_name):
    key = f"{sha1(wav)[:16]}-{model_name}"
    cp = os.path.join(cache_dir, key + ".json")
    if os.path.isfile(cp):
        return json.load(open(cp, encoding="utf-8")), True
    import numpy as np
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", wav, "-f", "f32le", "-ac", "1", "-ar", "16000", "-"],
                         capture_output=True, check=True).stdout     # decode ourselves: no dependence on PyAV's version
    pcm = np.frombuffer(raw, dtype="<f4")
    for attempt in range(4):      # CTranslate2/MKL can fail an allocation when the machine is short of commit memory: retry
        try:
            segs, info = model.transcribe(pcm, language="en", beam_size=5, temperature=0.0, word_timestamps=True,
                                          condition_on_previous_text=False, vad_filter=False)
            asr = []
            for s in segs:
                for w in s.words or []:
                    asr.append({"word": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3), "prob": round(w.probability, 3)})
            break
        except RuntimeError as e:
            if "alloc" not in str(e) or attempt == 3:
                raise
    write_json(cp, asr)
    return asr, False


def load_whisper(name, threads, model_dir):
    os.environ.setdefault("HF_HUB_DISABLE_XET", "1")   # the xet transfer path stalled on the first download (see REPORT-007)
    try:
        from faster_whisper import WhisperModel
    except ImportError:
        raise SystemExit("faster-whisper is not installed:  pip install -r requirements.txt")
    try:
        for attempt in range(4):
            try:
                return WhisperModel(name, device="cpu", compute_type="int8", cpu_threads=threads, download_root=model_dir)
            except RuntimeError as e:
                if "alloc" not in str(e) or attempt == 3:
                    raise
    except Exception as e:      # download blocked / offline / out of memory
        raise SystemExit(f"Could not load Whisper model '{name}' (one-time download needs network): {e}\n"
                         f"Ask the user how to proceed (offline model path via --model <dir>).")


def cmd_align(a):
    ed = episode_dir(a.episode)
    r = run_intake(ed, a.allow_missing_audio, quiet=True)
    if r["errors"]:
        print("Intake failed - fix these first (or use --allow-missing-audio):")
        for e in r["errors"]:
            print("  -", e)
        sys.exit(1)
    import time
    t0 = time.time()
    model = load_whisper(a.model, a.threads, a.model_dir)
    t_load = time.time() - t0
    _, scenes, _, _ = load_episode(ed)
    want = set(a.scenes.split(",")) if a.scenes else None
    cache = os.path.join(ed, "build", "align-cache")
    out_scenes, skipped, audio_s, asr_s = [], [], 0.0, 0.0
    for sc in scenes:
        sid = sc["id"]
        if want and sid not in want:
            continue
        info = next(s for s in r["scenes"] if s["id"] == sid)
        if not isinstance(info["audio"], dict):
            skipped.append((sid, info["audio"]))
            continue
        wav = os.path.join(ed, info["audio"]["wav"])
        t1 = time.time()
        asr, cached = transcribe(model, wav, cache, a.model)
        dt = time.time() - t1
        words, mism, st = align_words(sc["text"], asr)
        words = snap_to_energy(words, wav)
        audio_s += info["audio"]["duration"]
        asr_s += 0 if cached else dt
        out_scenes.append({"id": sid, "title": sc["title"], "audio": info["audio"]["wav"], "duration": info["audio"]["duration"],
                           "stats": st, "mismatches": mism, "words": words,
                           "asr_text": " ".join(w["word"] for w in asr)})
        print(f"{sid}: {st['match']}/{st['words']} words matched, {st['changed']} changed, {st['missing']} missing, "
              f"{st['extra']} extra, confidence {st['confidence']:.2f}" + ("  (cached transcript)" if cached else f"  ({dt:.1f}s)"))
    for sid, why in skipped:
        print(f"{sid}: skipped - audio {why}")
    doc = {"episode": r["episode"], "model": a.model, "language": "en", "scenes": out_scenes,
           "skipped": [{"id": s, "reason": w} for s, w in skipped]}
    ap_path = os.path.join(ed, "build", "alignment.json")
    if want and os.path.isfile(ap_path):     # TASK-029: --scenes REPLACES only the named scenes, the rest of the file stays
        doc = merge_alignment(json.load(open(ap_path, encoding="utf-8")), doc, [s["id"] for s in scenes], want)
        print(f"merged into build/alignment.json: {len(doc['scenes'])} scene(s) in the file, {len(out_scenes)} replaced")
    write_json(ap_path, doc)
    write_text(os.path.join(ed, "build", "alignment.md"), alignment_md(doc))
    print(f"model {a.model} loaded in {t_load:.1f}s; transcription {asr_s:.1f}s for {audio_s:.1f}s of audio (uncached)")
    print("wrote build/alignment.json, build/alignment.md")


def merge_alignment(old, new, order, replaced):
    """TASK-029: `align --scenes S15` must not drop the other scenes. `new` holds the freshly aligned scenes (and the skipped list for
    the named ones); every scene of `old` that is not named in `replaced` is kept. Scenes are written in script order."""
    keep = {s["id"]: s for s in old.get("scenes", []) if s["id"] not in replaced}
    keep.update({s["id"]: s for s in new["scenes"]})
    skipped = {s["id"]: s for s in old.get("skipped", []) if s["id"] not in replaced}
    skipped.update({s["id"]: s for s in new.get("skipped", [])})
    for i in list(skipped):
        if i in keep:
            del skipped[i]
    rank = {sid: n for n, sid in enumerate(order)}
    out = dict(new)
    out["scenes"] = sorted(keep.values(), key=lambda s: rank.get(s["id"], 10 ** 6))
    out["skipped"] = sorted(skipped.values(), key=lambda s: rank.get(s["id"], 10 ** 6))
    return out


def alignment_md(doc):
    L = [f"# Alignment - {doc['episode']}", "", f"Model: faster-whisper `{doc['model']}` (CPU, int8, temperature 0).", "",
         "| Scene | Words | Match | Changed | Missing | Extra | Confidence |", "|---|---|---|---|---|---|---|"]
    for s in doc["scenes"]:
        t = s["stats"]
        L.append(f"| {s['id']} | {t['words']} | {t['match']} | {t['changed']} | {t['missing']} | {t['extra']} | {t['confidence']:.2f} |")
    for s in doc["skipped"]:
        L.append(f"| {s['id']} | - | audio {s['reason']} | | | | |")
    for s in doc["scenes"]:
        if not s["mismatches"]:
            continue
        L += ["", f"## {s['id']} mismatches", ""]
        for m in s["mismatches"]:
            if m["kind"] == "changed":
                L.append(f"- {m['t']:.2f}s changed: script **{m['script']}** -> heard **{m['heard']}**")
            elif m["kind"] == "missing":
                L.append(f"- {m['t']:.2f}s missing: script **{m['script']}** not heard (time interpolated)")
            else:
                L.append(f"- {m['t']:.2f}s extra: heard **{m['heard']}** (not in script)")
    L += ["", "Note: `changed`/`missing` can be ASR errors, not bad audio. Listen before regenerating a scene.", ""]
    return "\n".join(L)


# ---------------------------------------------------------------- build (TASK-008)
class _SpecLoader(yaml.SafeLoader):
    """YAML 1.1 reads bare on/off/yes/no as booleans; scene specs use them as words (captions: on). Only true/false are bools."""


_SpecLoader.yaml_implicit_resolvers = {
    k: [(tag, rx) for tag, rx in v if tag != "tag:yaml.org,2002:bool"] for k, v in yaml.SafeLoader.yaml_implicit_resolvers.items()
}
_SpecLoader.add_implicit_resolver("tag:yaml.org,2002:bool", re.compile(r"^(?:true|false)$"), list("tf"))
SCENE_BLOCK = re.compile(r"^```scene[ \t]*\n(.*?)^```[ \t]*$", re.S | re.M)


def load_specs(ed, errors):
    """storyboard/SNN-*.md -> {SNN: parsed ```scene block}. Exactly one block per file."""
    out, sdir = {}, os.path.join(ed, "storyboard")
    if not os.path.isdir(sdir):
        return out
    for f in sorted(os.listdir(sdir)):
        m = re.match(r"^(S\d{2})(?:-.*)?\.md$", f)
        if not m:
            continue
        txt = open(os.path.join(sdir, f), encoding="utf-8").read().replace("\r\n", "\n")
        blocks = SCENE_BLOCK.findall(txt)
        if not blocks:
            continue
        if len(blocks) > 1:
            errors.append(f"storyboard/{f}: {len(blocks)} scene blocks (need exactly one)")
            continue
        try:
            out[m.group(1)] = yaml.load(blocks[0], Loader=_SpecLoader)
        except yaml.YAMLError as e:
            errors.append(f"storyboard/{f}: scene block is not valid YAML: {e}")
    return out


def probe_duration(path):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path], capture_output=True, text=True)
    return round(float(r.stdout.strip()), 3)


def read_approved(ed):
    """storyboard/APPROVED -> set of approved scene ids (or {'all'}); None when the file is missing. `#` starts a comment."""
    path = os.path.join(ed, "storyboard", "APPROVED")
    if not os.path.isfile(path):
        return None
    toks = set()
    for line in open(path, encoding="utf-8").read().splitlines():
        for t in re.split(r"[\s,]+", line.split("#")[0]):
            if t.strip():
                toks.add("all" if t.strip().lower() == "all" else t.strip().upper())
    return {"all"} if "all" in toks else toks


def typecheck(quiet=False):
    """TASK-018: `tsc --noEmit` in packages/kit and packages/studio. Returns the list of error lines."""
    errs = []
    runs = [(pkg, subprocess.Popen("npx tsc --noEmit", cwd=os.path.join(HERE, "..", "packages", pkg), shell=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                                   text=True, encoding="utf-8")) for pkg in ("kit", "studio")]      # both at once (TASK-A03)
    for pkg, p in runs:
        out = p.communicate()[0]
        if p.returncode != 0:
            errs += [f"packages/{pkg}: {l}" for l in out.splitlines() if l.strip()]
    if not quiet:
        print("typecheck: " + (f"{len(errs)} error line(s)" if errs else "0 errors (kit, studio)"))
    return errs


def cmd_typecheck(a):
    sys.exit(1 if typecheck() else 0)


def _count_expect(node):
    """number of story-check entries (`expect:` lists) anywhere inside a scene spec"""
    n = 0
    if isinstance(node, dict):
        for k, v in node.items():
            if k == "expect" and isinstance(v, dict):
                n += sum(len(x) for x in v.values() if isinstance(x, list))
            else:
                n += _count_expect(v)
    elif isinstance(node, list):
        n += sum(_count_expect(x) for x in node)
    return n


def cmd_build(a):
    ed = episode_dir(a.episode)
    if not getattr(a, "skip_typecheck", False):
        te = typecheck()
        if te:
            raise SystemExit("TypeScript errors (fix them, or pass --skip-typecheck for a one-off):\n  " + "\n  ".join(te))
    ep, scenes, errors, warns = load_episode(ed)
    if errors:
        raise SystemExit("episode/script errors (run `intake`):\n  " + "\n  ".join(errors))
    want = [x.strip() for x in a.scenes.split(",")] if a.scenes else None
    if not a.draft:
        approved = read_approved(ed)
        if approved is None:
            raise SystemExit("storyboard/APPROVED is missing: the user approves scenes (lists their ids there, or `all`) before a build.\n"
                             "For a working build of unapproved specs pass --draft.")
        missing = [i for i in (want or [s["id"] for s in scenes]) if "all" not in approved and i not in approved]
        if missing:
            raise SystemExit(f"not approved in storyboard/APPROVED: {', '.join(missing)} (approved: {', '.join(sorted(approved)) or 'none'}).\n"
                             "The user lists approved scene ids there (or `all`). For a working build pass --draft.")
    specs = load_specs(ed, errors)
    if errors:
        raise SystemExit("\n".join(errors))
    ap_path = os.path.join(ed, "build", "alignment.json")
    alignment = json.load(open(ap_path, encoding="utf-8")) if os.path.isfile(ap_path) else None
    chapters = []
    for c in ep.get("chapters") or []:
        chapters.append({"no": c["no"] if "no" in c else c[False], "title": c.get("title", "")})
    ep_in = {"id": ep.get("id"), "title": ep.get("title"), "series": ep.get("series"), **({"channel": ep["channel"]} if ep.get("channel") else {}), **({"lint": ep["lint"]} if ep.get("lint") else {}), **({"look": ep["look"]} if ep.get("look") else {}), "fps": ep.get("fps", 30),
             "size": ep.get("size") or {"width": 1920, "height": 1080}, "chapters": chapters}
    bgm = dict(ep.get("bgm") or {})
    if getattr(a, "bgm", None):                       # one-off ear-check: --bgm calm-ambient-piano
        bgm["track"] = a.bgm if "/" in a.bgm else f"audio/bgm/{a.bgm}{'' if '.' in a.bgm else '.mp3'}"
        bgm.pop("loop_start", None); bgm.pop("loop_end", None); bgm.pop("start", None)   # those belong to the episode's own bed, not to the override
    if bgm:
        track = os.path.join(_REPO, "packages", "kit", "public", bgm.get("track") or "audio/bgm/g-eazy-nba-type.mp3")
        if not os.path.isfile(track):
            raise SystemExit(f"bgm track not found: {track} (episode.yaml `bgm: {{ track: audio/bgm/<file>.mp3 }}`)")
        bgm["durationS"] = probe_duration(track)
        ep_in["bgm"] = bgm
    else:
        ep_in["bgm"] = {"durationS": probe_duration(os.path.join(_REPO, "packages", "kit", "public", "audio", "bgm", "g-eazy-nba-type.mp3"))}
    # TASK-032: brand clips the build cannot see itself (channel intro clip, outro loop); missing file -> the build falls back and warns
    brand_dir = os.path.join(_REPO, "packages", "kit", "public", "brand")
    ep_in["assets"] = {key: ({"durationS": probe_duration(os.path.join(brand_dir, *parts))} if os.path.isfile(os.path.join(brand_dir, *parts)) else None)
                       for key, parts in (("introClip", ("intro", "channel-intro.mp4")), ("outroClip", ("outro", "outro-loop.mp4")))}
    payload = {"episode": ep_in,
               "script": [{"id": s["id"], "title": s["title"], "chapter": int(s["chapter"]) if s["chapter"] is not None else None,
                           "audioNone": s["audio_none"], "words": s["words"]} for s in scenes],
               "specs": specs, "alignment": alignment, "options": {"draft": a.draft, **({"scenes": want} if want else {})}}
    tmp = os.path.join(_TMP, "build-input.json")
    write_json(tmp, payload)
    r = subprocess.run(["node", os.path.join(HERE, "studio", "build.mjs"), tmp, os.path.join(ed, "build")],
                       capture_output=True, text=True, encoding="utf-8", cwd=os.path.join(HERE, ".."))
    try:
        res = json.loads(r.stdout.strip().splitlines()[-1])
    except (ValueError, IndexError):
        raise SystemExit(f"build crashed:\n{r.stdout}\n{r.stderr}")
    for w in res.get("warnings", []):
        print(f"warning: {w}")
    if not res["ok"]:
        print(f"BUILD FAILED ({len(res['errors'])} error(s)):")
        for e in res["errors"]:
            print(f"  - {e}")
        sys.exit(1)
    for p_ in res.get("pending", []):
        print(f"component pending: {p_['scene']} - " + "; ".join(p_["items"]))
    write_json(os.path.join(ed, "build", "build-meta.json"), {"draft": bool(a.draft), "scenes": want, "bgm": (ep_in.get("bgm") or {}).get("track")})
    # TASK-029: kept for `studio review` (lint warnings per scene; story checks = the `expect:` entries a scene's spec carries, they FAIL the build when wrong)
    write_json(os.path.join(ed, "build", "build-warnings.json"), {"warnings": res.get("warnings", []), "pending": res.get("pending", []),
                                                                   "expect": {sid: _count_expect(sp) for sid, sp in specs.items()}})
    print(f"built {'slice ' + ','.join(want) if want else 'episode'}: {res['totalFrames']} frames{' (draft)' if a.draft else ''}")
    print("wrote build/scenes.json, build/timeline.md")


def _node(script, args):
    r = subprocess.run(["node", os.path.join(HERE, "studio", script), *args], cwd=os.path.join(HERE, ".."))
    sys.exit(r.returncode)


def cmd_render(a):
    ed = episode_dir(a.episode)
    args = [os.path.basename(ed)]
    if a.scenes: args += ["--scenes", a.scenes]
    if a.quick: args.append("--quick")
    elif a.draft: args.append("--draft")
    if a.audio_engine: args += ["--audio-engine", a.audio_engine]
    if a.concurrency: args += ["--concurrency", str(a.concurrency)]
    if a.tag: args += ["--tag", a.tag]
    if a.force: args.append("--force")
    if a.no_qa: args.append("--no-qa")
    if a.explain_cache: args.append("--explain-cache")
    if a.dry_run: args.append("--dry-run")
    _node("render.mjs", args)


def cmd_guide(a):
    """TASK-025: companion/*-guide.md -> <episode>/<slug>-guide.pdf + .html (tools/guide/build.mjs)"""
    ed = episode_dir(a.episode)
    r = subprocess.run(["node", os.path.join(HERE, "guide", "build.mjs"), os.path.basename(ed)], cwd=os.path.join(HERE, ".."))
    sys.exit(r.returncode)


def cmd_publish_guide(a):
    """TASK-025: build the guide, copy it into the guides site folder (uncodedev-guides) and regenerate the site pages. No git, no push."""
    ed = episode_dir(a.episode)
    r = subprocess.run(["node", os.path.join(HERE, "guide", "publish.mjs"), os.path.basename(ed), *(["--keep-pdf"] if a.keep_pdf else [])], cwd=os.path.join(HERE, ".."))
    sys.exit(r.returncode)


def cmd_export(a):
    ed = episode_dir(a.episode)
    _node("export.mjs", [os.path.basename(ed), *(["--allow-draft"] if a.allow_draft else [])])


# ---------------------------------------------------------------- make / review (TASK-029)
MAKE_STAGES = ["voice", "align", "build", "draft", "final"]


class StepFailed(Exception):
    def __init__(self, step, message, scene=None):
        super().__init__(message)
        self.step, self.message = step, message
        self.scene = scene or (re.search(r"\bS\d{2}\b", message) or [None])[0]


def _jload(path, default=None):
    try:
        return json.load(open(path, encoding="utf-8"))
    except (OSError, ValueError):
        return default


def _files_sig(paths):
    """cheap change signature of files: [(name, size, mtime_ns)]"""
    out = []
    for p in sorted(paths):
        try:
            st = os.stat(p)
            out.append((os.path.basename(p), st.st_size, st.st_mtime_ns))
        except OSError:
            pass
    return out


def _tree_sha(dirs, skip=("node_modules", "out", "bundle", ".remotion")):
    h = hashlib.sha1()
    for d in dirs:
        for root, ds, fs_ in os.walk(d):
            ds[:] = sorted(x for x in ds if x not in skip)
            for f in sorted(fs_):
                if f.lower().endswith((".md", ".txt")):
                    continue
                p = os.path.join(root, f)
                h.update(os.path.relpath(p, _REPO).replace("\\", "/").encode())
                h.update(open(p, "rb").read())
    return h.hexdigest()


def _tool_run(args, quiet=False):
    """run `studio.py <args>` as a child process, stream its output, return (exit code, lines)"""
    p = subprocess.Popen([sys.executable, "-X", "utf8", os.path.abspath(__file__), *args], stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                         text=True, encoding="utf-8", errors="replace", cwd=_REPO, env={**os.environ, "PYTHONUTF8": "1"})
    lines, warn = [], 0
    for line in p.stdout:
        clean = line.rstrip()
        if re.match(r"^(Rendered|Encoded|Bundled|Piping|Muting|Compositing) ?\d*", clean) and "/" in clean[:40] or clean.startswith(("Rendered ", "Encoded ")):
            continue                  # Remotion progress lines: hundreds per chunk
        if clean.startswith("warning: "):
            warn += 1                 # lint warnings go to the review page; here only the count
            lines.append(clean)
            continue
        lines.append(clean)
        if not quiet:
            print(line, end="", flush=True)
    if warn and not quiet:
        print(f"({warn} build warning(s): listed per scene on the review page)", flush=True)
    p.wait()
    return p.returncode, lines


def _fail_text(lines, n=3):
    """what to tell the user about a failed step: the exception line of a traceback, else the last meaningful lines"""
    keep = [re.sub(r"\x1b\[[0-9;]*m", "", l).rstrip() for l in lines]
    keep = [l.strip() for l in keep if l.strip() and not re.fullmatch(r"[\s\^~]+", l) and not l.strip().startswith(("Rendered ", "Encoded ", "Bundled ", "at ", "File \"", "Traceback", "raise ", "return "))]
    exc = [l for l in keep if re.match(r"^[\w.]*(Error|Exception|Exit)\b.*", l)]
    out = exc[-1:] if exc else keep[-n:]
    return " / ".join(out) if out else "(no output)"


def _fmt_s(sec):
    return f"{int(sec // 60)}m{int(sec % 60):02d}s" if sec >= 60 else f"{sec:.1f}s"


def cmd_make(a):
    import time
    ed = episode_dir(a.episode)
    eid = os.path.basename(ed)
    until = a.until
    until_i = MAKE_STAGES.index(until)
    scenes = [x.strip() for x in a.scenes.split(",")] if a.scenes else None
    skip = {x.strip() for x in (a.skip or "").split(",") if x.strip()}
    sc_args = ["--scenes", ",".join(scenes)] if scenes else []
    build_dir = os.path.join(ed, "build")
    stamps_path = os.path.join(build_dir, "make-stamps.json")
    stamps = _jload(stamps_path, {})
    rows, t_all = [], time.time()
    gate = "preview" if until_i <= 2 else "draft" if until == "draft" else "final"
    print(f"make {eid} --until {until}" + (f" --scenes {','.join(scenes)}" if scenes else "") + f"   (gate: {gate})")

    def run_step(name, fn):
        t0 = time.time()
        print(f"\n== {name}", flush=True)
        try:
            res, note = fn()
        except StepFailed as e:
            rows.append((name, "FAILED", time.time() - t0, e.message[:140]))
            raise
        rows.append((name, res, time.time() - t0, note))
        print(f"== {name}: {res}" + (f" ({note})" if note else ""), flush=True)

    def sig_save():
        write_json(stamps_path, stamps)

    # ---- voice
    def s_voice():
        if "voice" in skip:
            return "skipped", "--skip voice"
        adir = os.path.join(ed, "audio")
        before = _files_sig(os.path.join(adir, f) for f in os.listdir(adir) if f.lower().endswith(AUDIO_EXT)) if os.path.isdir(adir) else []
        code, lines = _tool_run(["voice", eid, *sc_args])
        if code:
            raise StepFailed("voice", _fail_text(lines))
        after = _files_sig(os.path.join(adir, f) for f in os.listdir(adir) if f.lower().endswith(AUDIO_EXT)) if os.path.isdir(adir) else []
        return ("HIT", "narration unchanged") if before == after else ("MISS", "narration generated")

    # ---- intake (always runs: it has its own per-file cache; cheap)
    def s_intake():
        adir = os.path.join(ed, "build", "audio")
        before = _files_sig(os.path.join(adir, f) for f in os.listdir(adir) if f.endswith(".wav")) if os.path.isdir(adir) else []
        r = run_intake(ed, bool(scenes), quiet=True)  # TASK-030: a partial gate (--scenes) may leave other scenes without audio
        if r["errors"]:
            raise StepFailed("intake", "; ".join(r["errors"][:3]))
        after = _files_sig(os.path.join(adir, f) for f in os.listdir(adir) if f.endswith(".wav"))
        return ("HIT", f"{len(r['scenes'])} scenes, {len(r['warnings'])} warning(s)") if before == after else ("MISS", "audio converted")

    # ---- align (per-scene stamp: text + audio + model; only changed scenes are re-aligned, merged into alignment.json)
    def s_align():
        if "align" in skip:
            return "skipped", "--skip align"
        r = run_intake(ed, bool(scenes), quiet=True)  # TASK-030: a partial gate (--scenes) may leave other scenes without audio
        _, ep_scenes, _, _ = load_episode(ed)
        model = "small.en"
        cur = {}
        for sc in ep_scenes:
            info = next((x for x in r["scenes"] if x["id"] == sc["id"]), None)
            if info and isinstance(info["audio"], dict):
                cur[sc["id"]] = hashlib.sha1((sc["text"] + "|" + model + "|" + sha1(os.path.join(ed, info["audio"]["wav"]))).encode()).hexdigest()
        ap_path = os.path.join(ed, "build", "alignment.json")
        al = _jload(ap_path)
        have = {x["id"] for x in al["scenes"]} if al else set()
        old = (stamps.get("align") or {}).get("scenes")
        if old is None and al:        # episodes aligned before TASK-029: trust alignment.json when it is newer than every input
            newest = max([os.path.getmtime(os.path.join(ed, "build", "audio", f)) for f in os.listdir(os.path.join(ed, "build", "audio")) if f.endswith(".wav")] +
                         [os.path.getmtime(os.path.join(ed, "script", f)) for f in os.listdir(os.path.join(ed, "script"))] + [0])
            if os.path.getmtime(ap_path) >= newest:
                old = dict(cur)
        old = old or {}
        todo = [sid for sid in cur if (not scenes or sid in scenes) and (sid not in have or old.get(sid) != cur[sid])]
        if not todo:
            stamps["align"] = {"scenes": {**old, **{k: v for k, v in cur.items() if k in have}}}
            sig_save()
            return "HIT", f"{len(have)} scenes aligned, none changed"
        whole = al is None or set(todo) == set(cur)
        code, lines = _tool_run(["align", eid, *([] if whole else ["--scenes", ",".join(todo)]), *(["--allow-missing-audio"] if scenes else [])])
        if code:
            raise StepFailed("align", _fail_text(lines))
        stamps["align"] = {"scenes": {**old, **{k: cur[k] for k in todo}}}
        sig_save()
        return "MISS", f"aligned {', '.join(todo)}" + ("" if not whole else " (whole episode)")

    # ---- build (full episode every time: a slice would shift every frame offset and miss the render cache)
    def s_build():
        final = until == "final"
        if final and read_approved(ed) is None:
            raise StepFailed("build", "storyboard/APPROVED is missing: the user approves scenes (lists their ids there, or `all`) before a final build.")
        inputs = []
        for sub in ("storyboard", "script"):
            d = os.path.join(ed, sub)
            for f in sorted(os.listdir(d)) if os.path.isdir(d) else []:
                p = os.path.join(d, f)
                if os.path.isfile(p):
                    inputs.append((f"{sub}/{f}", sha1(p)))
        for rel in ("episode.yaml", os.path.join("build", "alignment.json")):
            p = os.path.join(ed, rel)
            inputs.append((rel, sha1(p) if os.path.isfile(p) else None))
        code_sha = _tree_sha([os.path.join(_REPO, "packages", "kit", "src"), os.path.join(_REPO, "packages", "kit", "public"),
                              os.path.join(_REPO, "packages", "studio", "src")])
        tool_sha = hashlib.sha1(b"".join(open(os.path.join(HERE, "studio", f), "rb").read() for f in ("build.mjs", "build-entry.ts"))).hexdigest()
        sig = hashlib.sha1(json.dumps([inputs, code_sha, tool_sha, "final" if final else "draft", a.bgm or "", sorted(scenes) if (scenes and not final) else []]).encode()).hexdigest()
        meta = _jload(os.path.join(build_dir, "build-meta.json"), {})
        if stamps.get("build") == sig and os.path.isfile(os.path.join(build_dir, "scenes.json")) and bool(meta.get("draft")) == (not final) and sorted(meta.get("scenes") or []) == (sorted(scenes) if (scenes and not final) else []):
            return "HIT", "inputs and code unchanged"
        code, lines = _tool_run(["build", eid, *([] if final else ["--draft"]), *(["--scenes", ",".join(sorted(scenes))] if (scenes and not final) else []), *(["--bgm", a.bgm] if a.bgm else [])])  # TASK-030: a partial gate (--scenes) builds only those scenes
        if code:
            raise StepFailed("build", _fail_text(lines, 4))
        stamps["build"] = sig
        sig_save()
        return "MISS", ("final build" if final else "draft build") + f": {next((l for l in lines if l.startswith('built')), '')}"

    # ---- render (its own per-scene cache says HIT/MISS)
    def s_render():
        mode_flags = ["--quick"] if a.quick and until != "final" else ["--draft"] if until != "final" else []
        args = ["render", eid, *mode_flags, *sc_args]
        if a.force: args.append("--force")
        if a.audio_engine: args += ["--audio-engine", a.audio_engine]
        if a.concurrency: args += ["--concurrency", str(a.concurrency)]
        code, lines = _tool_run(args)
        if code:
            raise StepFailed("render", _fail_text(lines, 4))
        lr = _jload(os.path.join(ed, "renders", "last-render-quick.json" if "--quick" in mode_flags else "last-render-draft.json" if mode_flags else "last-render.json"), {})
        n_all, n_new = len(lr.get("scenes", [])), len(lr.get("rendered", []))
        if lr.get("qa") == "FAILED":
            qs = _jload(os.path.join(ed, "renders", "qa-quick" if "--quick" in mode_flags else "qa-draft" if mode_flags else "qa", "summary.json"), {})
            raise StepFailed("render", "QA failed: " + "; ".join(qs.get("failures", ["see the render output"])[:2]))
        note = f"{n_new}/{n_all} chunks rendered" + (f" ({', '.join(lr.get('rendered', [])[:6])}{'…' if n_new > 6 else ''})" if n_new else "") + f"; audio {'re-mixed' if lr.get('audioRendered') else 'cached'}"
        return ("MISS" if n_new or lr.get("audioRendered") else "HIT"), note

    # ---- export
    def s_export():
        if scenes:
            return "skipped", "--scenes given: export needs the whole episode"
        code, lines = _tool_run(["export", eid])
        if code:
            raise StepFailed("export", _fail_text(lines, 4))
        m = next((l for l in lines if "v" in l and l.strip().startswith("export")), "")
        return "MISS", m.strip()[:100]

    # ---- review
    def s_review():
        r = subprocess.run([sys.executable, "-X", "utf8", os.path.join(HERE, "studio", "review.py"), eid, "--gate", gate], capture_output=True, text=True, encoding="utf-8", cwd=_REPO)
        if r.returncode:
            raise StepFailed("review", (r.stderr or r.stdout).strip().splitlines()[-1] if (r.stderr or r.stdout).strip() else "review failed")
        line = next((l for l in r.stdout.splitlines() if l.startswith("review:")), "")
        return "done", line.replace("review: ", "")

    ok, failure = True, None
    try:
        run_step("voice", s_voice)
        if until_i >= 1:
            run_step("intake", s_intake)
            run_step("align", s_align)
        if until_i >= 2:
            run_step("build", s_build)
        if until_i >= 3:
            run_step("render", s_render)
        if until == "final":
            run_step("export", s_export)
        if not a.no_review:
            run_step("review", s_review)
    except StepFailed as e:
        ok, failure = False, e

    total = time.time() - t_all
    table = ["| step | result | time | note |", "|---|---|---|---|"] + [f"| {n} | {r} | {_fmt_s(t)} | {note} |" for n, r, t, note in rows]
    print("\n" + "\n".join(table))
    print(f"total {_fmt_s(total)}")
    head = f"## {time.strftime('%Y-%m-%d %H:%M')} — make --until {until}" + (f" --scenes {','.join(scenes)}" if scenes else "") + f" — {'ok' if ok else 'STOPPED'} — {_fmt_s(total)}"
    entry = head + "\n\n" + "\n".join(table) + "\n\n"
    log_path = os.path.join(build_dir, "make-log.md")
    old_log = open(log_path, encoding="utf-8").read() if os.path.isfile(log_path) else f"# make log — {eid} (newest first)\n\n"
    marker = old_log.index("\n\n") + 2
    write_text(log_path, old_log[:marker] + entry + old_log[marker:])
    if not ok:
        e = failure
        print(f"\nSTOPPED at {e.step}" + (f" (scene {e.scene})" if e.scene else "") + f": {e.message}")
        print(f"Fix that, then run the same command again: finished steps are cached and it resumes from here.")
        sys.exit(1)
    print(f"\nmake log: {log_path}")


def cmd_review(a):
    ed = episode_dir(a.episode)
    r = subprocess.run([sys.executable, "-X", "utf8", os.path.join(HERE, "studio", "review.py"), os.path.basename(ed), *(["--gate", a.gate] if a.gate else [])], cwd=_REPO)
    sys.exit(r.returncode)


def cmd_stills(a):
    """TASK-A03: stills of every beat + contact sheets, without a render (tools/lib/stills_cmd.py)"""
    import stills_cmd
    stills_cmd.run(sys.modules[__name__], a)


def cmd_queue(a):
    """TASK-A03: `make` for several lessons, one after the other (tools/lib/queue_cmd.py)"""
    import queue_cmd
    sys.exit(queue_cmd.run(a.lessons, a.until, a.course, a.max_minutes))


def cmd_clean_lesson(a):
    """TASK-A04: list (or with --yes remove) what a finished lesson can make again (tools/lib/clean_cmd.py)"""
    import clean_cmd
    clean_cmd.run(a.lesson, a.yes)


def cmd_course(a):
    """TASK-A01: join the finished lessons of a course (tools/lib/course_cmd.py)"""
    need_tool("ffmpeg"); need_tool("ffprobe")
    from course_cmd import course
    course(a.course, a.module, _TMP)


# ---------------------------------------------------------------- main
def main():
    if not sys.flags.utf8_mode:      # engine rule (TASK-013): Python runs in UTF-8 mode on Windows
        sys.exit(subprocess.run([sys.executable, "-X", "utf8", os.path.abspath(__file__), *sys.argv[1:]],
                                env={**os.environ, "PYTHONUTF8": "1"}).returncode)
    ap = argparse.ArgumentParser(description="Explainer episode tooling")
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("new", help="scaffold a new episode, lesson or short folder")
    p.add_argument("episode")
    p.set_defaults(fn=cmd_new)
    p = sub.add_parser("intake", help="validate script/audio, convert audio, measure")
    p.add_argument("episode")
    p.add_argument("--allow-missing-audio", action="store_true")
    p.set_defaults(fn=cmd_intake)
    p = sub.add_parser("voice", help="generate audio/SNN.wav with Kokoro (cached) and check it with Whisper")
    p.add_argument("episode", nargs="?")
    p.add_argument("--scenes", help="comma list, e.g. S04,S08")
    p.add_argument("--force", action="store_true", help="regenerate, and replace audio this tool did not make")
    mode = p.add_mutually_exclusive_group()
    mode.add_argument("--preview", action="store_true", help="generate into build/voice/preview/ only; audio/ is untouched")
    mode.add_argument("--audition", nargs="?", const=True, metavar="EPISODE", help="candidate voices -> renders/audition/")
    p.add_argument("--model", default="small.en", help="faster-whisper model for the speech check")
    p.add_argument("--threads", type=int, default=2)
    p.add_argument("--model-dir", default=os.environ.get("STUDIO_MODEL_DIR") or os.path.join(HERE, "..", ".cache", "whisper"))
    p.set_defaults(fn=cmd_voice)
    p = sub.add_parser("align", help="forced alignment of script words to audio (faster-whisper)")
    p.add_argument("episode")
    p.add_argument("--allow-missing-audio", action="store_true")
    p.add_argument("--model", default="small.en", help="faster-whisper model name or local dir (default small.en)")
    p.add_argument("--scenes", help="comma list, e.g. S04,S08")
    p.add_argument("--threads", type=int, default=2, help="CPU threads for Whisper (default 2; lower = less memory)")
    p.add_argument("--model-dir", default=os.environ.get("STUDIO_MODEL_DIR") or os.path.join(HERE, "..", ".cache", "whisper"),
                   help="where Whisper models are cached (default <repo>/.cache/whisper, git-ignored)")
    p.set_defaults(fn=cmd_align)
    p = sub.add_parser("build", help="scene specs + alignment -> build/scenes.json + timeline.md (every built scene must be listed in storyboard/APPROVED unless --draft)")
    p.add_argument("episode")
    p.add_argument("--draft", action="store_true", help="build without storyboard/APPROVED")
    p.add_argument("--scenes", help="build only these scenes, in this order (a slice), e.g. S02,S04,S08")
    p.add_argument("--bgm", help="override episode.yaml's bed for this build (file in packages/kit/public/audio/bgm, e.g. calm-ambient-piano)")
    p.add_argument("--skip-typecheck", action="store_true", help="do not run `tsc --noEmit` first (build runs it by default; TASK-018)")
    p.set_defaults(fn=cmd_build)
    p = sub.add_parser("typecheck", help="tsc --noEmit in packages/kit and packages/studio (also run by `build`)")
    p.set_defaults(fn=cmd_typecheck)
    p = sub.add_parser("render", help="chunked, cached render (tools/studio/render.mjs): renders/scenes/SNN.mp4 + audio master + QA")
    p.add_argument("episode")
    p.add_argument("--scenes", help="render/concat only these scenes, e.g. S03,S07")
    p.add_argument("--draft", action="store_true", help="full size, cheaper encode (CRF 24, veryfast): judge layout and sharpness (TASK-029)")
    p.add_argument("--quick", action="store_true", help="the old half-size preview (960x540, CRF 30); own cache (renders/scenes-quick)")
    p.add_argument("--audio-engine", choices=["ffmpeg", "remotion"], help="audio master: ffmpeg = direct mixer (default, seconds), remotion = the old Remotion audio render (minutes)")
    p.add_argument("--concurrency", help="Remotion frame-render concurrency per chunk (default 4, env STUDIO_CONCURRENCY)")
    p.add_argument("--tag", help="write renders/<id>-<tag>.mp4 instead of <id>.mp4 (verification renders)")
    p.add_argument("--force", action="store_true", help="ignore the cache")
    p.add_argument("--no-qa", action="store_true")
    p.add_argument("--explain-cache", action="store_true", help="print HIT/MISS per scene and the audio pass, with the input that changed (then render)")
    p.add_argument("--dry-run", action="store_true", help="with --explain-cache semantics: print the cache verdict and stop, render nothing")
    p.set_defaults(fn=cmd_render)
    p = sub.add_parser("export", help="YouTube deliverables -> renders/final/ (mp4 vN, srt, chapters.txt, thumbnails, manifest)")
    p.add_argument("episode")
    p.add_argument("--allow-draft", action="store_true", help="export from a --draft build (test only; recorded in the manifest)")
    p.set_defaults(fn=cmd_export)
    p = sub.add_parser("make", help="one command: voice -> intake -> align -> build -> render -> export, stops after --until, skips cached steps, ends with `review` (TASK-029)")
    p.add_argument("episode")
    p.add_argument("--until", choices=MAKE_STAGES, default="draft", help="voice | align | build | draft (build --draft + full-size draft render) | final (build + render + export; needs storyboard/APPROVED)")
    p.add_argument("--scenes", help="comma list passed to voice, align and render (build always covers the whole episode), e.g. S03,S07")
    p.add_argument("--skip", help="comma list of steps to skip: voice,align (e.g. audio recorded by hand)")
    p.add_argument("--quick", action="store_true", help="draft stage renders the old half-size preview")
    p.add_argument("--force", action="store_true", help="render: ignore the cache")
    p.add_argument("--audio-engine", choices=["ffmpeg", "remotion"])
    p.add_argument("--concurrency")
    p.add_argument("--bgm", help="build: override the episode's bed for this build")
    p.add_argument("--no-review", action="store_true", help="do not write renders/review/index.html at the end")
    p.set_defaults(fn=cmd_make)
    p = sub.add_parser("review", help="renders/review/index.html: stills, pace, lint, QA audio, what changed, your notes (static page, opens from disk)")
    p.add_argument("episode")
    p.add_argument("--gate", choices=["preview", "draft", "final"])
    p.set_defaults(fn=cmd_review)
    p = sub.add_parser("guide", help="build the free PDF guide: <episode>/companion/*-guide.md -> <episode>/<slug>-guide.pdf + .html (Chrome print, embedded fonts)")
    p.add_argument("episode")
    p.set_defaults(fn=cmd_guide)
    p = sub.add_parser("publish-guide", help="build the guide and copy it into the guides site (D:\\my-works\\video-lab\\uncodedev-guides, env GUIDES_SITE_DIR); regenerates index.html; no git")
    p.add_argument("episode")
    p.add_argument("--keep-pdf", action="store_true", help="do not rebuild the PDF: copy the existing <episode>/<slug>.pdf to the site as is (fails if missing)")
    p.set_defaults(fn=cmd_publish_guide)
    p = sub.add_parser("course", help="join the finished lessons of a course (claude-developer: ai/claude-course/_full-course/course.yaml): one mp4 (picture copied, sound encoded once), .srt, chapters")
    p.add_argument("course", help="course id (claude-developer), or a path to a course.yaml (output goes to final/ beside it)")
    p.add_argument("--module", type=int, help="only the lessons of this module")
    p.set_defaults(fn=cmd_course)
    p = sub.add_parser("stills", help="full-size stills of every scene at its beats + contact sheets in renders/review/; no render needed (TASK-A03)")
    p.add_argument("episode")
    p.add_argument("--scenes", help="only these, e.g. S03,S09 ; S09:120 = exactly frame 120 of S09")
    p.add_argument("--no-build", action="store_true", help="draw build/scenes.json as it is (do not run make --until build first)")
    p.set_defaults(fn=cmd_stills)
    p = sub.add_parser("queue", help="run `make` for several lessons, strictly one after the other; a failed lesson is written down and the next one starts (TASK-A03)")
    p.add_argument("lessons", nargs="+", help="lesson ids, in this order")
    p.add_argument("--until", choices=["draft", "final"], default="draft")
    p.add_argument("--course", default="claude-developer", help="the log goes to queue-log.md in the folder of this course (claude-developer: ai/claude-course/_full-course/)")
    p.add_argument("--max-minutes", type=int, default=120, help="stop a lesson that takes longer than this and go on (default 120)")
    p.set_defaults(fn=cmd_queue)
    p = sub.add_parser("clean-lesson", help="list what a finished lesson can make again: bundle, staged files, draft sound and videos, sound stems, stills (about 1 GB); --yes removes it (TASK-A04)")
    p.add_argument("lesson", help="lesson id (claude-course-…); it must have a final")
    p.add_argument("--yes", action="store_true", help="really remove (without it: only the list)")
    p.set_defaults(fn=cmd_clean_lesson)
    a = ap.parse_args()
    if a.cmd == "voice":      # both `voice --audition <ep>` and `voice <ep> --audition`
        if isinstance(a.audition, str):
            a.episode = a.episode or a.audition
        if not a.episode:
            ap.error("voice: episode is required")
    a.fn(a)


if __name__ == "__main__":
    main()
