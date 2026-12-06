"""One command: narration.txt -> timing.json -> sims (sim.json, sim2.json) -> scenarios.json -> storyboard docs.

  python regen.py                       # real run on the default episode (<episodes dir>/ep01-load-balancer)
  python regen.py --episode-dir P       # real run on the episode folder P (sources in P/legacy, docs into P)
  python regen.py --data D --episode E  # dry run: fixtures into D, docs into E (E must contain storyboard/);
                                          sources (narration.txt, frags.md, vo.json) still come from the episode dir
  python regen.py --timing T ...        # skip timing.py and use an existing timing.json (e.g. a re-timed copy
                                          from real VO); it is copied into the data dir first
  python regen.py --scratch             # ignore vo.json: pure scratch word rule (12 f/word)

VO: if vo.json lists voiced scenes (and --timing is not given), timing.py writes timing.scratch.json and
vo_timing.py re-fits those scenes to their WAVs -> timing.json (stdout saved as timing.vo.out).

Stops at the first failing step (e.g. a STORY CHECK in a sim) without writing the docs.
"""
import argparse, os, shutil, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))          # code folder (the sub-scripts live here)
sys.path.insert(0, os.path.join(HERE, "..", "lib"))
from episodes_dir import episode_dir
ap = argparse.ArgumentParser()
ap.add_argument("--episode-dir", help="episode folder (default: EXPLAINER_EPISODES_DIR/ep01-load-balancer)")
ap.add_argument("--data", help="folder for timing.json, sim*.json and *.out (default <episode-dir>/legacy)")
ap.add_argument("--episode", help="folder the storyboard docs are written into (default <episode-dir>)")
ap.add_argument("--timing", help="use this timing.json instead of running timing.py")
ap.add_argument("--scratch", action="store_true", help="ignore vo.json")
a = ap.parse_args()
EP = episode_dir(a.episode_dir)
os.environ["EXPLAINER_EPISODE_DIR"] = EP                    # sub-scripts resolve their source files from here
SRC = os.path.join(EP, "legacy")                            # hand-edited sources: narration.txt, frags.md, vo.json
a.data = a.data or SRC
a.episode = a.episode or EP
os.makedirs(a.data, exist_ok=True)
T = os.path.join(a.data, "timing.json")


def run(script, *args, out=None):
    r = subprocess.run([sys.executable, os.path.join(HERE, script), *args], capture_output=True,
                       text=True, encoding="utf-8", env={**os.environ, "PYTHONIOENCODING": "utf-8"})
    if r.returncode:
        sys.exit(f"{script} failed:\n{r.stdout}{r.stderr}")
    if out:
        open(os.path.join(a.data, out), "w", encoding="utf-8", newline="\n").write(r.stdout)
    return r.stdout


if a.timing:
    if os.path.abspath(a.timing) != os.path.abspath(T):
        shutil.copyfile(a.timing, T)
else:
    import json
    VO = os.path.join(SRC, "vo.json")
    vo = None if a.scratch or not os.path.exists(VO) else json.load(open(VO, encoding="utf-8"))
    if vo and vo.get("scenes"):
        S = os.path.join(a.data, "timing.scratch.json")
        run("timing.py", os.path.join(SRC, "narration.txt"), S, out="timing.out")
        # vo.json scene -> {"wav": path relative to the episode folder, "serve": path the studio serves it at (scenarios.json vo.file)}
        run("vo_timing.py", "--mode", vo.get("mode", "pauses"), "--base", S, "--out", T,
            *[f"{sid}={os.path.join(EP, v['wav'])}::{v['serve']}" for sid, v in vo["scenes"].items()], out="timing.vo.out")
        print(f"VO re-fit ({vo.get('mode', 'pauses')}): {', '.join(vo['scenes'])} -> timing.json")
    else:
        run("timing.py", os.path.join(SRC, "narration.txt"), T, out="timing.out")
run("sim.py", T, os.path.join(a.data, "sim.json"), out="sim.out")
run("sim2.py", T, os.path.join(a.data, "sim2.json"), out="sim2.out")
print(run("scenarios.py", T, os.path.join(a.data, "sim.json"), os.path.join(a.data, "sim2.json"),
          os.path.join(a.data, "scenarios.json")).strip())
print(run("gen.py", a.episode, a.data).strip())
