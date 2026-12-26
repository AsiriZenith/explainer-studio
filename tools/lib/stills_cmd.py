"""`studio stills <lesson>` (TASK-A03): build, draw full-size stills of every beat (tools/studio/stills.mjs), then the contact sheets. No render, no sound."""
import json, os, re, subprocess

from PIL import Image, ImageDraw

STILL = re.compile(r"^(S\d{2})-(\d{4,})\.png$")


def sheets(files, starts, out_dir, prefix, cols, per_sheet, width, size=(1920, 1080)):
    """contact sheets of `files` (sorted). Every picture has its scene, frame and time in the video above it, never on it. -> list of paths"""
    for f in os.listdir(out_dir):
        if re.fullmatch(prefix + r"-\d{2}\.jpg", f):
            os.remove(os.path.join(out_dir, f))
    out, h, gap, head = [], width * size[1] // size[0], 10, 22
    for s in range(0, len(files), per_sheet):
        part = files[s:s + per_sheet]
        rows = -(-len(part) // cols)
        im = Image.new("RGB", ((width + gap) * cols + gap, (h + head + gap) * rows + gap), "#3a3f47")
        d = ImageDraw.Draw(im)
        for i, p in enumerate(part):
            x, y = gap + (i % cols) * (width + gap), gap + (i // cols) * (h + head + gap)
            sid, frame = STILL.match(os.path.basename(p)).groups()
            sec = (starts.get(sid, 0) + int(frame)) / 30
            d.text((x, y + 4), f"{sid}  frame {int(frame)}  {int(sec // 60)}:{int(sec % 60):02d}", fill="#ffffff")
            im.paste(Image.open(p).convert("RGB").resize((width, h), Image.LANCZOS), (x, y + head))
        dst = os.path.join(out_dir, f"{prefix}-{len(out) + 1:02d}.jpg")
        im.save(dst, quality=92)
        out.append(dst)
    return out


def run(studio, a):
    ed = studio.episode_dir(a.episode)
    eid = os.path.basename(ed)
    if not a.no_build:      # the cached chain up to scenes.json: new words, voice or storyboard are in the pictures
        code, lines = studio._tool_run(["make", eid, "--until", "build", "--no-review"], quiet=True)
        if code:
            raise SystemExit("stills: the build failed: " + studio._fail_text(lines, 3))
    r = subprocess.run(["node", os.path.join(studio.HERE, "studio", "stills.mjs"), eid, *(["--scenes", a.scenes] if a.scenes else [])], cwd=os.path.join(studio.HERE, ".."))
    if r.returncode:
        raise SystemExit(r.returncode)
    review = os.path.join(ed, "renders", "review")
    data = json.load(open(os.path.join(ed, "build", "scenes.json"), encoding="utf-8"))
    order = {s["id"]: i for i, s in enumerate(data["scenes"])}
    d = os.path.join(review, "all-scenes")
    files = sorted((os.path.join(d, f) for f in os.listdir(d) if (m := STILL.match(f)) and m.group(1) in order), key=lambda p: (order[os.path.basename(p)[:3]], p))
    starts = {s["id"]: s["start"] for s in data["scenes"]}
    size = (data["episode"]["width"], data["episode"]["height"])
    tall = size[1] > size[0]        # a vertical short: half size on the sheets, and 360 px wide on the phone sheets
    big = sheets(files, starts, review, "sheet", *((4, 8, 540) if tall else (2, 6, 960)), size)
    small = sheets(files, starts, review, "phone", *((5, 10, 360) if tall else (4, 12, 400)), size)
    print(f"{len(files)} stills on {len(big)} sheets (sheet-NN.jpg) and {len(small)} phone-size sheets (phone-NN.jpg) in {review}")
