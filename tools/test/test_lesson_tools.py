"""TASK-A03: `studio queue`, `studio stills` (sheets, frame choice), the lesson template and its voice rule"""
import contextlib, io, json, os, re, subprocess, sys, tempfile, time, unittest
from unittest import mock

import yaml

REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
sys.path.insert(0, os.path.join(REPO, "tools", "lib"))
import queue_cmd as Q  # noqa: E402
import stills_cmd as S  # noqa: E402
import voice as V  # noqa: E402

A, B, C = "claude-course-01-01-a", "claude-course-01-02-b", "claude-course-01-03-c"
HOME = os.path.join("ai", "claude-course")
LOG = os.path.join(HOME, "_full-course", "queue-log.md")


class Base(unittest.TestCase):
    def setUp(self):
        base = os.path.join(REPO, ".cache", "test-lesson-tools")
        os.makedirs(base, exist_ok=True)
        d = tempfile.TemporaryDirectory(dir=base)
        self.addCleanup(d.cleanup)
        self.root = d.name
        for p in (mock.patch.dict(os.environ, {"EXPLAINER_EPISODES_DIR": self.root}), mock.patch.object(Q, "WORK", os.path.join(self.root, "work"))):
            p.start()
            self.addCleanup(p.stop)


class Queue(Base):
    def lesson(self, lid):
        os.makedirs(os.path.join(self.root, HOME, lid, "renders"))
        open(os.path.join(self.root, HOME, lid, "episode.yaml"), "w").close()

    def go(self, ids, runner, **kw):
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            code = Q.run(ids, "draft", "claude-developer", 1, runner=runner)
        return code, out.getvalue(), open(os.path.join(self.root, LOG), encoding="utf-8").read()

    def test_a_failure_is_written_down_and_the_next_lesson_starts(self):
        for x in (A, C):
            self.lesson(x)
        ran = []

        def runner(lid, until, max_s):
            ran.append(lid)
            if lid == A:
                return 1, "== build\n\nSTOPPED at build (scene S03): S03: letter | too long\nFix that, then run the same command again"
            json.dump({"frames": 12019, "video": f"{lid}-draft.mp4"}, open(os.path.join(self.root, HOME, lid, "renders", "last-render-draft.json"), "w"))
            return 0, ""
        code, out, log = self.go([A, B, C], runner)
        self.assertEqual((code, ran), (1, [A, C]))
        self.assertIn(f"| {A} | FAILED | – | 0:00 | STOPPED at build (scene S03): S03: letter / too long |", log)
        self.assertIn(f"| {B} | FAILED | – | 0:00 | Episode folder not found: ", log)
        self.assertIn(f"| {C} | ok | 6:41 | 0:00 | {C}-draft.mp4 |", log)
        self.assertIn("1 of 3 ok", log)
        self.assertIn(f"| {C} | ok |", out)

    def test_the_log_is_there_after_every_lesson_and_keeps_older_runs(self):
        for x in (A, B):
            self.lesson(x)
        path = os.path.join(self.root, LOG)
        os.makedirs(os.path.dirname(path))
        open(path, "w", encoding="utf-8").write("# Queue log (newest first)\n\n## 2020-01-01 00:00:00 — until draft — 1 of 1 ok\n\nold table\n")
        seen = []

        def runner(lid, until, max_s):
            seen.append(open(path, encoding="utf-8").read())
            if lid == B:
                raise OSError("no\nmore")
            return 0, ""
        _, _, log = self.go([A, B], runner)
        self.assertIn(f"| {A} | ok", seen[1])
        self.assertIn("1 not reached", seen[1])
        self.assertIn("OSError: no more", log)
        self.assertEqual((log.count("\n## "), log.count(f"| {A} |"), log.count("old table")), (2, 1, 1))

    def test_a_hanging_lesson_is_stopped_with_its_children(self):
        flag = os.path.join(self.root, "alive.txt")
        child = f"import time\nfor i in range(100):\n    open({flag!r}, 'w').write(str(i)); time.sleep(0.1)"
        t0 = time.time()
        code, out = Q.make_one(A, "draft", 2, [sys.executable, "-c", f"import subprocess, sys\nprint('before', flush=True)\nsubprocess.run([sys.executable, '-c', {child!r}])"])
        self.assertLess(time.time() - t0, 8)
        self.assertIsNone(code)
        self.assertIn("before", out)
        time.sleep(0.4)
        a = open(flag).read()
        time.sleep(0.5)
        self.assertEqual(a, open(flag).read())      # the grandchild is gone too

    def test_one_queue_at_a_time_and_no_double_lesson(self):
        f = Q.single()
        self.assertRaisesRegex(SystemExit, "another queue is running", Q.single)
        f.close()
        Q.single().close()
        self.assertRaisesRegex(SystemExit, "listed twice", Q.run, [A, A], "draft", "claude-developer", 1)

    def test_what_make_said(self):
        self.assertEqual(Q.reason("x\n\x1b[31mBad thing\x1b[0m\nRendered 5/100\n\n"), "Bad thing")
        self.assertEqual([Q.fmt(59.6), Q.fmt(400.63), Q.fmt(3725)], ["1:00", "6:41", "1:02:05"])


class Stills(Base):
    def test_sheets(self):
        from PIL import Image
        files = []
        for i in range(7):
            p = os.path.join(self.root, f"S0{1 + i // 4}-{i * 30:04d}.png")
            Image.new("RGB", (192, 108), "#0a0").save(p)
            files.append(p)
        open(os.path.join(self.root, "sheet-09.jpg"), "w").close()
        got = S.sheets(files, {"S01": 0, "S02": 300}, self.root, "sheet", 2, 6, 96)
        self.assertEqual([os.path.basename(p) for p in got], ["sheet-01.jpg", "sheet-02.jpg"])
        self.assertFalse(os.path.exists(os.path.join(self.root, "sheet-09.jpg")))
        self.assertEqual(Image.open(got[0]).size, (222, 268))
        tall = S.sheets(files, {"S01": 0, "S02": 300}, self.root, "phone", 4, 8, 90, (1080, 1920))      # a vertical short
        self.assertEqual(Image.open(tall[0]).size, (4 * 100 + 10, 2 * (160 + 32) + 10))

    def test_frames_of_a_one_take_scene(self):
        js = "const m = await import(process.argv[1]); console.log(JSON.stringify(m.framesOf({ frames: 100, custom: { props: { take: { start: 200, total: 400 }, events: [{ at: 10 }, { at: 210 }, { at: 250 }, { at: 350 }] } } })));"
        r = subprocess.run(["node", "--input-type=module", "-e", js, "file:///" + os.path.join(REPO, "tools", "studio", "stills.mjs").replace("\\", "/")], capture_output=True, text=True, encoding="utf-8")
        self.assertEqual(json.loads(r.stdout), [38, 78, 98], r.stderr)

    def test_frames(self):
        js = "const m = await import(process.argv[1]); const s = { frames: 300, custom: { props: { a: [{ at: 10 }, { at: 30, until: 90 }], cutAt: 120, size: 200, back: -5 } }, holds: [{ at: 200, frames: 40 }] };" \
             "console.log(JSON.stringify([m.framesOf(s), m.framesOf({ frames: 100 }), [...m.parseScenes('S02:5,S02:9,S01', ['S01', 'S02'])]])); try { m.parseScenes('S07', ['S01']); } catch (e) { console.log(e.message); }"
        r = subprocess.run(["node", "--input-type=module", "-e", js, "file:///" + os.path.join(REPO, "tools", "studio", "stills.mjs").replace("\\", "/")], capture_output=True, text=True, encoding="utf-8")
        a, b = r.stdout.strip().splitlines()
        self.assertEqual(json.loads(a), [[58, 148, 220, 298], [24, 58, 98], [["S02", [5, 9]], ["S01", None]]])
        self.assertIn("there is no scene S07", b)


class Temp(unittest.TestCase):
    def test_a_run_removes_only_its_own_temp_folder(self):
        tmp = os.path.join(REPO, ".cache", "tmp")
        other = os.path.join(tmp, "other-run")
        os.makedirs(other, exist_ok=True)
        self.addCleanup(os.rmdir, other)
        env = {k: v for k, v in os.environ.items() if k != "STUDIO_TMP"}
        code = "import sys, os; sys.path.insert(0, 'tools'); import studio; print(studio._TMP, os.path.isdir(studio._TMP))"
        out = subprocess.run([sys.executable, "-X", "utf8", "-c", code], cwd=REPO, env=env, capture_output=True, text=True).stdout.split()
        self.assertEqual(out[-1], "True")
        self.assertFalse(os.path.exists(out[0]))
        self.assertTrue(os.path.isdir(other))
        shared = subprocess.run([sys.executable, "-X", "utf8", "-c", code], cwd=REPO, env={**env, "STUDIO_TMP": other}, capture_output=True, text=True).stdout.split()
        self.assertEqual((shared[0], os.path.isdir(other)), (other, True))      # a child leaves the folder to the run that made it


class Template(Base):
    def new(self, lid):
        r = subprocess.run([sys.executable, "-X", "utf8", os.path.join(REPO, "tools", "studio.py"), "new", lid], capture_output=True, text=True, encoding="utf-8", env={**os.environ, "PYTHONUTF8": "1"})
        self.assertEqual(r.returncode, 0, r.stdout + r.stderr)
        return os.path.join(self.root, HOME, lid)

    def test_a_new_lesson_is_dark_and_starts_with_the_hook(self):
        d = self.new("claude-course-03-02-tool-use")
        ep = yaml.safe_load(open(os.path.join(d, "episode.yaml"), encoding="utf-8"))
        self.assertEqual((ep["look"], ep["series"]), ("night", "Build with Claude: Full Developer Course (Unofficial)"))
        self.assertEqual(sorted(os.listdir(os.path.join(d, "script"))), ["S01-hook.md", "S02-title.md"])
        for sub in ("script", "storyboard"):
            for f in os.listdir(os.path.join(d, sub)):
                text = open(os.path.join(d, sub, f), encoding="utf-8").read()
                self.assertNotIn("{{", text)
                self.assertIn(f"id: {f[:3]}", text)
        self.assertIn("LessonCard", open(os.path.join(d, "storyboard", "S02-title.md"), encoding="utf-8").read())
        lex = V.load_lexicon(os.path.join(d, "lexicon.yaml"))
        self.assertEqual(V.apply_lexicon("Maya asks. Then Maya types.", lex), "Myah asks. Then Maya types.")

    def test_closing_quotes(self):
        text = 'She says, "No nuts." The app says "ok" and "end turn." It ends "here."'
        self.assertEqual(V.spoken_text({"text": text}, {}), text)                                  # finished episodes keep their voice
        self.assertEqual(V.spoken_text({"text": text}, {}, True), 'She says, "No nuts. The app says "ok" and "end turn. It ends "here.')
        self.assertEqual(V.spoken_text({"text": text, "say": 'a." b'}, {}, True), 'a." b')


if __name__ == "__main__":
    unittest.main()
