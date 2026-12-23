"""`studio course <id> [--module N]` (TASK-A01): the finished lessons -> one video, one .srt, one chapter list.

Picture: the lessons' final mp4 files, copied packet by packet (no new encode). Sound: the lessons' WAV masters, each cut or padded to its lesson's exact
length and encoded to AAC ONCE for the whole course. AAC files are never joined: every AAC file carries ~21 ms of encoder delay plus padding, and
46 joins would add up. The samples are piped raw, because a WAV file ends at 4 GB (about 6 h 12 min). Loudness is measured and reported, never changed."""
import datetime, hashlib, json, os, re, subprocess, wave

import yaml

from course import SR, chapter_lines, chapter_problems, frame_to_sample, join_srt, read_course, starts, yt_time
from episodes_dir import course_dir, find_episode

BYTES = 4   # s16le stereo


def _run(args):
    r = subprocess.run(args, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if r.returncode:
        raise SystemExit(f"{args[0]} failed:\n{r.stderr[-1500:]}")
    return r


def _sha1(path):
    h = hashlib.sha1()
    with open(path, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


def probe_video(path):
    p = json.loads(_run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_streams", "-show_data_hash", "md5", "-of", "json", path]).stdout)["streams"][0]
    keys = ("codec_name", "profile", "level", "width", "height", "pix_fmt", "r_frame_rate", "time_base", "extradata_hash")
    return {k: str(p.get(k)) for k in keys}, int(p["nb_frames"])


def load_lesson(lid):
    """-> (lesson dict, problem or None)"""
    try:
        ed = find_episode(lid)
    except SystemExit as e:
        return None, f"{lid}: {e}"
    if not os.path.isfile(os.path.join(ed, "episode.yaml")):
        return None, f"{lid}: no episode.yaml in {ed}"
    mf = os.path.join(ed, "renders", "final", "manifest.json")
    if not os.path.isfile(mf):
        return None, f"{lid}: not finished, it has no final export (run: python tools/studio.py export {lid})"
    m = json.load(open(mf, encoding="utf-8"))
    fin = os.path.dirname(mf)
    video, srt, master = os.path.join(fin, m["files"]["video"]), os.path.join(fin, m["files"]["srt"]), os.path.join(ed, "renders", "audio", "master.wav")
    for what, p in (("final video", video), ("captions", srt), ("sound master", master)):
        if not os.path.isfile(p):
            return None, f"{lid}: the {what} is missing: {p}"
    if m.get("draftBuild"):
        return None, f"{lid}: the export {m['files']['video']} comes from a draft build"
    settings, frames = probe_video(video)
    if frames != m["totalFrames"]:
        return None, f"{lid}: {m['files']['video']} has {frames} frames, its manifest says {m['totalFrames']}"
    with wave.open(master, "rb") as w:
        if (w.getframerate(), w.getnchannels(), w.getsampwidth()) != (SR, 2, 2):
            return None, f"{lid}: the sound master is not 48 kHz stereo 16 bit: {master}"
        samples = w.getnframes()
    fps = int(settings["r_frame_rate"].split("/")[0])
    warn = []
    want = m.get("audioMasterSha1")
    if want and want != _sha1(master):
        return None, f"{lid}: renders/audio/master.wav has changed since {m['files']['video']} was exported: export the lesson again"
    if not want:
        warn.append(f"{lid}: this export is older than the master check, so it cannot be confirmed that renders/audio/master.wav belongs to it")
    if abs(samples - frame_to_sample(frames, fps)) > SR // 10:
        return None, f"{lid}: the sound master is {samples / SR:.3f} s, the video {frames / fps:.3f} s"
    ep = yaml.safe_load(open(os.path.join(ed, "episode.yaml"), encoding="utf-8"))
    return {"id": lid, "title": ep["title"], "version": m["version"], "video": video, "srt": srt, "master": master, "frames": frames, "fps": fps, "settings": settings, "samples": samples, "warn": warn}, None


def feed_masters(lessons, sink):
    """every master cut or padded to frames x samples-per-frame; returns what was changed per lesson (samples)"""
    changed = []
    for l in lessons:
        want = frame_to_sample(l["frames"], l["fps"])
        with wave.open(l["master"], "rb") as w:
            left = want
            while left:
                b = w.readframes(min(left, 1 << 16))
                if not b:
                    break
                sink.write(b)
                left -= len(b) // BYTES
        if left:
            sink.write(b"\0" * (left * BYTES))
        changed.append(want - l["samples"])
    return changed


def loudness(path):
    r = _run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-map", "0:a", "-af", "ebur128=peak=true", "-f", "null", "-"])
    tail = r.stderr[r.stderr.rindex("Summary:"):]
    num = lambda k: float(re.search(k + r":\s+(-?[\d.]+)", tail).group(1))   # noqa: E731
    return {"integratedLufs": num("I"), "rangeLu": num("LRA"), "truePeakDb": num("Peak")}


def course(ref, module, tmp):
    direct = os.path.isfile(ref)
    path = os.path.abspath(ref) if direct else os.path.join(course_dir(ref), "course.yaml")
    if not os.path.isfile(path):
        raise SystemExit(f"No course manifest: {path}")
    data = yaml.safe_load(open(path, encoding="utf-8")) or {}
    ids, problems = read_course(data, module)
    lessons = []
    if not problems:
        for lid in ids:
            l, bad = load_lesson(lid)
            problems.append(bad) if bad else lessons.append(l)
    if not problems:
        ref_l = lessons[0]
        for l in lessons[1:]:
            diff = [f"{k} {l['settings'][k]} (first lesson: {v})" for k, v in ref_l["settings"].items() if l["settings"][k] != v]
            if diff:
                problems.append(f"{l['id']}: other video settings than {ref_l['id']}: {', '.join(diff)}")
        problems += chapter_problems([(l["title"], l["frames"]) for l in lessons], ref_l["fps"])
    if problems:
        raise SystemExit(f"course {ref}: cannot join\n  " + "\n  ".join(problems))

    fps, total = lessons[0]["fps"], sum(l["frames"] for l in lessons)
    out_dir = os.path.join(os.path.dirname(path), "final")
    os.makedirs(os.path.join(out_dir, "youtube"), exist_ok=True)
    cid = data.get("id") or os.path.basename(os.path.dirname(path))
    stem = cid + (f"-m{module:02d}" if module is not None else "")
    used = [int(m.group(1)) for f in os.listdir(out_dir) if (m := re.match(re.escape(stem) + r"-v(\d+)\.", f))]
    base = f"{stem}-v{max(used, default=0) + 1}"

    # picture only, one file per lesson: the length of the lesson's mp4 also counts its AAC tail, which would push the next lesson back
    os.makedirs(tmp, exist_ok=True)
    listing = os.path.join(tmp, f"course-{os.getpid()}.txt")
    with open(listing, "w", encoding="utf-8", newline="\n") as f:
        for i, l in enumerate(lessons):
            v = os.path.join(tmp, f"course-{os.getpid()}-{i:03d}.mp4")
            _run(["ffmpeg", "-v", "error", "-nostdin", "-y", "-i", l["video"], "-map", "0:v:0", "-c", "copy", "-an", v])
            f.write("file '" + v.replace("\\", "/") + "'\n")
    mp4 = os.path.join(out_dir, f"{base}.mp4")
    err_path = os.path.join(tmp, f"course-{os.getpid()}.log")
    with open(err_path, "wb") as err:
        p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", listing, "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "pipe:0",
                              "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", mp4], stdin=subprocess.PIPE, stderr=err)
        try:
            changed = feed_masters(lessons, p.stdin)
            p.stdin.close()
        except OSError:      # ffmpeg stopped: its own message is in the log
            changed = []
        code = p.wait()
    if code:
        raise SystemExit("ffmpeg failed while joining:\n" + open(err_path, encoding="utf-8", errors="replace").read()[-1500:])
    got = probe_video(mp4)[1]
    if got != total:
        raise SystemExit(f"the joined video has {got} frames, the lessons have {total}: {mp4}")

    write = lambda rel, text: open(os.path.join(out_dir, rel), "w", encoding="utf-8", newline="\n").write(text)   # noqa: E731
    write(f"youtube/captions-{base}.en.srt", join_srt([(open(l["srt"], encoding="utf-8").read(), l["frames"]) for l in lessons], fps))
    lines = chapter_lines([(l["title"], l["frames"]) for l in lessons], fps)
    write(f"chapters-{base}.txt", "\n".join(lines) + "\n")
    loud = loudness(mp4)
    warnings = [w for l in lessons for w in l["warn"]]
    write(f"manifest-{base}.json", json.dumps({
        "course": cid, "module": module, "title": data["title"], "createdBy": "tools/lib/course_cmd.py", "createdAt": datetime.datetime.now().isoformat(timespec="seconds"),
        "files": {"video": f"{base}.mp4", "srt": f"youtube/captions-{base}.en.srt", "chapters": f"chapters-{base}.txt"},
        "fps": fps, "totalFrames": total, "durationS": round(total / fps, 3), "videoSettings": lessons[0]["settings"], "loudness": loud, "warnings": warnings,
        "lessons": [{"id": l["id"], "version": l["version"], "title": l["title"], "startFrame": s, "frames": l["frames"], "audioSamplesAdded": c} for l, s, c in zip(lessons, starts([l["frames"] for l in lessons]), changed)],
    }, indent=1, ensure_ascii=False) + "\n")
    print(f"joined {len(lessons)} lesson(s), {total} frames, {yt_time(total / fps)} -> {mp4}")
    print("\n".join(f"  {x}" for x in lines))
    print(f"loudness (measured, not changed): {loud['integratedLufs']} LUFS, range {loud['rangeLu']} LU, true peak {loud['truePeakDb']} dBTP")
    for w in warnings:
        print(f"  WARN {w}")
    return mp4
