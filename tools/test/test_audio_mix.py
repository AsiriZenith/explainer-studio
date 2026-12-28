"""python -m unittest discover tools/test   (TASK-029: the ffmpeg audio mixer places VO/SFX/BGM on the composition's frames)"""
import json, os, shutil, subprocess, sys, tempfile, unittest, wave

import numpy as np

REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
TMP = os.path.join(REPO, ".cache", "tmp")


def sine_wav(path, seconds, freq=440.0, amp=0.5):
    sr = 48000
    t = np.arange(int(sr * seconds)) / sr
    x = (np.sin(2 * np.pi * freq * t) * amp * 32767).astype("<i2")
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(x.tobytes())


class MixerTimeline(unittest.TestCase):
    def test_vo_lands_on_its_frame_and_bed_is_ducked_under_it(self):
        os.makedirs(TMP, exist_ok=True)
        root = tempfile.mkdtemp(dir=TMP)
        try:
            ep = os.path.join(root, "system-design", "ep99-test")
            os.makedirs(os.path.join(ep, "build", "audio"))
            sine_wav(os.path.join(ep, "build", "audio", "S01.wav"), 2.0)
            total = 150   # 5 s @ 30 fps
            scenes = {"episode": {"fps": 30, "width": 1920, "height": 1080}, "totalFrames": total,
                      "bgm": {"src": "audio/bgm/calm-lofi-ambient.mp3", "durationFrames": 1560, "loopStartFrames": 0},
                      "voSpans": [{"startFrame": 60, "endFrame": 120}],
                      "scenes": [{"id": "S01", "start": 0, "frames": total, "vo": {"file": "vo/S01.wav", "durationS": 2.0, "at": 60},
                                  "sfx": [{"frame": 10, "sound": "pop", "volume": 0.5, "rate": 1}]}]}
            with open(os.path.join(ep, "build", "scenes.json"), "w") as f:
                json.dump(scenes, f)
            out = os.path.join(root, "out")
            r = subprocess.run(["node", os.path.join(REPO, "tools", "studio", "audio-mix.mjs"), "ep99-test", "--out", out],
                               capture_output=True, text=True, cwd=REPO, env={**os.environ, "EXPLAINER_EPISODES_DIR": root})
            self.assertEqual(r.returncode, 0, r.stderr + r.stdout)

            def stem(name):
                with wave.open(os.path.join(out, f"stem-{name}.wav"), "rb") as w:
                    self.assertEqual((w.getframerate(), w.getnchannels()), (48000, 2))
                    return np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").reshape(-1, 2).astype("float64") / 32768
            vo, bgm, sfx = stem("vo"), stem("bgm"), stem("sfx")
            self.assertEqual(len(vo), total * 1600)                       # exactly the composition length
            nz = np.nonzero(np.abs(vo[:, 0]) > 0.01)[0]
            self.assertAlmostEqual(nz[0] / 48000, 60 / 30, delta=0.002)   # VO starts at frame 60
            self.assertAlmostEqual((nz[-1] + 1) / 48000, 60 / 30 + 2.0, delta=0.002)
            first_sfx = np.nonzero(np.abs(sfx[:, 0]) > 1e-4)[0][0]
            self.assertAlmostEqual(first_sfx / 48000, 10 / 30, delta=0.05)  # SFX at frame 10 (the sample's own lead-in aside)
            rms = lambda a: float(np.sqrt((a ** 2).mean()))
            rest, ducked = rms(bgm[int(48000 * 0.5):int(48000 * 1.0)]), rms(bgm[int(48000 * 2.6):int(48000 * 3.4)])
            self.assertGreater(rest, ducked * 2.0)                          # bed rests, then ducks (0.0825 -> 0.018 = 13 dB) under the VO
            self.assertLess(rms(bgm[: int(48000 * 0.02)]), 1e-3)            # fade-in starts from silence
        finally:
            shutil.rmtree(root, ignore_errors=True)


class LoudnessMaster(unittest.TestCase):
    def test_peaks_between_samples_stay_under_the_target(self):
        """TASK-039: at 12 kHz and 45 degrees every sample sits 3 dB below the real peak; a limiter at 48 kHz does not see it"""
        os.makedirs(TMP, exist_ok=True)
        root = tempfile.mkdtemp(dir=TMP)
        try:
            sr = 48000
            t = np.arange(sr * 8) / sr
            x = 0.08 * np.sin(2 * np.pi * 440 * t)
            for s in range(1, 8):   # a short loud burst every second
                k = slice(s * sr, s * sr + 960)
                x[k] += 0.6 * np.sin(2 * np.pi * 12000 * t[k] + np.pi / 4)
            src, dst = os.path.join(root, "a.wav"), os.path.join(root, "b.wav")
            with wave.open(src, "wb") as w:
                w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes(np.repeat((x * 32767).astype("<i2"), 2).tobytes())
            url = "file:///" + os.path.join(REPO, "tools", "studio", "render.mjs").replace(os.sep, "/")
            js = f"import({json.dumps(url)}).then((m) => console.log(JSON.stringify(m.normalise({json.dumps(src)}, {json.dumps(dst)}))))"
            r = subprocess.run(["node", "-e", js], capture_output=True, text=True, encoding="utf-8")
            self.assertEqual(r.returncode, 0, r.stderr[-800:])
            n = json.loads(r.stdout.strip().splitlines()[-1])
            self.assertEqual(n["type"], "gain+limiter")
            self.assertLessEqual(n["out"]["TP"], -1.7)
            self.assertAlmostEqual(n["out"]["I"], -14, delta=0.5)
        finally:
            shutil.rmtree(root, ignore_errors=True)


if __name__ == "__main__":
    unittest.main()
