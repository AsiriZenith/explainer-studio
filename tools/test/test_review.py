"""python -m unittest discover tools/test   (TASK-029: review page helpers)"""
import importlib.util, os, sys, unittest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "lib"))
spec = importlib.util.spec_from_file_location("review", os.path.join(HERE, "..", "studio", "review.py"))
review = importlib.util.module_from_spec(spec)
spec.loader.exec_module(review)


class Plain(unittest.TestCase):
    def test_cache_reasons_become_sentences(self):
        self.assertIn("scene content changed", review.plain("spec"))
        self.assertEqual(review.plain("code: network/NetworkGraph.tsx"), "component code changed (NetworkGraph.tsx)")
        self.assertIn("no earlier render", review.plain("no chunk on disk"))
        self.assertIn("audio engine", review.plain("loudness"))
        self.assertEqual(review.plain("something new"), "something new")      # unknown reasons pass through


class Stills(unittest.TestCase):
    def test_pick_keeps_first_and_last(self):
        items = list(range(9))
        got = review.pick_stills(items, 4)
        self.assertEqual(len(got), 4)
        self.assertEqual((got[0], got[-1]), (0, 8))
        self.assertEqual(review.pick_stills([1, 2], 4), [1, 2])

    def test_a_tall_video_has_tall_stills(self):
        self.assertEqual(review.shot_size({"width": 1920, "height": 1080}), (640, 360))
        self.assertEqual(review.shot_size({"width": 1080, "height": 1920}), (360, 640))

    def test_silent_holds_count_as_pauses_of_the_voice(self):
        self.assertAlmostEqual(review.pace(240, 10, [{"frames": 25, "cue": "none"}], 30), 180)
        self.assertEqual(review.pace(240, 10, [{"frames": 90, "cue": "pause"}], 30), 240)      # Pause & think: not part of the pace
        self.assertEqual((review.pace(150, 10, None, 30), review.pace(None, 0, [], 30)), (150, None))

    def test_mmss(self):
        self.assertEqual(review.mmss(75.4), "1:15")


if __name__ == "__main__":
    unittest.main()
