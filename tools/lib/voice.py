"""Local narration with Kokoro: lexicon, voice config, cache key, synthesis, speech check. See docs/VOICE.md.

Synthesis trimming, the espeak-ng path-length workaround and the speech-check idea are adapted from Lemo-Opuscar
(core/tts/tts.py, asr_check.py; MIT, (c) 2026 SecondFirst Pty Ltd t/a LemoLab). See THIRD_PARTY_NOTICES.md.
"""
import difflib, hashlib, json, os, re, shutil

import yaml

from textnorm import norm_tokens

REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
SERIES_LEXICON = os.path.join(REPO, "packages", "kit", "voice", "lexicon.yaml")
MODEL_FILE, VOICES_FILE = "kokoro-v1.0.onnx", "voices-v1.0.bin"
ESPEAK_LIMIT = 160                     # bytes; espeak-ng cannot find its data under a longer real path
TRIM_PEAK, KEEP_BEFORE, KEEP_AFTER = 0.02, 0.030, 0.080
DEFAULTS = {"voice": "af_heart", "speed": 0.9, "lang": "en-us", "sentence_pause": 0.25, "clause_pause": 0.1}


class VoiceError(Exception):
    pass


# ---------------------------------------------------------------- lexicon + text
def load_lexicon(*paths):
    """Merge `written: spoken` YAML maps; later files win. Missing files are skipped."""
    lex = {}
    for p in paths:
        if not os.path.isfile(p):
            continue
        with open(p, encoding="utf-8") as f:
            data = yaml.safe_load(f) or {}
        if not isinstance(data, dict):
            raise VoiceError(f"{p}: a lexicon is a map of written: spoken")
        lex.update({str(k): str(v) for k, v in data.items()})
    return lex


def apply_lexicon(text, lex):
    """Whole-word, case-sensitive, single pass (a replacement is never replaced again); the longest key wins."""
    if not lex:
        return text
    alt = "|".join(re.escape(k) for k in sorted(lex, key=len, reverse=True))
    return re.sub(rf"(?<!\w)(?:{alt})(?!\w)", lambda m: lex[m.group(0)], text)


def spoken_text(scene, lex, drop_closing_quotes=False):
    """`say:` front matter is used verbatim; otherwise the display text with the lexicon applied.
    drop_closing_quotes (TASK-A03, episode.yaml `voice: {drop_closing_quotes: true}`): a quote mark after the full stop hides the sentence end from the
    pause splitter, so `No nuts." The` is spoken as `No nuts. The`. Opt-in: episodes without it keep their voice files."""
    if scene.get("say"):
        return " ".join(str(scene["say"]).split())
    text = apply_lexicon(scene["text"], lex)
    return re.sub(r"([.!?…])[\"”](?=\s|$)", r"\1", text) if drop_closing_quotes else text


# ---------------------------------------------------------------- config + cache
def parse_voice(spec):
    """'af_heart' -> [('af_heart', 1.0)]; 'af_heart*0.6+af_bella*0.4' -> weighted blend (weights are normalised)."""
    parts = []
    for item in str(spec).split("+"):
        name, _, w = item.strip().partition("*")
        try:
            weight = float(w) if w else 1.0
        except ValueError:
            raise VoiceError(f"voice '{spec}': bad weight '{w}'")
        if not name.strip() or weight <= 0:
            raise VoiceError(f"voice '{spec}': need name or name*weight+name*weight")
        parts.append((name.strip(), weight))
    total = sum(w for _, w in parts)
    return [(n, round(w / total, 4)) for n, w in parts]


def voice_config(raw):
    cfg = {k: (raw or {}).get(k, v) for k, v in DEFAULTS.items()}
    cfg = {k: DEFAULTS[k] if str(v).upper() == "TBD" else v for k, v in cfg.items()}
    for k in ("speed", "sentence_pause", "clause_pause"):
        cfg[k] = float(cfg[k])
    # TASK-024: kokoro-onnx only inserts `sentence_pause` where it splits a long text into batches (about every 500 phonemes), so a 0.25 -> 0.4
    # change moved nothing. `pause_per_sentence: true` synthesizes each sentence alone and joins them with a real `sentence_pause` of silence.
    # Only present in cfg when set, so episodes that do not use it keep their cache keys (EP01).
    if (raw or {}).get("pause_per_sentence"):
        cfg["pause_per_sentence"] = True
    parse_voice(cfg["voice"])
    return cfg


def require_kokoro(raw):
    """Generating into audio/ is only allowed when the episode says its voice is Kokoro."""
    tool = str((raw or {}).get("tool", "")).strip().lower()
    if tool != "kokoro":
        raise VoiceError(f"episode.yaml voice.tool is '{tool or 'unset'}', not 'kokoro': `voice` will not write into audio/ "
                         "(manual audio is never overwritten). Set `voice: {tool: kokoro, ...}`, or use --preview / --audition.")


def cache_key(spoken, cfg, model_id):
    blob = json.dumps({"text": spoken, "voice": cfg, "model": model_id, "trim": [TRIM_PEAK, KEEP_BEFORE, KEEP_AFTER]},
                      sort_keys=True, ensure_ascii=False)
    return hashlib.sha1(blob.encode("utf-8")).hexdigest()


# ---------------------------------------------------------------- model
def model_dir():
    return os.environ.get("KOKORO_DIR") or os.path.join(REPO, ".cache", "kokoro")


def model_paths():
    d = model_dir()
    paths = [os.path.join(d, MODEL_FILE), os.path.join(d, VOICES_FILE)]
    missing = [p for p in paths if not os.path.isfile(p)]
    if missing:
        raise VoiceError("Kokoro model files missing: " + ", ".join(missing) + " (see docs/VOICE.md; env KOKORO_DIR overrides)")
    return paths


def model_id():
    from importlib.metadata import version
    return [f"{os.path.basename(p)}:{os.path.getsize(p)}" for p in model_paths()] + [f"kokoro-onnx:{version('kokoro-onnx')}"]


def espeak_data_path():
    import espeakng_loader
    d = os.path.realpath(espeakng_loader.get_data_path())
    if len(d.encode("utf-8")) < ESPEAK_LIMIT:
        return d
    short = os.path.join(REPO, ".cache", "espeak-ng-data")
    if len(os.path.realpath(short).encode("utf-8")) >= ESPEAK_LIMIT:
        raise VoiceError(f"espeak-ng data path is too long even as a copy: {short}. Move the repo to a shorter path.")
    stamp = os.path.join(short, ".source")
    if not (os.path.isfile(stamp) and open(stamp, encoding="utf-8").read() == d):
        shutil.rmtree(short, ignore_errors=True)
        shutil.copytree(d, short)
        open(stamp, "w", encoding="utf-8").write(d)
    return short


def trim(a, sr):
    """Cut below 2 % of peak, keeping 30 ms before and 80 ms after."""
    import numpy as np
    if not len(a):
        return a
    nz = np.where(np.abs(a) > np.abs(a).max() * TRIM_PEAK)[0]
    return a[max(0, nz[0] - int(KEEP_BEFORE * sr)): nz[-1] + int(KEEP_AFTER * sr)] if len(nz) else a


class Synth:
    """Loads the model on first use (a few seconds)."""

    def __init__(self):
        self._k = None

    def _load(self):
        if self._k is None:
            from kokoro_onnx import Kokoro, EspeakConfig
            self._k = Kokoro(*model_paths(), espeak_config=EspeakConfig(data_path=espeak_data_path()))
        return self._k

    def write(self, text, cfg, path):
        import soundfile as sf
        k = self._load()
        parts = parse_voice(cfg["voice"])
        unknown = [n for n, _ in parts if n not in k.get_voices()]
        if unknown:
            raise VoiceError(f"unknown voice {', '.join(unknown)}; available: {', '.join(k.get_voices())}")
        style = sum(k.get_voice_style(n) * w for n, w in parts)
        if cfg.get("pause_per_sentence"):
            import numpy as np
            parts = []
            for x in (y for y in re.split(r"(?<=[.!?])\s+", text.strip()) if y):
                # a one- or two-word sentence ("No.") alone is read badly ("now"): it stays attached to the next sentence
                if parts and len(parts[-1].split()) <= 2:
                    parts[-1] += " " + x
                else:
                    parts.append(x)
            chunks = []
            for part in parts:
                a, sr = k.create(part, voice=style, speed=cfg["speed"], lang=cfg["lang"],
                                 sentence_pause=cfg["sentence_pause"], clause_pause=cfg["clause_pause"])
                a = trim(a, sr)
                if chunks:  # trim() keeps 30 ms before / 80 ms after speech: the silence adds the rest of the pause
                    chunks.append(np.zeros(max(0, int((cfg["sentence_pause"] - KEEP_BEFORE - KEEP_AFTER) * sr)), dtype=a.dtype))
                chunks.append(a)
            audio = np.concatenate(chunks)
        else:
            audio, sr = k.create(text, voice=style, speed=cfg["speed"], lang=cfg["lang"],
                                 sentence_pause=cfg["sentence_pause"], clause_pause=cfg["clause_pause"])
            audio = trim(audio, sr)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        sf.write(path, audio, sr, subtype="PCM_16")
        return len(audio) / sr


# ---------------------------------------------------------------- speech check
def check_tokens(text):
    """Case/punctuation-free tokens, numbers as words; a path-like '/api' is read 'slash api'; 'hundred and' drops 'and'."""
    text = re.sub(r"(?<![\w/])/(?=[A-Za-z])", " slash ", text)
    out = []
    for w in text.split():
        for t in norm_tokens(w):
            if not (t == "and" and out and out[-1] == "hundred"):
                out.append(t)
    return out


def speech_diff(expected, heard):
    """[(expected words, heard words)] for every real difference. Word-splitting differences
    ('WebSockets' / 'web sockets', 'H A proxy' / 'HAProxy') are the same letters and pass."""
    a, b = check_tokens(expected), check_tokens(heard)
    blocks = []
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if op == "equal":
            continue
        if blocks and i1 - blocks[-1][1] <= 1 and j1 - blocks[-1][3] <= 1:     # join edits split by one matching word
            blocks[-1][1], blocks[-1][3] = i2, j2
        else:
            blocks.append([i1, i2, j1, j2])
    return [(" ".join(a[i1:i2]), " ".join(b[j1:j2])) for i1, i2, j1, j2 in blocks if "".join(a[i1:i2]) != "".join(b[j1:j2])]
