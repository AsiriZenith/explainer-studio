"""Re-time test: scale one scene's beat frames (and its length) in a COPY of timing.json, regenerate
everything into a temp folder, and check that every timing-derived number moved.

  python retime_test.py [scene=S08] [factor=1.15] [out-dir]

The real docs and fixtures are never touched. The episode docs generated from the current
timing.json (also into the temp folder) are the baseline, so the test works before or after a real run.
Checks:
  1. the scaled scene's file keeps NO number that should have moved: old beat frames, old scene
     length, old episode times and every number in its sim rows/facts (sim-derived constants such as
     service times are allowed to stay);
  2. scenes before it are byte-identical; scenes after it change only in episode-time cells;
  3. script.md / README.md totals move by the same delta.
Exit code 1 on failure.
"""
import json, os, re, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))          # code folder
sys.path.insert(0, os.path.join(HERE, "..", "lib"))
from episodes_dir import legacy_dir
DATA_SRC = legacy_dir()                                      # <episode>/legacy
SID = sys.argv[1] if len(sys.argv) > 1 else "S08"
FACTOR = float(sys.argv[2]) if len(sys.argv) > 2 else 1.15
OUT = sys.argv[3] if len(sys.argv) > 3 else tempfile.mkdtemp(prefix="retime-")


def regen(data, episode, timing):
    os.makedirs(os.path.join(episode, "storyboard"), exist_ok=True)
    r = subprocess.run([sys.executable, os.path.join(HERE, "regen.py"), "--data", data, "--episode", episode, "--timing", timing],
                       capture_output=True, text=True, encoding="utf-8")
    if r.returncode:
        sys.exit(f"regen failed:\n{r.stdout}{r.stderr}")


def tc(f):
    s = f / 30
    return f"{int(s // 60)}:{s % 60:04.1f}"


base = json.load(open(os.path.join(DATA_SRC, "timing.json"), encoding="utf-8"))
scaled = json.loads(json.dumps(base))
for s in scaled:
    if s["id"] == SID:
        for b in s["beats"]:
            b["frame"] = round(b["frame"] * FACTOR)
        s["wordFrames"] = [round(f * FACTOR) for f in s.get("wordFrames", [])]
        s["frames"] = round(s["frames"] * FACTOR)
t = 0
for s in scaled:
    s["start"] = t; t += s["frames"]; s["end"] = t
os.makedirs(OUT, exist_ok=True)
json.dump(scaled, open(os.path.join(OUT, "timing.scaled.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
regen(os.path.join(OUT, "base-data"), os.path.join(OUT, "base"), os.path.join(DATA_SRC, "timing.json"))
regen(os.path.join(OUT, "test-data"), os.path.join(OUT, "test"), os.path.join(OUT, "timing.scaled.json"))

ok = True
bs = {s["id"]: s for s in base}; ts = {s["id"]: s for s in scaled}
delta = ts[SID]["frames"] - bs[SID]["frames"]
print(f"{SID} x{FACTOR}: {bs[SID]['frames']}f -> {ts[SID]['frames']}f (delta {delta:+d}f); runtime {tc(base[-1]['end'])} -> {tc(scaled[-1]['end'])}")
print("beats:", ", ".join(f"{a['id']} {a['frame']}->{b['frame']}" for a, b in zip(bs[SID]["beats"], ts[SID]["beats"])))

# 1. stale numbers in the scaled scene
sims = {}
for d in ("base-data", "test-data"):
    sims[d] = {}
    for f in ("sim.json", "sim2.json"):
        sims[d].update(json.load(open(os.path.join(OUT, d, f), encoding="utf-8")))


def nums(o):
    if isinstance(o, bool): return set()
    if isinstance(o, int): return {o}
    if isinstance(o, dict): return set().union(*map(nums, o.values())) if o else set()
    if isinstance(o, list): return set().union(*map(nums, o)) if o else set()
    if isinstance(o, str): return {int(x) for x in re.findall(r"\d+", o)}
    return set()


should_move = {b["frame"] for b in bs[SID]["beats"]} | {bs[SID]["frames"]}
if SID in sims["base-data"]:
    old, new = sims["base-data"][SID], sims["test-data"][SID]
    unchanged_facts = {v for k, v in old.get("facts", {}).items() if isinstance(v, int) and new["facts"].get(k) == v}
    should_move |= {n for n in nums(old.get("rows", [])) | nums(old.get("facts", {})) if n >= 15} - unchanged_facts
old_times = {tc(bs[SID]["start"] + b["frame"]) for b in bs[SID]["beats"]} | {tc(bs[SID]["start"]), tc(bs[SID]["end"])}
fname = next(f for f in os.listdir(os.path.join(OUT, "test", "storyboard")) if f.startswith(SID))
new_txt = open(os.path.join(OUT, "test", "storyboard", fname), encoding="utf-8").read()
# the scratch-rule clause "lead Nf + W words × 12f + tail Nf = **Ff**" holds source-header values (lead/tail), not beats
scan_txt = re.sub(r"lead \d+f \+ .*?= \*\*\d+f\*\*", "", new_txt)
new_nums = {int(x) for x in re.findall(r"(?<![\d.:])\d+(?![\d.:])", scan_txt)}
new_now = {n for n in should_move if n in new_nums}
# a number that is ALSO a legitimately new value (e.g. a new start that equals an old done) is not stale
legit = {b["frame"] for b in ts[SID]["beats"]} | {ts[SID]["frames"]} | (nums(sims["test-data"].get(SID, {})))
stale = sorted(new_now - legit)
stale_t = sorted(x for x in old_times if x in new_txt and x not in {tc(ts[SID]["start"] + b["frame"]) for b in ts[SID]["beats"]} | {tc(ts[SID]["start"]), tc(ts[SID]["end"])})
print(f"check 1 ({fname}): {len(should_move)} old timing/sim numbers must move; stale left: {stale or 'none'}; stale episode times: {stale_t or 'none'}")
if new_now - set(stale):
    print("   (old values that reappear only as genuine new values:", sorted(new_now - set(stale)), ")")
ok &= not stale and not stale_t

# 2. other scene files
TIME = re.compile(r"\d+:\d\d\.\d")
for f in sorted(os.listdir(os.path.join(OUT, "base", "storyboard"))):
    a = open(os.path.join(OUT, "base", "storyboard", f), encoding="utf-8").read()
    b = open(os.path.join(OUT, "test", "storyboard", f), encoding="utf-8").read()
    sid = f[:3]
    if f.startswith(SID) or a == b:
        status = "changed (scaled scene)" if a != b else "identical"
    elif f == "README.md" or (f == "S02-intro.md" and re.sub(r"runtime: '[\d:]+'", "", a) == re.sub(r"runtime: '[\d:]+'", "", b)):
        status = "changed (runtime / index)"
    elif sid in ts and sid > SID and TIME.sub("T", a) == TIME.sub("T", b):
        status = "episode times only"
    else:
        status = "UNEXPECTED CHANGE"; ok = False
    print(f"   {f:<28} {status}")

# 3. totals
for f in (os.path.join("legacy", "script.md"), os.path.join("storyboard", "README.md")):
    b = open(os.path.join(OUT, "test", f), encoding="utf-8").read()
    has = f"{scaled[-1]['end']} frames" in b
    print(f"check 3 {f}: total {scaled[-1]['end']} frames present: {has}")
    ok &= has
print("RESULT:", "PASS" if ok else "FAIL", "· output in", OUT)
sys.exit(0 if ok else 1)
