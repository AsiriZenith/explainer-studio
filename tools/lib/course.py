"""Time arithmetic of `studio course` (TASK-A01). Pure functions, no files, no ffmpeg. All positions are whole FRAMES; milliseconds and
samples are derived from the frame number each time, so nothing adds up over a six-hour course."""
import re

SR = 48000
CHAPTERS_MAX_CHARS = 4000     # YouTube's description limit is 5,000: leave room for the text above the list
CHAPTER_MIN_S = 10


def starts(frames):
    """first frame of every part"""
    out, at = [], 0
    for n in frames:
        out.append(at)
        at += n
    return out


def frame_to_ms(frame, fps):
    return round(frame * 1000 / fps)


def frame_to_sample(frame, fps, sr=SR):
    """exact: a frame is a whole number of samples at 48 kHz for 24, 25, 30, 50 and 60 fps"""
    if frame * sr % fps:
        raise ValueError(f"{fps} fps does not divide {sr} Hz")
    return frame * sr // fps


def yt_time(seconds):
    """m:ss, and h:mm:ss from the first hour on"""
    s = int(seconds)
    h, m, x = s // 3600, s // 60 % 60, s % 60
    return f"{h}:{m:02d}:{x:02d}" if h else f"{m}:{x:02d}"


def srt_time(ms):
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


_TIME = re.compile(r"(\d+):(\d\d):(\d\d)[,.](\d{3})\s*-->\s*(\d+):(\d\d):(\d\d)[,.](\d{3})")


def parse_srt(text):
    """[(start ms, end ms, text)]"""
    out = []
    for block in re.split(r"\n\s*\n", text.replace("\r\n", "\n").lstrip("\ufeff").strip()):
        lines = block.split("\n")
        i = next((k for k, l in enumerate(lines) if _TIME.search(l)), None)
        if i is None:
            if block.strip():
                raise ValueError(f"not a caption: {block[:60]!r}")
            continue
        g = [int(x) for x in _TIME.search(lines[i]).groups()]
        ms = lambda h, m, s, k: ((h * 60 + m) * 60 + s) * 1000 + k   # noqa: E731
        out.append((ms(*g[:4]), ms(*g[4:]), "\n".join(lines[i + 1:]).strip()))
    return out


def join_srt(parts, fps):
    """parts: [(srt text, frames)] -> one srt. A caption never runs past the end of its own lesson."""
    cues, at = [], 0
    for text, frames in parts:
        a, end = frame_to_ms(at, fps), frame_to_ms(at + frames, fps)
        for s, e, t in parse_srt(text):
            if a + s >= end:
                raise ValueError(f"caption at {srt_time(s)} starts after the end of its lesson: {t[:40]!r}")
            cues.append((a + s, min(a + e, end), t))
        at += frames
    return "\n".join(f"{i + 1}\n{srt_time(s)} --> {srt_time(e)}\n{t}\n" for i, (s, e, t) in enumerate(cues))


def chapter_lines(lessons, fps):
    """lessons: [(title, frames)] -> 'time title' lines"""
    return [f"{yt_time(at / fps)} {title}" for (title, _), at in zip(lessons, starts([n for _, n in lessons]))]


def chapter_problems(lessons, fps):
    out = [f'"{t}" is {n / fps:.1f} s, a YouTube chapter needs at least {CHAPTER_MIN_S} s' for t, n in lessons if n < CHAPTER_MIN_S * fps]
    lines = chapter_lines(lessons, fps)
    if not lines or not lines[0].startswith("0:00 "):
        out.append("the first chapter does not start at 0:00")
    size = len("\n".join(lines))
    if size >= CHAPTERS_MAX_CHARS:
        out.append(f"the chapter list is {size} characters, it must stay under {CHAPTERS_MAX_CHARS}: shorten the titles")
    return out


def read_course(course, module=None):
    """course.yaml (parsed) -> (lesson ids in play order, problems)"""
    out, ids, seen = [], [], set()
    if not course.get("title"):
        out.append("title is missing")
    mods = course.get("modules") or []
    if not mods:
        out.append("modules is missing")
    nums = [m.get("number") for m in mods]
    if len(set(nums)) != len(nums):
        out.append("two modules have the same number")
    for m in mods:
        if not isinstance(m.get("number"), int) or not m.get("title"):
            out.append(f"a module needs number and title: {m}")
            continue
        for lid in m.get("lessons") or []:
            if lid in seen:
                out.append(f"lesson {lid} is listed twice")
            seen.add(lid)
            hit = re.match(r"^claude-course-(\d\d)-", str(lid))
            if hit and int(hit.group(1)) != m["number"]:
                out.append(f"lesson {lid} is listed in module {m['number']}")
            if module is None or m["number"] == module:
                ids.append(lid)
    if module is not None and module not in nums:
        out.append(f"there is no module {module}")
    elif not ids and not out:
        out.append("no lessons listed")
    return ids, out
