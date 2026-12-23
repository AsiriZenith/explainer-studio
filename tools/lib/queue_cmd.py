"""`studio queue <lesson> <lesson> … --until draft|final` (TASK-A03): `make` for several lessons, strictly one after the other.

Made to run alone overnight: a lesson that fails, hangs (--max-minutes) or does not exist is written down and the next one starts; the log is written after
EVERY lesson, so a power cut loses nothing; the PC does not go to sleep while it runs; a second queue refuses to start. Running the same command again is
cheap: finished steps are cached. The full output of each lesson is in .cache/queue/<lesson>.log."""
import json, os, re, shutil, subprocess, sys, time

from episodes_dir import course_dir, episodes_root, find_episode

REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
WORK = os.path.join(REPO, ".cache", "queue")
MIN_FREE_GB = 5


def fmt(sec):
    sec = int(round(sec))
    return f"{sec // 3600}:{sec % 3600 // 60:02d}:{sec % 60:02d}" if sec >= 3600 else f"{sec // 60}:{sec % 60:02d}"


def reason(text):
    """one line for the table: what `make` said, else the last line that says anything"""
    lines = [re.sub(r"\x1b\[[0-9;]*m", "", l).strip() for l in text.splitlines()]
    stop = [l for l in lines if l.startswith("STOPPED at")]
    keep = stop or [l for l in lines if l and not l.startswith(("Rendered ", "Encoded ", "at ", "make log"))]
    return (keep[-1] if keep else "no output")[:220].replace("|", "/")


def video_length(ed, until, since):
    """length of the video this run made or confirmed (s), from the render's own record"""
    p = os.path.join(ed, "renders", "last-render.json" if until == "final" else "last-render-draft.json")
    try:
        d = json.load(open(p, encoding="utf-8"))
        return d["frames"] / 30, d.get("video", "")
    except (OSError, ValueError, KeyError):
        return None, ""


def make_one(lesson, until, max_s, command=None):
    """-> (exit code or None when stopped after max_s, output). `command` is for the tests."""
    os.makedirs(WORK, exist_ok=True)
    log = os.path.join(WORK, lesson + ".log")
    cmd = command or [sys.executable, "-X", "utf8", os.path.join(REPO, "tools", "studio.py"), "make", lesson, "--until", until]
    with open(log, "wb") as f:
        p = subprocess.Popen(cmd, stdout=f, stderr=subprocess.STDOUT, stdin=subprocess.DEVNULL, cwd=REPO, env={**os.environ, "PYTHONUTF8": "1"})
        try:
            code = p.wait(timeout=max_s)
        except BaseException as e:      # too long, or Ctrl+C: stop this lesson's programs (make, node, browser, ffmpeg) and nothing else
            if os.name == "nt":
                subprocess.run(["taskkill", "/T", "/F", "/PID", str(p.pid)], capture_output=True)
            else:
                p.kill()
            p.wait()
            if not isinstance(e, subprocess.TimeoutExpired):
                raise
            code = None
    return code, open(log, encoding="utf-8", errors="replace").read()


def table(rows, until):
    return "\n".join([f"| lesson | --until {until} | length | took | note |", "|---|---|---|---|---|"] + [f"| {r['id']} | {r['result']} | {r['length']} | {r['took']} | {r['note']} |" for r in rows])


def write_log(path, start, rows, planned, until, done):
    """this run's entry on top of the older ones; called after every lesson, it replaces its own entry"""
    head, title = f"## {start} ", "# Queue log (newest first)\n\n"
    old = open(path, encoding="utf-8").read() if os.path.isfile(path) else title
    body = old[len(title):] if old.startswith(title) else old
    if body.startswith(head):
        nxt = body.find("\n## ", 1)
        body = body[nxt + 1:] if nxt >= 0 else ""
    ok = sum(r["result"] == "ok" for r in rows)
    state = f"{ok} of {planned} ok" + ("" if done else f", {planned - len(rows)} not reached (running or interrupted)")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp = path + ".new"
    with open(tmp, "w", encoding="utf-8", newline="\n") as f:
        f.write(title + f"{head}— until {until} — {state}\n\n{table(rows, until)}\n\n" + body)
    os.replace(tmp, path)


def keep_awake(on):
    """Windows only: no automatic sleep while the queue runs (the screen may turn off)"""
    if os.name == "nt":
        import ctypes
        ctypes.windll.kernel32.SetThreadExecutionState(0x80000000 | (0x00000001 if on else 0))


def single():
    """an open, locked file: a second queue cannot get it; Windows frees it when this program ends, however it ends"""
    os.makedirs(WORK, exist_ok=True)
    f = open(os.path.join(WORK, "lock"), "a+")
    try:
        if os.name == "nt":
            import msvcrt
            f.seek(0)
            msvcrt.locking(f.fileno(), msvcrt.LK_NBLCK, 1)
        else:
            import fcntl
            fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except OSError:
        f.close()
        raise SystemExit("another queue is running in this folder: only one render at a time on this PC")
    return f


def run(lessons, until, course, max_minutes, runner=make_one):
    if len(set(lessons)) != len(lessons):
        raise SystemExit("a lesson is listed twice")
    path = os.path.join(course_dir(course), "queue-log.md")
    lock = single()
    start, rows, done = time.strftime("%Y-%m-%d %H:%M:%S"), [], False
    keep_awake(True)
    try:
        for i, lid in enumerate(lessons):
            t0 = time.time()
            print(f"[{i + 1}/{len(lessons)}] {time.strftime('%H:%M')} {lid} …", flush=True)
            row = {"id": lid, "result": "FAILED", "length": "–", "note": ""}
            free = shutil.disk_usage(episodes_root()).free / 1e9
            try:
                ed = find_episode(lid)
                if not os.path.isfile(os.path.join(ed, "episode.yaml")):
                    row["note"] = f"no episode.yaml in {ed}"
                elif free < MIN_FREE_GB:
                    row["note"] = f"only {free:.1f} GB free on the disk, a lesson needs up to {MIN_FREE_GB}"
                else:
                    code, out = runner(lid, until, max_minutes * 60)
                    if code == 0:
                        sec, video = video_length(ed, until, t0)
                        row.update(result="ok", length=fmt(sec) if sec else "–", note=video)
                    else:
                        row["note"] = f"stopped after {max_minutes} minutes: {reason(out)}" if code is None else reason(out)
            except SystemExit as e:     # no such lesson, or its folder is in the wrong place
                row["note"] = str(e)[:220].replace("|", "/").replace("\n", " ")
            except Exception as e:      # noqa: BLE001  one lesson may never end the night
                row["note"] = f"{type(e).__name__}: {e}"[:220].replace("|", "/").replace("\n", " ")
            row["took"] = fmt(time.time() - t0)
            rows.append(row)
            print(f"      {row['result']}  length {row['length']}  took {row['took']}  {row['note']}", flush=True)
            done = len(rows) == len(lessons)
            write_log(path, start, rows, len(lessons), until, done)
    finally:
        keep_awake(False)
        lock.close()
    print("\n" + table(rows, until) + f"\n\nlog: {path}")
    return 0 if all(r["result"] == "ok" for r in rows) else 1
