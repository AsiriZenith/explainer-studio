#!/usr/bin/env python
"""`studio review <episode>` (TASK-029): ONE static page to check an episode - renders/review/index.html (opens from disk, no server).
Opens nothing by itself. Reads what the pipeline already wrote; renders nothing.

  python tools/studio/review.py <episode> [--gate preview|draft|final]

Sources: build/scenes.json, build/intake.json, build/build-warnings.json (lint warnings, story checks), renders/last-render*.json
(newest = the render this page is about), renders/qa*/ (key-beat stills, summary.json, final-mix-levels.json), renders/audio*/master.json,
renders/change-log.json (cache MISS reasons since the last review), renders/review/{fresh-eyes.md, watch.md, NOTES.md}.
Also writes renders/review/NOTES.md - only when it is missing - with one heading per scene, for the user's notes.
"""
import datetime, html, json, os, re, sys, tempfile

sys.stdout.reconfigure(encoding="utf-8")
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))
TMP = os.environ.get("STUDIO_TMP") or os.path.join(REPO, ".cache", "tmp")
os.makedirs(TMP, exist_ok=True)
os.environ["TEMP"] = os.environ["TMP"] = TMP
tempfile.tempdir = TMP
sys.path.insert(0, os.path.join(HERE, "..", "lib"))
from episodes_dir import episode_dir  # noqa: E402

from PIL import Image  # noqa: E402

WPM_FLAG = 180
GATES = {"preview": "Gate A — plan + preview", "draft": "Gate B — draft", "final": "Gate C — final"}
E = html.escape


def jload(path, default=None):
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except (OSError, ValueError):
        return default


def plain(reason):
    """cache-key part name -> a sentence for the user"""
    r = reason.strip()
    table = [
        (r"^spec$", "scene content changed (storyboard, script wording or timing)"),
        (r"^next$", "the next scene's first frame changed (this scene's wipe shows it)"),
        (r"^code: (.+)$", "component code changed ({0})"),
        (r"^tokens: (.+)$", "a theme token changed ({0})"),
        (r"^assets: (.+)$", "an asset changed ({0})"),
        (r"^glue: (.+)$", "studio wiring changed ({0})"),
        (r"^settings", "render settings changed (size or quality)"),
        (r"^(no chunk on disk|not in cache\.json)$", "no earlier render of this scene"),
        (r"^--force$", "re-rendered on request (--force)"),
        (r"^timeline", "the audio timeline changed (voice file, SFX cue or scene length)"),
        (r"^vo", "a voice file changed"),
        (r"^loudness", "audio engine or loudness settings changed"),
        (r"^stage", "audio staging changed"),
    ]
    for rx, text in table:
        m = re.match(rx, r)
        if m:
            return text.format(*(g.split("/")[-1] if "/" in g else g for g in m.groups()))
    return r


def mmss(sec):
    sec = int(round(sec))
    return f"{sec // 60}:{sec % 60:02d}"


def pick_stills(stills, n=4):
    if len(stills) <= n:
        return stills
    idx = sorted({round(i * (len(stills) - 1) / (n - 1)) for i in range(n)})
    return [stills[i] for i in idx]


def shot_size(episode):
    """size of a still on the page: 640 px on its long side, wide or tall like the video"""
    w, h = episode.get("width", 1920), episode.get("height", 1080)
    return (640, 640 * h // w) if w >= h else (640 * w // h, 640)


def pace(wpm, words, holds, fps):
    """words per minute as heard: silent holds (cue `none`, TASK-038) are pauses of the voice; a "Pause & think" hold is not"""
    still = sum(h["frames"] for h in holds or [] if h.get("cue") == "none") / fps
    return words / (words / wpm + still / 60) if wpm and words and still else wpm


def main():
    args = sys.argv[1:]
    if not args:
        raise SystemExit("usage: review.py <episode> [--gate preview|draft|final]")
    ed = episode_dir(args[0])
    eid = os.path.basename(ed)
    gate_arg = args[args.index("--gate") + 1] if "--gate" in args else None
    build, renders = os.path.join(ed, "build"), os.path.join(ed, "renders")
    sc = jload(os.path.join(build, "scenes.json"))
    if not sc or not sc.get("scenes"):
        raise SystemExit(f"no build/scenes.json for {eid}: run `studio build {eid} --draft` first")
    fps = sc["episode"]["fps"]
    intake = jload(os.path.join(build, "intake.json"), {"scenes": []})
    irow = {r["id"]: r for r in intake.get("scenes", [])}
    bw = jload(os.path.join(build, "build-warnings.json"), {"warnings": [], "expect": {}})
    rdir = os.path.join(renders, "review")
    os.makedirs(os.path.join(rdir, "stills"), exist_ok=True)

    # ---- which render is this page about: the newest last-render*.json
    cands = []
    for name in ("last-render.json", "last-render-draft.json", "last-render-quick.json"):
        p = os.path.join(renders, name)
        if os.path.isfile(p):
            cands.append((os.path.getmtime(p), name, jload(p)))
    cands.sort(key=lambda t: t[0])
    last = cands[-1][2] if cands else None
    mode = (last or {}).get("mode") or ("final" if cands and cands[-1][1] == "last-render.json" else "draft")
    sfx = "" if mode == "final" else f"-{mode}"
    gate = gate_arg or ("preview" if not last else "final" if mode == "final" else "draft")
    qa = os.path.join(renders, "qa" + sfx)
    adir = os.path.join(renders, "audio-draft" if mode in ("draft", "quick") else "audio")
    rendered = set((last or {}).get("scenes", []))

    # ---- header facts
    mp4 = os.path.join(renders, last["video"]) if last else None
    frames = (last or {}).get("frames") or sc["totalFrames"]
    finals = sorted(f for f in os.listdir(os.path.join(renders, "final")) if re.match(rf"^{re.escape(eid)}-v\d+\.mp4$", f)) if os.path.isdir(os.path.join(renders, "final")) else []
    version = re.search(r"-v(\d+)\.mp4", finals[-1]).group(1) if (mode == "final" and finals) else None
    date = (last or {}).get("date") or (datetime.datetime.fromtimestamp(cands[-1][0]).isoformat() if cands else "")
    date = date[:16].replace("T", " ")

    # ---- what changed since the last review
    state_path = os.path.join(rdir, "state.json")
    state = jload(state_path, {})
    since = state.get("lastReview", "")
    changes, audio_changes = {}, []
    for ent in jload(os.path.join(renders, "change-log.json"), []):
        if ent["date"] > since:
            for sid, why in ent["scenes"].items():
                for w in why:
                    changes.setdefault(sid, [])
                    if plain(w) not in changes[sid]:
                        changes[sid].append(plain(w))
            for w in ent.get("audio") or []:
                if plain(w) not in audio_changes:
                    audio_changes.append(plain(w))

    # ---- stills (copied as 640 px JPEG so the page is a snapshot that survives later renders)
    stills_by = {}
    sdir = os.path.join(qa, "stills")
    if os.path.isdir(sdir):
        for f in sorted(os.listdir(sdir)):
            m = re.match(r"^(S\d{2})-f(\d+)-(.+)\.png$", f)
            if m:
                stills_by.setdefault(m.group(1), []).append((int(m.group(2)), m.group(3), os.path.join(sdir, f)))
    for old in os.listdir(os.path.join(rdir, "stills")):
        os.remove(os.path.join(rdir, "stills", old))
    shots = {}
    for sid, lst in stills_by.items():
        out = []
        for fno, lab, p in pick_stills(sorted(lst), 4):
            dst = f"stills/{sid}-f{fno:04d}-{lab}.jpg"
            Image.open(p).convert("RGB").resize(shot_size(sc["episode"]), Image.LANCZOS).save(os.path.join(rdir, dst), quality=84)
            out.append((fno, lab, dst))
        shots[sid] = out

    # ---- audio summary
    qs = jload(os.path.join(qa, "summary.json"), {})
    lv = jload(os.path.join(qa, "final-mix-levels.json"), {})
    mj = jload(os.path.join(adir, "master.json"))
    checks = []
    if mj:
        I, TP = mj["out"]["I"], mj["out"]["TP"]
        checks.append(("Integrated loudness", f"{I:.1f} LUFS", "−14 ± 0.5", abs(I + 14) <= 0.5))
        checks.append(("True peak", f"{TP:.1f} dBTP", "≤ −1.0", TP <= -1.0))
        offs = qs.get("offsets") or []
        if offs:
            mx = max(abs(o) for _, o in offs)
            checks.append(("VO offset (worst scene)", f"{mx:.2f} frames", "0 ± 1", mx <= 1.0))
        mar = qs.get("margins") or []
        if mar:
            mn = min(m[3] for m in mar)
            checks.append(("VO − BGM margin (worst scene)", f"{mn:.1f} dB", "≥ 28", mn >= 28.0))
        for lo, hi, x in lv.get("bgmOnly", [])[:6]:
            pass
        if lv.get("bgmOnly"):
            xs = [x for _, _, x in lv["bgmOnly"]]
            checks.append(("BGM alone (windows)", f"{min(xs):.1f} … {max(xs):.1f} LUFS", "−30 ± 1.5", all(abs(x + 30) <= 1.5 for x in xs)))
        if lv.get("noVoMomentaryMax"):
            checks.append(("Loudest moment without VO", f"{lv['noVoMomentaryMax'][1]:.1f} LUFS momentary", "≤ −20", lv["noVoMomentaryMax"][1] <= -20))
    qa_fail = qs.get("failures", [])

    # ---- the user's side files
    def text_of(name):
        p = os.path.join(rdir, name)
        return open(p, encoding="utf-8").read().strip() if os.path.isfile(p) else None

    fresh = text_of("fresh-eyes.md")
    watch_rows = []
    for line in (text_of("watch.md") or "").splitlines():
        m = re.match(r"^\s*[-*]?\s*(\d+):(\d{2})\s*[—–-]\s*(.+)$", line)
        if m:
            watch_rows.append((int(m.group(1)) * 60 + int(m.group(2)), f"{int(m.group(1))}:{m.group(2)}", m.group(3).strip()))
    notes_path = os.path.join(rdir, "NOTES.md")
    notes_new = not os.path.isfile(notes_path)
    if notes_new:
        body = [f"# Notes — {eid}", "", "Type your notes under the scene headings (timestamps help: `1:23 — the label overlaps`).",
                "Claude Code reads this file as your feedback in the next task. Keep the headings.", "", "## General", "", ""]
        for s in sc["scenes"]:
            body += [f"## {s['id']} — {s['title']}", "", ""]
        with open(notes_path, "w", encoding="utf-8", newline="\n") as f:
            f.write("\n".join(body))

    # ---- scene rows
    warn_by, warn_general = {}, []
    for w in bw.get("warnings", []):
        m = re.match(r"^(S\d{2})\b", w)
        (warn_by.setdefault(m.group(1), []) if m else warn_general).append(w)
    rows, wpm_flags = [], []
    for s in sc["scenes"]:
        sid = s["id"]
        r = irow.get(sid, {})
        au = r.get("audio") if isinstance(r.get("audio"), dict) else None
        wpm = pace(au["wpm"], r.get("words"), s.get("holds"), fps) if au else None
        if wpm and wpm > WPM_FLAG:
            wpm_flags.append(sid)
        rows.append({"id": sid, "title": s["title"], "ch": (s.get("chapter") or {}).get("no"), "sec": s["frames"] / fps, "start": s["start"] / fps,
                     "words": r.get("words"), "wpm": wpm, "warn": warn_by.get(sid, []), "expect": (bw.get("expect") or {}).get(sid, 0),
                     "shots": shots.get(sid, []), "changed": changes.get(sid, []), "in_render": sid in rendered})

    # ---- HTML
    def stat(label, value):
        return f'<div class="stat"><div class="k">{E(label)}</div><div class="v">{value}</div></div>'

    mp4_uri = ("file:///" + mp4.replace("\\", "/")) if mp4 and os.path.isfile(mp4) else None
    css = """body{margin:0;background:#0d1117;color:#d7dde6;font:15px/1.5 Inter,Segoe UI,system-ui,sans-serif}
main{max-width:1280px;margin:0 auto;padding:24px 28px 80px}h1{font-size:26px;margin:0 0 4px}h2{font-size:19px;margin:34px 0 10px;color:#9fe3d4;border-bottom:1px solid #263041;padding-bottom:6px}
.sub{color:#8b97a8;margin-bottom:14px}.stats{display:flex;flex-wrap:wrap;gap:10px;margin:14px 0}.stat{background:#151b25;border:1px solid #263041;border-radius:8px;padding:8px 14px;min-width:120px}
.stat .k{font-size:12px;color:#8b97a8;text-transform:uppercase;letter-spacing:.04em}.stat .v{font-size:17px;font-weight:600}
table{border-collapse:collapse;width:100%}th,td{text-align:left;padding:6px 10px;border-bottom:1px solid #202a3a;vertical-align:top}th{font-size:12px;color:#8b97a8;text-transform:uppercase}
.ok{color:#5fd6a4;font-weight:600}.bad{color:#ff7a6b;font-weight:600}.warn{color:#e6c35c}.dim{color:#8b97a8}
.scene{display:grid;grid-template-columns:230px 1fr;gap:16px;background:#121823;border:1px solid #232d3f;border-radius:10px;padding:14px;margin:14px 0}
.scene h3{margin:0 0 6px;font-size:16px}.scene .meta{font-size:13px;color:#8b97a8}.shots{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.shots figure{margin:0}.shots img{width:100%;border-radius:5px;border:1px solid #2a3547;display:block}.shots figcaption{font-size:11px;color:#8b97a8}
.pill{display:inline-block;border-radius:10px;padding:0 8px;font-size:12px;margin-right:4px;background:#1d2636}.pill.bad{background:#4a1f1f;color:#ff9d90}.pill.ok{background:#173b30;color:#7be0b8}
details{margin:6px 0}summary{cursor:pointer;color:#8b97a8}pre{white-space:pre-wrap;background:#121823;border:1px solid #232d3f;border-radius:8px;padding:12px}a{color:#7cc4ff}ul{margin:4px 0 4px 18px;padding:0}"""
    P = []
    P.append(f"<!doctype html><html lang=en><meta charset=utf-8><title>Review — {E(eid)}</title><style>{css}</style><main>")
    title = sc["episode"].get("title") or eid
    P.append(f"<h1>{E(title)}</h1><div class=sub>{E(eid)} · {E(GATES.get(gate, gate))}</div>")
    P.append('<div class="stats">' + stat("Gate", E(GATES.get(gate, gate))) + stat("Render", E(mode) + (f" · v{version}" if version else "")) +
             stat("Duration", mmss(frames / fps) + f" ({frames / fps:.1f} s)") + stat("Date", E(date or "—")) + stat("Scenes", str(len(rows))) +
             stat("QA", '<span class=ok>pass</span>' if last and not qa_fail and last.get("qa") == "ok" else ('<span class=bad>FAILED</span>' if qa_fail else '<span class=dim>not run</span>')) + "</div>")
    P.append("<div>Video: " + (f'<a href="{E(mp4_uri)}">{E(mp4)}</a>' if mp4_uri else '<span class=dim>none yet (this is a plan/preview page)</span>') + "</div>")
    if mode in ("draft", "quick") and last:
        P.append(f"<div class=dim>Draft is {'half' if mode == 'quick' else 'full'} size ({'×'.join(str(sc['episode'].get(k, d) // (2 if mode == 'quick' else 1)) for k, d in (('width', 1920), ('height', 1080)))}); lower-quality encode.</div>")
    if last and len(rendered) < len(rows_all := sc["scenes"]):
        P.append(f"<div class=warn>Partial render: only {E(', '.join(sorted(rendered)))} (the clip above); stills of the other scenes come from earlier renders.</div>")
    if last and last.get("rendered") is not None:
        P.append(f"<div class=dim>This render: {len(last.get('rendered', []))} chunk(s) re-rendered, {len(rendered) - len(last.get('rendered', []))} reused from the cache; audio engine {E(str(last.get('audioEngine', 'remotion')))}.</div>")

    # watch these
    P.append("<h2>Watch these</h2>")
    if watch_rows:
        P.append("<table><tr><th>Time</th><th>What to check</th></tr>")
        for sec, label, what in watch_rows:
            link = f'<a href="{E(mp4_uri)}#t={sec}">{label}</a>' if mp4_uri else label
            P.append(f"<tr><td>{link}</td><td>{E(what)}</td></tr>")
        P.append("</table>")
    else:
        P.append("<div class=dim>Nothing listed. (Claude Code writes <code>renders/review/watch.md</code>, one line each: <code>mm:ss — what to check</code>.)</div>")
    if fresh:
        P.append("<h2>Fresh-eyes check</h2><pre>" + E(fresh) + "</pre>")

    # audio
    P.append("<h2>Audio</h2>")
    if checks:
        P.append("<table><tr><th>Check</th><th>Value</th><th>Limit</th><th></th></tr>")
        for name, val, lim, ok in checks:
            P.append(f"<tr><td>{E(name)}</td><td>{E(val)}</td><td>{E(lim)}</td><td class={'ok' if ok else 'bad'}>{'pass' if ok else 'FAIL'}</td></tr>")
        P.append("</table>")
        if mj:
            P.append(f"<div class=dim>Master: {E(str(mj.get('type', '')))}, gain {mj.get('gainDb', 0):+.1f} dB, engine {E(str(mj.get('engine', 'remotion')))}.</div>")
    else:
        P.append("<div class=dim>No audio master yet.</div>")
    for f in qa_fail:
        P.append(f'<div class=bad>QA FAIL: {E(f)}</div>')
    if audio_changes:
        P.append("<div>Audio re-mixed because: " + E("; ".join(audio_changes)) + "</div>")

    # scenes
    P.append("<h2>Scenes</h2>")
    if wpm_flags:
        P.append(f"<div class=warn>Pace above {WPM_FLAG} wpm: {E(', '.join(wpm_flags))}</div>")
    first_review = not since
    for r in rows:
        wp = ""
        if r["wpm"] is not None:
            wp = f'<span class="pill {"bad" if r["wpm"] > WPM_FLAG else ""}">{r["wpm"]:.0f} wpm{" — fast" if r["wpm"] > WPM_FLAG else ""}</span>'
        story = f'<span class="pill ok">story check: {r["expect"]} passed</span>' if r["expect"] else '<span class="pill">no story check</span>'
        warn = ""
        if r["warn"]:
            warn = f"<details><summary class=warn>{len(r['warn'])} lint warning(s)</summary><ul>" + "".join(f"<li>{E(w)}</li>" for w in r["warn"]) + "</ul></details>"
        if r["changed"]:
            chg = "<div><b>Changed since the last review:</b><ul>" + "".join(f"<li>{E(c)}</li>" for c in r["changed"]) + "</ul></div>"
        else:
            chg = '<div class=dim>' + ("first review of this episode" if first_review else "unchanged since the last review") + "</div>"
        if r["shots"]:
            figs = "".join(f'<figure><img src="{E(d)}" loading=lazy><figcaption>{E(lab)} · f{fno} ({mmss(r["start"] + fno / fps)})</figcaption></figure>' for fno, lab, d in r["shots"])
        else:
            figs = '<div class=dim>no stills yet' + ('' if r["in_render"] or not last else ' (scene not in the last render)') + "</div>"
        P.append(f'<div class="scene"><div><h3>{E(r["id"])} — {E(r["title"])}</h3><div class=meta>{"ch " + str(r["ch"]) + " · " if r["ch"] else ""}starts {mmss(r["start"])} · {r["sec"]:.1f} s · '
                 f'{r["words"] if r["words"] is not None else "—"} words</div><div style="margin-top:6px">{wp}{story}</div>{warn}{chg}</div><div class=shots>{figs}</div></div>')
    if warn_general:
        P.append("<details><summary class=warn>" + f"{len(warn_general)} general build warning(s)</summary><ul>" + "".join(f"<li>{E(w)}</li>" for w in warn_general) + "</ul></details>")
    P.append(f'<h2>Your notes</h2><div>Type them in <code>{E(notes_path)}</code> — one heading per scene{" (created now)" if notes_new else ""}.</div>')
    P.append("</main></html>")
    out = os.path.join(rdir, "index.html")
    with open(out, "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(P))
    state["lastReview"] = datetime.datetime.now(datetime.timezone.utc).isoformat().replace("+00:00", "Z")
    with open(state_path, "w", encoding="utf-8") as f:
        json.dump(state, f, indent=1)
    print(f"review: {out}")
    print(f"  {GATES.get(gate, gate)} · {mode} render {mmss(frames / fps)} · {len(rows)} scenes · {sum(len(v) for v in shots.values())} stills · "
          f"{'QA FAILED' if qa_fail else 'QA ok' if checks else 'no audio checks yet'} · {len(watch_rows)} watch item(s)" + (f" · pace > {WPM_FLAG} wpm: {', '.join(wpm_flags)}" if wpm_flags else ""))
    print(f"  notes: {notes_path}")


if __name__ == "__main__":
    main()
