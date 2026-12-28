"""Night run of the AI course: one Claude Code session per lesson, one after the other, until the end time or until you stop it.

Start: double-click START-NIGHT.cmd     Stop after the current lesson: double-click STOP-NIGHT.cmd
- Jobs come from docs/tasks/ai-course/night/queue.txt. The file is read again after every job, so jobs can be added while this runs.
- Usage limit reached: it waits for the reset and continues the SAME session.
- No internet, or the Claude service is down: it waits until the connection is back and continues the SAME session. This never counts as a failed try.
- Everything is remembered in .cache/night/state.json: starting again skips finished lessons and continues an unfinished one.
- Log for people: docs/tasks/ai-course/night/NIGHT-LOG.md. Full output: .cache/night/<job>.jsonl
"""
import argparse, ctypes, datetime as dt, json, os, queue, re, shutil, subprocess, sys, threading, time, urllib.error, urllib.request, uuid

REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
EPISODES = os.path.abspath(os.environ.get("EXPLAINER_EPISODES_DIR") or os.path.join(REPO, "..", "explainer-episodes"))
NIGHT = os.path.join(REPO, "docs", "tasks", "ai-course", "night")
WORK = os.path.join(REPO, ".cache", "night")
QUEUE, LOG, STOP = os.path.join(NIGHT, "queue.txt"), os.path.join(NIGHT, "NIGHT-LOG.md"), os.path.join(NIGHT, "STOP")
STATE = os.path.join(WORK, "state.json")
LIMIT = re.compile(r"(hit|reached|exceeded) (your|the) [\w\s-]*limit|usage limit|session limit|weekly limit|limit reached", re.I)
NETWORK = re.compile(r"connection error|unable to connect|connect(ion)? (refused|reset|timed out|closed|lost|dropped)|network|socket hang up|fetch failed|getaddrinfo"
                     r"|ENOTFOUND|EAI_AGAIN|ECONN\w+|ETIMEDOUT|EHOSTUNREACH|ENETUNREACH|request timed out|API Error: 5\d\d|overloaded|internal server error", re.I)
LOGIN = re.compile(r"failed to authenticate|OAuth (session|token)|not logged in|please run /login|invalid authentication", re.I)
ONLINE_URL = os.environ.get("NIGHT_ONLINE_URL", "https://api.anthropic.com/")
POLL_S = float(os.environ.get("NIGHT_POLL_S", "30"))
MIN_FREE_GB = 15
SILENCE_S = 75 * 60          # no sign of life for this long (and not waiting for a reset) = stuck
LAST_START_MIN = 40          # no new lesson when less time than this is left

CONTINUE = "Continue the job where you stopped. Check first what is already done. Do every step that is still missing, up to the finished draft and the short report."


def say(text):
    print(f"[{dt.datetime.now():%H:%M}] {text}", flush=True)


def branch():
    """the git branch of the studio folder; course jobs commit to it, so it has to be master (the short videos use their own branch)"""
    try:
        head = open(os.path.join(REPO, ".git", "HEAD"), encoding="utf-8").read().strip()
    except OSError:
        return "master"         # no plain .git folder: nothing to check
    return head.removeprefix("ref: refs/heads/")


def online():
    """any answer from the server, also an error page, means that the connection works"""
    try:
        urllib.request.urlopen(ONLINE_URL, timeout=15).close()
    except urllib.error.HTTPError:
        pass
    except Exception:       # no name, no route, timeout, broken connection
        return False
    return True


def wait_online(state, deadline):
    """-> True: go on, False: stopped by you or the end time is over"""
    start = time.time()
    say("the connection is down, waiting for it to come back")
    write_log(state, "no connection, waiting for it to come back")
    time.sleep(POLL_S)
    while not online():
        if os.path.exists(STOP) or time.time() > deadline:
            return False
        if time.time() - start > 60 * POLL_S:       # 30 minutes: maybe only this check is blocked, so let Claude Code try
            return True
        time.sleep(POLL_S)
    say(f"the connection is back after {(time.time() - start) / 60:.0f} min, continuing")
    write_log(state, "the connection is back, continuing")
    return True


def load():
    try:
        return json.load(open(STATE, encoding="utf-8"))
    except (OSError, ValueError):
        return {}


def save(state):
    tmp = STATE + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(state, f, indent=1)
    os.replace(tmp, STATE)


def jobs():
    """id | prompt | expected file (below the episodes folder)"""
    out = []
    for line in open(QUEUE, encoding="utf-8-sig"):
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        parts = [p.strip() for p in line.split("|")] + ["", ""]
        jid = parts[0]
        prompt = parts[1] or f"Read docs/tasks/ai-course/night/TASK-NIGHT.md and do it for exactly one lesson: {jid}"
        expect = parts[2] or f"ai/claude-course/{jid}/renders/{jid}-draft.mp4"
        out.append({"id": jid, "prompt": prompt, "expect": os.path.join(EPISODES, *expect.split("/"))})
    return out


def write_log(state, note):
    rows = [f"| {k} | {v.get('status', '')} | {v.get('started', '')} | {v.get('ended', '')} | {v.get('note', '')} |" for k, v in state.items()]
    with open(LOG, "w", encoding="utf-8") as f:
        f.write("# Night log\n\n" + f"{dt.datetime.now():%Y-%m-%d %H:%M}: {note}\n\n| job | status | started | ended | note |\n|---|---|---|---|---|\n" + "\n".join(rows) + "\n")


def kill_tree(p):
    if os.name == "nt":
        subprocess.run(["taskkill", "/T", "/F", "/PID", str(p.pid)], capture_output=True)
    else:
        p.kill()
    p.wait()


def child_env():
    env = dict(os.environ)
    for k in ("ANTHROPIC_API_KEY", "ANTHROPIC_AUTH_TOKEN"):      # use the subscription, never paid API access
        env.pop(k, None)
    env.update(PYTHONUTF8="1", BASH_DEFAULT_TIMEOUT_MS="3600000", BASH_MAX_TIMEOUT_MS="7200000", CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS="0")
    return env


def session(claude, job, prompt, sid, resume):
    """run one Claude Code turn -> {"ok", "limit", "reset", "text"}"""
    cmd = [claude, "-p", "--model", "opus", "--effort", "high", "--permission-mode", "auto", "--permission-prompts", "none",
           "--add-dir", EPISODES, "--output-format", "stream-json", "--verbose",
           "--disallowedTools", "Bash(git push *)", "PowerShell(git push *)"]
    cmd += ["--resume", sid] if resume else ["--session-id", sid]
    p = subprocess.Popen(cmd, cwd=REPO, env=child_env(), stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding="utf-8", errors="replace")
    p.stdin.write(prompt)
    p.stdin.close()
    lines = queue.Queue()

    def pump():
        for l in p.stdout:
            lines.put(l)
        lines.put(None)
    threading.Thread(target=pump, daemon=True).start()

    out = {"ok": False, "limit": False, "reset": None, "text": ""}
    quiet_until = time.time() + SILENCE_S
    checked, was_down = time.time(), False
    other = []
    try:
        with open(os.path.join(WORK, job["id"] + ".jsonl"), "a", encoding="utf-8") as raw:
            while True:
                try:
                    line = lines.get(timeout=30)
                except queue.Empty:
                    if time.time() > quiet_until:
                        kill_tree(p)
                        out["text"] = "no sign of life after a network error, stopped" if was_down else "no sign of life, stopped"
                        return out
                    if time.time() - checked > 120:
                        checked = time.time()
                        if not online():
                            was_down = True
                        elif was_down and quiet_until - time.time() > 40 * 60:     # back again: a session that hangs is restarted sooner
                            quiet_until = time.time() + 40 * 60
                    continue
                if line is None:
                    break
                raw.write(line)
                raw.flush()
                quiet_until, was_down = time.time() + SILENCE_S, False
                try:
                    e = json.loads(line)
                except ValueError:
                    other.append(line.strip())
                    continue
                if not isinstance(e, dict):
                    continue
                kind = e.get("type")
                if kind == "system" and e.get("subtype") == "api_retry" and e.get("usage_limit"):
                    out["reset"] = e["usage_limit"].get("resets_at")
                    quiet_until = max(quiet_until, (out["reset"] or 0) + 20 * 60)
                    say(f"usage limit reached, waiting for the reset{when(out['reset'])}")
                elif kind == "rate_limit_event":
                    info = e.get("rate_limit_info") or {}
                    if info.get("status") == "rejected":
                        out["reset"] = info.get("resetsAt") or out["reset"]
                elif kind == "assistant" and not e.get("parent_tool_use_id"):
                    for b in (e.get("message") or {}).get("content") or []:
                        if isinstance(b, dict) and b.get("type") == "text" and b["text"].strip():
                            say("  " + b["text"].strip().splitlines()[0][:150])
                elif kind == "result":
                    out["text"] = str(e.get("result") or e.get("subtype") or "")
                    out["ok"] = not e.get("is_error")
                    out["limit"] = bool(e.get("is_error") and LIMIT.search(out["text"]))
        code = p.wait()
    except BaseException:
        kill_tree(p)
        raise
    if not out["text"]:
        out["text"] = " / ".join(other[-3:])[:300] or f"ended with code {code}"
        out["limit"] = bool(LIMIT.search(out["text"]))
        out["ok"] = False
    return out


def when(reset):
    return f" at {dt.datetime.fromtimestamp(reset):%a %H:%M}" if reset else ""


def finished(job, since):
    return os.path.isfile(job["expect"]) and os.path.getmtime(job["expect"]) >= since


def run_job(claude, job, state, deadline):
    """-> done | failed | paused"""
    s = state.setdefault(job["id"], {})
    resume = bool(s.get("sid"))
    if not resume:
        s.update(sid=str(uuid.uuid4()), since=time.time(), started=f"{dt.datetime.now():%d %b %H:%M}")
    s.update(status="running", note="", ended="")
    save(state)
    write_log(state, f"working on {job['id']}")
    prompt, tries, outages = (CONTINUE if resume else job["prompt"]), 0, 0
    while True:
        r = session(claude, job, prompt, s["sid"], resume)
        if resume and not r["ok"] and "No conversation found" in r["text"]:      # the first start never got as far as a session
            s["sid"], resume, prompt = str(uuid.uuid4()), False, job["prompt"]
            save(state)
            tries += 1
            if tries <= 3:
                continue
        if finished(job, s["since"]) and not r["limit"] and r["ok"]:
            s.update(status="done", ended=f"{dt.datetime.now():%d %b %H:%M}", note="draft ready")
            return "done"
        if r["limit"]:
            wake = (r["reset"] or time.time() + 10 * 60) + 90
            if wake > deadline:
                s.update(status="paused", note=f"usage limit{when(r['reset'])}, continues at the next start")
                return "paused"
            say(f"usage limit reached, waiting until {dt.datetime.fromtimestamp(wake):%a %H:%M}")
            write_log(state, f"waiting for the usage limit, until {dt.datetime.fromtimestamp(wake):%H:%M}")
            while time.time() < wake:
                if os.path.exists(STOP):
                    s.update(status="paused", note="stopped by you while waiting for the limit")
                    return "paused"
                time.sleep(min(20, max(1, wake - time.time())))
        elif not r["ok"] and LOGIN.search(r["text"]):
            say("Claude Code is not signed in any more. Open a terminal, run  claude , type  /login , then start again.")
            s.update(status="paused", note="Claude Code needs a new sign-in (/login), continues at the next start")
            return "paused"
        elif not r["ok"] and outages < 40 and (NETWORK.search(r["text"]) or not online()):
            outages += 1
            if not wait_online(state, deadline):
                s.update(status="paused", note="no connection, continues at the next start")
                return "paused"
        else:
            tries += 1
            say(f"not finished yet (try {tries} of 3): {r['text'][:200]}")
            if tries >= 3:
                s.update(status="failed", ended=f"{dt.datetime.now():%d %b %H:%M}", note=r["text"][:160].replace("|", "/").replace("\n", " "))
                return "failed"
            time.sleep(60 if not r["ok"] else 5)
        prompt, resume = CONTINUE, True


def only_one():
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
        raise SystemExit("A night run is already going in another window.")
    return f


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--until", default="10:40", help="HH:MM, no new lesson after this time; the current one is finished. \"stop\" = no end time, until STOP-NIGHT.cmd")
    ap.add_argument("--again", action="store_true", help="used by START-NIGHT.cmd: go on only if the last run broke off by itself")
    a = ap.parse_args()
    if branch() != "master":
        if a.again:
            return
        raise SystemExit(f"Not started: explainer-studio is on the branch \"{branch()}\", the course is built on master.\n"
                         "Finish and commit the work on that branch first, then run  git switch master  and start again.")
    os.makedirs(WORK, exist_ok=True)
    lock = only_one()   # noqa: F841  (held until the end)
    claude = shutil.which("claude")
    if not claude:
        raise SystemExit("The command `claude` was not found. Open a new terminal, check `claude --version`, and start again.")
    now = dt.datetime.now()
    if a.until == "stop":       # no end time: until you stop it or the queue is empty
        end = now + dt.timedelta(days=60)
    else:
        h, m = map(int, a.until.split(":"))
        end = now.replace(hour=h, minute=m, second=0, microsecond=0)
    if a.again:
        try:
            last = open(LOG, encoding="utf-8").read()
        except OSError:
            last = ""
        normal = re.search(r"ended: (?!three jobs)", last)
        if normal or os.path.exists(STOP) or 0 <= (now - end).total_seconds() < 6 * 3600:
            return
        say("The last run broke off, so it starts again.")
        time.sleep(POLL_S)
        now = dt.datetime.now()
    if end <= now:
        end += dt.timedelta(days=1)
    deadline = end.timestamp()
    if os.path.exists(STOP):
        os.remove(STOP)
    if os.name == "nt":
        ctypes.windll.kernel32.SetThreadExecutionState(0x80000001)      # the PC does not go to sleep; the screen may
    ver = subprocess.run([claude, "--version"], capture_output=True, text=True, env=child_env()).stdout.strip()
    say(f"Claude Code {ver}. Runs until {'you stop it' if a.until == 'stop' else format(end, '%a %H:%M')}. To stop after the current lesson: STOP-NIGHT.cmd")
    state, bad, why = load(), 0, ""
    for v in state.values():        # lessons that only failed because of the connection or the sign-in get another chance
        if v.get("status") == "failed" and (NETWORK.search(v.get("note", "")) or LOGIN.search(v.get("note", ""))):
            v["status"] = "waiting"
    save(state)
    try:
        while True:
            state = load()
            todo = [j for j in jobs() if state.get(j["id"], {}).get("status") not in ("done", "failed")]
            if not todo:
                why = "all jobs are finished"
            elif os.path.exists(STOP):
                why = "stopped by you"
            elif branch() != "master":
                why = f"the folder is on the branch {branch()}, not on master"
            elif time.time() > deadline - LAST_START_MIN * 60:
                why = "end time reached"
            elif shutil.disk_usage(EPISODES).free < MIN_FREE_GB * 1e9:
                why = f"less than {MIN_FREE_GB} GB free on the disk"
            elif bad >= 3:
                why = "three jobs in a row failed, so something is wrong"
            if why:
                break
            job = todo[0]
            say(f"=== {job['id']} ===")
            res = run_job(claude, job, state, deadline)
            save(state)
            write_log(state, f"{job['id']}: {res}")
            say(f"=== {job['id']}: {res} ===")
            bad = bad + 1 if res == "failed" else 0
            if res == "paused":
                why = state[job["id"]]["note"]
                break
    except KeyboardInterrupt:
        why = "interrupted; the unfinished lesson continues at the next start"
    write_log(load(), "ended: " + why)
    say("Night run ended: " + why)


if __name__ == "__main__":
    main()
