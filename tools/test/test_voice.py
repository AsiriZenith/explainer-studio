"""python -m unittest discover tools/test"""
import os, pathlib, sys, tempfile, unittest

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
import voice as V  # noqa: E402

LEX = {"NGINX": "engine x", "/api": "slash A P I", "api": "A P I", "A": "ay"}


class Lexicon(unittest.TestCase):
    def test_word_boundaries(self):
        self.assertEqual(V.apply_lexicon("NGINX, NGINXs and xNGINX.", LEX), "engine x, NGINXs and xNGINX.")

    def test_punctuation_keys_longest_first_single_pass(self):
        self.assertEqual(V.apply_lexicon("send /api to the api (/apis)", LEX), "send slash A P I to the A P I (/apis)")

    def test_say_is_verbatim(self):
        self.assertEqual(V.spoken_text({"text": "NGINX", "say": "NGINX  now"}, LEX), "NGINX now")
        self.assertEqual(V.spoken_text({"text": "NGINX"}, LEX), "engine x")

    def test_episode_overrides_series(self):
        tmp = os.path.join(V.REPO, ".cache", "tmp")   # engine rule: temp files stay on the repo's drive
        os.makedirs(tmp, exist_ok=True)
        with tempfile.TemporaryDirectory(dir=tmp) as d:
            a, b = os.path.join(d, "a.yaml"), os.path.join(d, "b.yaml")
            open(a, "w").write('X: one\nY: two\n')
            open(b, "w").write('X: three\n')
            self.assertEqual(V.load_lexicon(a, b, os.path.join(d, "none.yaml")), {"X": "three", "Y": "two"})


class CacheKey(unittest.TestCase):
    def test_depends_on_text_config_model(self):
        cfg = V.voice_config({})
        base = V.cache_key("hi", cfg, ["m:1"])
        self.assertEqual(base, V.cache_key("hi", dict(reversed(list(cfg.items()))), ["m:1"]))
        for other in (V.cache_key("ho", cfg, ["m:1"]), V.cache_key("hi", {**cfg, "speed": 1.0}, ["m:1"]), V.cache_key("hi", cfg, ["m:2"])):
            self.assertNotEqual(base, other)

    def test_blend(self):
        self.assertEqual(V.parse_voice("af_heart*0.6+af_bella*0.4"), [("af_heart", 0.6), ("af_bella", 0.4)])
        with self.assertRaises(V.VoiceError):
            V.parse_voice("af_heart*x")


class Normaliser(unittest.TestCase):
    def test_case_punctuation_numbers(self):
        self.assertEqual(V.speech_diff("Layer four, then 105!", "layer 4 then one hundred and five"), [])

    def test_paths_and_compounds(self):
        self.assertEqual(V.speech_diff("send /api and WebSockets", "send slash API and web sockets"), [])

    def test_real_difference(self):
        self.assertEqual(V.speech_diff("goes to server two", "goes to server too"), [("two", "too")])
        self.assertTrue(V.speech_diff("it fails", "it"))


class Manual(unittest.TestCase):
    def test_refuses_unless_kokoro(self):
        for raw in ({"tool": "manual"}, {"tool": "TBD"}, None):
            with self.assertRaises(V.VoiceError):
                V.require_kokoro(raw)
        V.require_kokoro({"tool": "Kokoro"})


if __name__ == "__main__":
    unittest.main()
