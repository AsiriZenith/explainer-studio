"""python -m unittest discover tools/test   (TASK-037: where an episode id lives; the Node side of the same rule runs from here too)"""
import os, subprocess, sys, tempfile, unittest
from unittest import mock

REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
sys.path.insert(0, os.path.join(REPO, "tools", "lib"))
import episodes_dir as E  # noqa: E402

EP, LESSON, SHORT = "ep07-queues", "claude-course-02-01-one-request", "short-01-one-waiter"


class Rule(unittest.TestCase):
    def setUp(self):
        base = os.path.join(REPO, ".cache", "tmp")
        os.makedirs(base, exist_ok=True)
        d = tempfile.TemporaryDirectory(dir=base)
        self.addCleanup(d.cleanup)
        self.root = d.name
        p = mock.patch.dict(os.environ, {"EXPLAINER_EPISODES_DIR": self.root})
        p.start()
        self.addCleanup(p.stop)

    def mk(self, *p):
        os.makedirs(os.path.join(self.root, *p))

    def stops(self, text, fn, *a):
        with self.assertRaises(SystemExit) as e:
            fn(*a)
        self.assertRegex(str(e.exception), text)

    def test_every_id_has_one_home(self):
        self.assertEqual(E.episode_home(EP), os.path.join(self.root, "system-design", EP))
        self.assertEqual(E.episode_home(LESSON), os.path.join(self.root, "ai", "claude-course", LESSON))
        self.assertEqual(E.episode_home(SHORT), os.path.join(self.root, "shorts", SHORT))
        self.assertEqual(E.course_dir("claude-developer"), os.path.join(self.root, "ai", "claude-course", "_full-course"))
        self.stops("Unknown course", E.course_dir, "demo")

    def test_other_names_are_refused(self):
        for bad in ("ai-m02-l01-one-request", "claude-course-2-1-x", "claude-course-02-01", "claude-course-02-01-One", "ep7", "short-1-x", "short-01", "short-01-One", "shorts", "_channel", "_full-course", "../" + EP):
            self.stops("No folder rule for", E.episode_home, bad)

    def test_missing_misplaced_or_twice(self):
        self.stops("Episode folder not found: .*system-design", E.episode_dir, EP)
        self.mk(EP)
        self.stops(r"is in the wrong place[^$]*Move it to .*system-design", E.episode_dir, EP)
        self.mk("system-design", EP)
        self.stops("exists in 2 places", E.episode_dir, EP)
        os.rmdir(os.path.join(self.root, EP))
        self.assertEqual(E.episode_dir(EP), os.path.join(self.root, "system-design", EP))
        self.mk("ai", LESSON)
        self.stops("is in the wrong place", E.episode_dir, LESSON)
        self.mk("system-design", SHORT)
        self.stops(r"is in the wrong place[^$]*Move it to .*shorts", E.episode_dir, SHORT)
        self.mk("shorts", SHORT)
        self.stops("exists in 2 places", E.episode_dir, SHORT)
        self.mk("shorts", "ep09-lost")
        self.stops("is in the wrong place", E.episode_dir, "ep09-lost")

    def test_new_puts_each_in_its_category(self):
        new = lambda i: subprocess.run([sys.executable, "-X", "utf8", os.path.join(REPO, "tools", "studio.py"), "new", i], capture_output=True, text=True, encoding="utf-8")   # noqa: E731
        for i in (EP, LESSON, SHORT):
            r = new(i)
            self.assertEqual(r.returncode, 0, r.stderr)
            self.assertTrue(os.path.isfile(os.path.join(E.episode_home(i), "episode.yaml")))
        self.assertIn("Already exists", new(EP).stderr)
        self.assertIn("Already exists", new(SHORT).stderr)
        self.assertIn("Bad id", new("ai-m02-l01-x").stderr)
        self.mk("ep08-old")
        self.assertIn("Already exists", new("ep08-old").stderr)      # still at the old top level: never a second one

    def test_a_new_short_is_tall_and_has_no_chapters_intro_or_outro(self):
        import yaml
        r = subprocess.run([sys.executable, "-X", "utf8", os.path.join(REPO, "tools", "studio.py"), "new", SHORT], capture_output=True, text=True, encoding="utf-8")
        self.assertEqual(r.returncode, 0, r.stderr)
        d = E.episode_dir(SHORT)
        ep = yaml.safe_load(open(os.path.join(d, "episode.yaml"), encoding="utf-8"))
        self.assertEqual((ep["id"], ep["title"], ep["size"], ep["look"]), (SHORT, "One waiter", {"width": 1080, "height": 1920}, "crisp"))
        self.assertFalse({"chapters", "guide_title", "guide_summary"} & set(ep))
        self.assertEqual(os.listdir(os.path.join(d, "storyboard")), ["S01-hook.md"])
        r = subprocess.run([sys.executable, "-X", "utf8", os.path.join(REPO, "tools", "studio.py"), "intake", SHORT, "--allow-missing-audio"], capture_output=True, text=True, encoding="utf-8")
        self.assertEqual(r.returncode, 0, r.stdout)      # no chapters is fine for a short …
        self.assertNotIn("chapters", r.stdout)
        subprocess.run([sys.executable, "-X", "utf8", os.path.join(REPO, "tools", "studio.py"), "new", EP], capture_output=True)
        p = os.path.join(E.episode_dir(EP), "episode.yaml")
        txt = open(p, encoding="utf-8").read()
        open(p, "w", encoding="utf-8").write(txt[:txt.index("chapters:")])
        r = subprocess.run([sys.executable, "-X", "utf8", os.path.join(REPO, "tools", "studio.py"), "intake", EP, "--allow-missing-audio"], capture_output=True, text=True, encoding="utf-8")
        self.assertIn("'chapters' is missing", r.stdout)      # … and still an error for an episode

    def test_node_has_the_same_rule(self):
        r = subprocess.run(["node", "--test", os.path.join(REPO, "tools", "test", "episodes-dir.test.mjs")], capture_output=True, text=True, encoding="utf-8")
        self.assertEqual(r.returncode, 0, r.stdout[-3000:] + r.stderr[-1000:])


if __name__ == "__main__":
    unittest.main()
