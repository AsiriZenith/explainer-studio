"""python -m unittest discover tools/test   (TASK-A01: time arithmetic of `studio course`, lesson ids)"""
import contextlib, hashlib, io, json, os, shutil, subprocess, sys, tempfile, unittest

REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
TMP = os.path.join(REPO, ".cache", "tmp")
sys.path.insert(0, os.path.join(REPO, "tools", "lib"))
import course as C  # noqa: E402
import course_cmd  # noqa: E402
from episodes_dir import EPISODE_ID, LESSON_ID  # noqa: E402

HOME = os.path.join("ai", "claude-course")


class Times(unittest.TestCase):
    def test_starts_and_formats(self):
        self.assertEqual(C.starts([100, 50, 7]), [0, 100, 150])
        self.assertEqual([C.yt_time(s) for s in (0, 59.99, 60, 3599, 3600, 6 * 3600 + 62)], ["0:00", "0:59", "1:00", "59:59", "1:00:00", "6:01:02"])
        self.assertEqual(C.frame_to_ms(1, 30), 33)
        self.assertEqual(C.frame_to_sample(17096, 30), 27353600)
        self.assertRaises(ValueError, C.frame_to_sample, 1, 29)

    def test_srt_shift(self):
        a = "1\n00:00:01,000 --> 00:00:02,500\nHello\nthere\n\n2\n00:00:03,000 --> 00:00:09,000\nlong one\n"
        out = C.parse_srt(C.join_srt([(a, 150), (a, 300)], 30))
        self.assertEqual(out, [(1000, 2500, "Hello\nthere"), (3000, 5000, "long one"), (6000, 7500, "Hello\nthere"), (8000, 14000, "long one")])
        self.assertRaises(ValueError, C.join_srt, [(a, 60)], 30)

    def test_46_lessons_over_six_hours(self):
        # 46 lessons with awkward lengths (not whole seconds): nothing may drift
        frames = [14100 + 137 * i + (i * i) % 29 for i in range(46)]
        total = sum(frames)
        self.assertGreater(total / 30, 6 * 3600)
        lessons = [(f"Lesson {i + 1}: a title of a normal length", n) for i, n in enumerate(frames)]
        self.assertEqual(C.chapter_problems(lessons, 30), [])
        lines = C.chapter_lines(lessons, 30)
        self.assertEqual(len(lines), 46)
        self.assertTrue(lines[0].startswith("0:00 "))
        self.assertRegex(lines[-1], r"^7:\d\d:\d\d Lesson 46")
        one = "1\n00:00:00,000 --> 00:00:01,000\nx\n"
        cues = C.parse_srt(C.join_srt([(one, n) for n in frames], 30))
        for (s, _, _), at in zip(cues, C.starts(frames)):
            self.assertLessEqual(abs(s - at * 1000 / 30), 0.5)       # rounding only, also after six hours
        self.assertEqual(sum(C.frame_to_sample(n, 30) for n in frames), C.frame_to_sample(total, 30))
        self.assertGreater(C.frame_to_sample(total, 30) * 4, 4_000_000_000)   # why the sound is piped and not written as one WAV

    def test_chapter_rules(self):
        self.assertIn("at least 10 s", C.chapter_problems([("a", 299), ("b", 300)], 30)[0])
        self.assertIn("4000", C.chapter_problems([("t" * 90, 300)] * 46, 30)[0])


class Manifest(unittest.TestCase):
    M = {"title": "T", "modules": [{"number": 1, "title": "A", "lessons": ["claude-course-01-01-a", "claude-course-01-02-b"]}, {"number": 2, "title": "B", "lessons": ["claude-course-02-01-c"]}]}

    def test_order_and_module(self):
        self.assertEqual(C.read_course(self.M), (["claude-course-01-01-a", "claude-course-01-02-b", "claude-course-02-01-c"], []))
        self.assertEqual(C.read_course(self.M, 2), (["claude-course-02-01-c"], []))
        self.assertEqual(C.read_course(self.M, 3)[1], ["there is no module 3"])

    def test_mistakes(self):
        bad = {"title": "T", "modules": [{"number": 1, "title": "A", "lessons": ["claude-course-02-01-c", "claude-course-02-01-c"]}]}
        text = " ".join(C.read_course(bad)[1])
        self.assertIn("listed twice", text)
        self.assertIn("listed in module 1", text)
        self.assertTrue(C.read_course({})[1])


class Feed(unittest.TestCase):
    def test_masters_are_cut_or_padded_to_the_frames(self):
        import wave
        os.makedirs(TMP, exist_ok=True)
        with tempfile.TemporaryDirectory(dir=TMP) as d:
            def lesson(name, value, samples, frames):
                p = os.path.join(d, name)
                with wave.open(p, "wb") as w:
                    w.setnchannels(2); w.setsampwidth(2); w.setframerate(48000); w.writeframes(bytes([value]) * (samples * 4))
                return {"master": p, "samples": samples, "frames": frames, "fps": 30}
            sink = io.BytesIO()
            self.assertEqual(course_cmd.feed_masters([lesson("a.wav", 1, 3300, 2), lesson("b.wav", 2, 3000, 2)], sink), [-100, 200])
            b = sink.getvalue()
            self.assertEqual(len(b), 4 * 3200 * 2)
            self.assertEqual((b[12799], b[12800], b[12800 + 12000]), (1, 2, 0))   # the second part starts exactly on its frame


@unittest.skipUnless(shutil.which("ffmpeg"), "ffmpeg not found")
class Join(unittest.TestCase):
    """two tiny made-up lessons through the real command"""

    def setUp(self):
        os.makedirs(TMP, exist_ok=True)
        self.root = tempfile.mkdtemp(dir=TMP)
        self.env = os.environ.get("EXPLAINER_EPISODES_DIR")
        os.environ["EXPLAINER_EPISODES_DIR"] = self.root
        for i, fr in ((1, 301), (2, 307)):
            self.lesson(f"claude-course-01-0{i}-x", fr, 200 * i)
        self.manifest(["claude-course-01-01-x", "claude-course-01-02-x"])

    def tearDown(self):
        os.environ.pop("EXPLAINER_EPISODES_DIR")
        if self.env:
            os.environ["EXPLAINER_EPISODES_DIR"] = self.env
        shutil.rmtree(self.root, ignore_errors=True)

    def manifest(self, ids):
        d = os.path.join(self.root, HOME, "_full-course")
        os.makedirs(d, exist_ok=True)
        with open(os.path.join(d, "course.yaml"), "w", encoding="utf-8") as f:
            f.write("id: demo\ntitle: Demo\nmodules:\n  - { number: 1, title: A, lessons: [" + ", ".join(ids) + "] }\n")

    def lesson(self, lid, frames, hz, rate=30, **extra):
        ed = os.path.join(self.root, HOME, lid)
        fin, aud = os.path.join(ed, "renders", "final"), os.path.join(ed, "renders", "audio")
        os.makedirs(os.path.join(fin, "youtube"), exist_ok=True)
        os.makedirs(aud, exist_ok=True)
        master = os.path.join(aud, "master.wav")
        sec = frames / rate
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", f"sine={hz}:r=48000:d={sec}", "-ac", "2", "-c:a", "pcm_s16le", master], check=True)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", f"testsrc=s=160x90:r={rate}", "-i", master, "-frames:v", str(frames), "-c:v", "libx264", "-preset", "ultrafast", "-pix_fmt", "yuv420p",
                        "-c:a", "aac", os.path.join(fin, "v.mp4")], check=True)
        with open(os.path.join(fin, "youtube", "c.srt"), "w", encoding="utf-8") as f:
            f.write("1\n00:00:01,000 --> 00:00:02,000\nhello\n")
        with open(os.path.join(ed, "episode.yaml"), "w", encoding="utf-8") as f:
            f.write(f"id: {lid}\ntitle: Lesson {lid[17:19]}\n")
        m = {"version": 1, "totalFrames": frames, "draftBuild": False, "files": {"video": "v.mp4", "srt": "youtube/c.srt"}, "audioMasterSha1": hashlib.sha1(open(master, "rb").read()).hexdigest(), **extra}
        with open(os.path.join(fin, "manifest.json"), "w", encoding="utf-8") as f:
            json.dump(m, f)

    def run_course(self):
        with contextlib.redirect_stdout(io.StringIO()) as out:
            mp4 = course_cmd.course("claude-developer", None, TMP)
        return mp4, out.getvalue()

    def refuses(self, text):
        with self.assertRaises(SystemExit) as e:
            self.run_course()
        self.assertIn(text, str(e.exception))

    def test_join(self):
        mp4, out = self.run_course()
        self.assertNotIn("WARN", out)
        self.assertEqual(course_cmd.probe_video(mp4)[1], 608)
        pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", mp4, "-map", "0:a", "-f", "s16le", "-"], capture_output=True, check=True).stdout
        self.assertEqual(len(pcm) // 4, 608 * 1600)
        fin = os.path.dirname(mp4)
        self.assertEqual(open(os.path.join(fin, "chapters-demo-v1.txt"), encoding="utf-8").read(), "0:00 Lesson 01\n0:10 Lesson 02\n")
        self.assertIn("00:00:11,033 --> 00:00:12,033", open(os.path.join(fin, "youtube", "captions-demo-v1.en.srt"), encoding="utf-8").read())
        self.assertTrue(self.run_course()[0].endswith("demo-v2.mp4"))      # nothing is overwritten

    def test_refusals(self):
        self.lesson("claude-course-01-02-x", 307, 400, draftBuild=True)
        self.refuses("draft build")
        self.lesson("claude-course-01-02-x", 307, 400, audioMasterSha1="0" * 40)
        self.refuses("has changed since")
        self.lesson("claude-course-01-02-x", 307, 400, totalFrames=306)
        self.refuses("its manifest says 306")
        self.lesson("claude-course-01-02-x", 260, 400, rate=25)
        self.refuses("r_frame_rate 25/1 (first lesson: 30/1)")
        os.remove(os.path.join(self.root, HOME, "claude-course-01-02-x", "renders", "final", "manifest.json"))
        self.refuses("not finished, it has no final export")


class LessonIds(unittest.TestCase):
    def test_new_accepts_episodes_and_lessons(self):
        self.assertTrue(EPISODE_ID.match("ep06-queues"))
        self.assertEqual(LESSON_ID.match("claude-course-02-01-life-of-one-request").groups(), ("02", "01", "life-of-one-request"))
        for bad in ("ai-m02-l01-one-request", "claude-course-2-1-x", "claude-course-02-one", "claude-course-02-01", "claude-course-02-01-One"):
            self.assertIsNone(LESSON_ID.match(bad), bad)


if __name__ == "__main__":
    unittest.main()
