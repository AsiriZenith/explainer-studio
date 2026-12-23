"""python -m unittest discover tools/test   (TASK-A01: time arithmetic of `studio course`, lesson ids)"""
import io, os, re, sys, unittest

REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
sys.path.insert(0, os.path.join(REPO, "tools", "lib"))
import course as C  # noqa: E402
import course_cmd  # noqa: E402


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
    M = {"title": "T", "modules": [{"number": 1, "title": "A", "lessons": ["ai-m01-l01-a", "ai-m01-l02-b"]}, {"number": 2, "title": "B", "lessons": ["ai-m02-l01-c"]}]}

    def test_order_and_module(self):
        self.assertEqual(C.read_course(self.M), (["ai-m01-l01-a", "ai-m01-l02-b", "ai-m02-l01-c"], []))
        self.assertEqual(C.read_course(self.M, 2), (["ai-m02-l01-c"], []))
        self.assertEqual(C.read_course(self.M, 3)[1], ["there is no module 3"])

    def test_mistakes(self):
        bad = {"title": "T", "modules": [{"number": 1, "title": "A", "lessons": ["ai-m02-l01-c", "ai-m02-l01-c"]}]}
        text = " ".join(C.read_course(bad)[1])
        self.assertIn("listed twice", text)
        self.assertIn("listed in module 1", text)
        self.assertTrue(C.read_course({})[1])


class Feed(unittest.TestCase):
    def test_masters_are_cut_or_padded_to_the_frames(self):
        import tempfile, wave
        tmp = os.path.join(REPO, ".cache", "tmp")
        os.makedirs(tmp, exist_ok=True)
        with tempfile.TemporaryDirectory(dir=tmp) as d:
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


class LessonIds(unittest.TestCase):
    def test_new_accepts_episodes_and_lessons(self):
        src = open(os.path.join(REPO, "tools", "studio.py"), encoding="utf-8").read()
        ep, ai = (re.compile(re.search(k + r' = re\.compile\(r"(.*?)"\)', src).group(1)) for k in ("EPISODE_ID", "LESSON_ID"))
        self.assertTrue(ep.match("ep06-queues"))
        self.assertEqual(ai.match("ai-m02-l01-one-request").groups()[:2], ("02", "01"))
        for bad in ("ai-m2-l1-x", "ai-m02-one", "ai-m02-l01", "ai-m02-l01-One"):
            self.assertIsNone(ai.match(bad), bad)


if __name__ == "__main__":
    unittest.main()
