"""`studio clean-lesson <id> [--yes]` (TASK-A04): remove what can be made again after a lesson is final (about 1 GB).

Without --yes it only lists. The rule is a list of what MAY go (`candidates`); everything else stays, so a new kind of file is safe by itself.
It refuses a lesson without a final, every id that is not a course lesson, and while another studio command runs."""
import os, re, shutil, subprocess

from episodes_dir import ID_HELP, LESSON_ID, REPO, find_episode

TMP = os.path.join(REPO, ".cache", "tmp")
STILLS = [("renders", "review", "all-scenes"), ("renders", "review", "stills"), ("renders", "qa", "stills"), ("renders", "qa-draft", "stills")]
SHEETS = [(("renders", "review"), re.compile(r"^(sheet|phone)-\d{2}\.jpg$")), (("renders", "qa"), re.compile(r"^sheet-.+\.png$")), (("renders", "qa-draft"), re.compile(r"^sheet-.+\.png$"))]


def candidates(ed):
    """-> [(path, what)] that exist, and nothing else"""
    lid, out = os.path.basename(ed), []

    def add(what, *parts):
        p = os.path.join(ed, *parts)
        if os.path.lexists(p):
            out.append((p, what))

    def files(what, folder, rule):
        d = os.path.join(ed, *folder)
        for f in sorted(os.listdir(d)) if os.path.isdir(d) else []:
            if rule.match(f) and os.path.isfile(os.path.join(d, f)):
                out.append((os.path.join(d, f), what))
    add("bundle", "build", "bundle")
    add("staged files", "build", "public")
    add("draft sound", "renders", "audio-draft")
    files("sound stem", ("renders", "audio"), re.compile(r"^stem-[a-z]+\.wav$"))
    # the full name, so that the video of a lesson ABOUT drafts (claude-course-05-01-draft-mode.mp4) is not taken for a draft
    files("draft video", ("renders",), re.compile(rf"^{re.escape(lid)}(-S\d\d(\+S\d\d)*)?-draft(-v\d+)?\.mp4$"))
    add("draft scenes", "renders", "scenes-draft")
    for parts in STILLS:
        add("stills", *parts)
    for folder, rule in SHEETS:
        files("sheet of stills", folder, rule)
    return out


def size(p):
    if not os.path.isdir(p):
        return os.path.getsize(p)
    return sum(os.path.getsize(os.path.join(r, f)) for r, _, fs in os.walk(p) for f in fs)


def program(pid):
    """name of the running program with this number, '' when there is none"""
    if os.name != "nt":
        try:
            os.kill(pid, 0)
            return "python"
        except OSError:
            return ""
    r = subprocess.run(["tasklist", "/FI", f"PID eq {pid}", "/FO", "CSV", "/NH"], capture_output=True, text=True, errors="replace")
    m = re.match(r'\s*"([^"]+)"', r.stdout)
    return m.group(1).lower() if m else ""


def running(tmp=TMP, own=None):
    """other studio commands that run now: each one has its folder .cache/tmp/py-<pid> or node-<pid> while it lives (a folder left by a crash has no such program)"""
    own = own or os.path.basename(os.environ.get("STUDIO_TMP", ""))
    out = []
    for d in sorted(os.listdir(tmp)) if os.path.isdir(tmp) else []:
        m = re.match(r"^(py|node)-(\d+)$", d)
        if m and d != own and program(int(m.group(2))).startswith("python" if m.group(1) == "py" else "node"):
            out.append(d)
    return out


def check(lid):
    """-> the lesson folder, or stop with the reason"""
    if not LESSON_ID.match(lid):
        raise SystemExit(f"clean-lesson works on course lessons only (claude-course-…), not on {lid!r}.\n{ID_HELP}")
    ed = find_episode(lid)
    d = os.path.join(ed, "renders", "final")
    if not any(re.match(rf"^{re.escape(lid)}-v\d+\.mp4$", f) and os.path.getsize(os.path.join(d, f)) for f in (os.listdir(d) if os.path.isdir(d) else [])):
        raise SystemExit(f"{lid} has no final yet ({d}): nothing is removed")
    busy = running()
    if busy:
        raise SystemExit(f"another studio command is running ({', '.join(busy)}): run clean-lesson again when it is finished")
    return ed


def remove(p):
    if os.path.islink(p) or getattr(os.path, "isjunction", lambda _: False)(p):
        raise SystemExit(f"{p} is a link, not a folder: stopped here")
    shutil.rmtree(p) if os.path.isdir(p) else os.remove(p)


def run(lid, yes=False):
    ed = check(lid)
    found = [(p, what, size(p)) for p, what in candidates(ed)]
    for p, what, n in found:
        print(f"{n / 1e6:9.1f} MB  {what:16} {p}")
    total = sum(n for _, _, n in found)
    if not found:
        print(f"{lid}: nothing to remove")
    elif not yes:
        print(f"{total / 1e6:9.1f} MB in {len(found)} places. Nothing was removed. Add --yes to remove them.")
    else:
        for p, _, _ in found:
            remove(p)
        print(f"removed {total / 1e6:.1f} MB. Everything here can be made again.")
    return total
