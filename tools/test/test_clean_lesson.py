"""TASK-A04: `studio clean-lesson`, on temporary folders only"""
import contextlib, io, os, subprocess, sys, tempfile, unittest
from unittest import mock

REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
sys.path.insert(0, os.path.join(REPO, "tools", "lib"))
import clean_cmd as C  # noqa: E402

LID = "claude-course-05-01-draft-mode"      # "draft" in the name on purpose
GO = ["build/bundle/index.html", "build/public/a.wav", "renders/audio-draft/master.wav", "renders/audio/stem-vo.wav", "renders/audio/stem-bgm.wav", "renders/audio/stem-sfx.wav",
      f"renders/{LID}-draft.mp4", f"renders/{LID}-S03+S04-draft.mp4", "renders/scenes-draft/S01.mp4", "renders/review/all-scenes/S01-0010.png", "renders/review/stills/S01.png",
      "renders/review/sheet-01.jpg", "renders/review/phone-01.jpg", "renders/qa/stills/x.png", "renders/qa/sheet-ch02.png"]
STAY = [f"renders/final/{LID}-v1.mp4", "renders/final/youtube/captions-v1.en.srt", "renders/final/thumbnail-1.png", "renders/audio/master.wav", "renders/audio/master.json", f"renders/{LID}.mp4", "renders/scenes/S01.mp4",
        "renders/review/NOTES.md", "renders/review/watch.md", "renders/review/fresh-eyes.md", "renders/review/index.html", "renders/qa/summary.json", "renders/last-render.json", "build/scenes.json", "build/alignment.json",
        "episode.yaml", "lexicon.yaml", "BRIEF.md", "script/S01-hook.md", "storyboard/S01-hook.md", "storyboard/APPROVED", "audio/S01.wav", "audio/source/S01.wav"]


class Clean(unittest.TestCase):
    def setUp(self):
        base = os.path.join(REPO, ".cache", "test-lesson-tools")
        os.makedirs(base, exist_ok=True)
        d = tempfile.TemporaryDirectory(dir=base)
        self.addCleanup(d.cleanup)
        self.root, self.tmp = os.path.join(d.name, "episodes"), os.path.join(d.name, "tmp")
        os.makedirs(self.tmp)
        self.ed = os.path.join(self.root, "ai", "claude-course", LID)
        for f in GO + STAY:
            self.put(f)
        real = C.running
        for p in (mock.patch.dict(os.environ, {"EXPLAINER_EPISODES_DIR": self.root}), mock.patch.object(C, "running", lambda: real(self.tmp, "py-0"))):
            p.start()
            self.addCleanup(p.stop)

    def put(self, rel):
        p = os.path.join(self.ed, rel)
        os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p, "wb") as f:
            f.write(b"x" * 1000)

    def files(self):
        return sorted(os.path.relpath(os.path.join(r, f), self.ed).replace(os.sep, "/") for r, _, fs in os.walk(self.ed) for f in fs)

    def go(self, *a):
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            n = C.run(*a)
        return n, out.getvalue()

    def test_without_yes_it_only_lists_every_path_with_its_size(self):
        n, out = self.go(LID)
        self.assertEqual(self.files(), sorted(GO + STAY))
        self.assertEqual(n, 1000 * len(GO))
        for part in ("bundle", "public", "audio-draft", "stem-vo.wav", f"{LID}-draft.mp4", "scenes-draft", "all-scenes", "sheet-01.jpg"):
            self.assertIn(part, out)
        self.assertIn("Nothing was removed", out)
        self.assertNotIn("master.wav", out)

    def test_yes_removes_exactly_the_list(self):
        self.go(LID, True)
        self.assertEqual(self.files(), sorted(STAY))
        self.assertIn("nothing to remove", self.go(LID, True)[1])

    def refused(self, lid, text):
        before = self.files()
        with self.assertRaises(SystemExit) as e:
            self.go(lid, True)
        self.assertIn(text, str(e.exception))
        self.assertEqual(self.files(), before)

    def test_no_final_no_cleaning(self):
        os.remove(os.path.join(self.ed, "renders", "final", f"{LID}-v1.mp4"))
        self.refused(LID, "has no final yet")
        open(os.path.join(self.ed, "renders", "final", f"{LID}-v1.mp4"), "w").close()      # an empty file is not a final
        self.refused(LID, "has no final yet")

    def test_only_course_lessons(self):
        ep = os.path.join(self.root, "system-design", "ep02-x", "build", "bundle")
        os.makedirs(ep)
        for x in ("ep02-x", "_full-course", "..", "", self.ed, LID + "/..", "claude-course-"):
            self.refused(x, "course lessons only")
        self.assertTrue(os.path.isdir(ep))
        self.refused("claude-course-01-01-missing", "Episode folder not found")

    def test_a_running_studio_command_stops_it_but_a_folder_left_by_a_crash_does_not(self):
        p = subprocess.Popen([sys.executable, "-c", "input()"], stdin=subprocess.PIPE)
        d = os.path.join(self.tmp, f"py-{p.pid}")
        try:
            os.makedirs(d)
            self.refused(LID, f"another studio command is running (py-{p.pid})")
        finally:
            p.communicate(b"\n")
        self.go(LID, True)
        self.assertEqual(self.files(), sorted(STAY))


if __name__ == "__main__":
    unittest.main()
