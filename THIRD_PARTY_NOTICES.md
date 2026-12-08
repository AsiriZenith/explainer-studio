# Third-party notices

## Lemo-Opuscar (code adapted) — MIT License

`tools/lib/voice.py` and `tools/lib/voice_cmd.py` adapt ideas and code from `core/tts/tts.py` and `core/tts/asr_check.py`
of Lemo-Opuscar (https://github.com/lemomo-ai/lemo-opuscar), created by Lemomo (LemoLab). Only code (MIT) was used;
none of its documentation (CC BY-NC 4.0) is included.

Copyright (c) 2026 SecondFirst Pty Ltd, trading as LemoLab

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
documentation files (the "Software"), to deal in the Software without restriction, including without limitation the
rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit
persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the
Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE
WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

## Kokoro-82M (model and voices) — Apache License 2.0

Model by hexgrad (https://huggingface.co/hexgrad/Kokoro-82M). The ONNX export and voices file
(`kokoro-v1.0.onnx`, `voices-v1.0.bin`) come from the kokoro-onnx project by thewh1teagle
(https://github.com/thewh1teagle/kokoro-onnx; library MIT). Licence text: https://www.apache.org/licenses/LICENSE-2.0 .
The model files are not part of this repository.

## espeak-ng and phonemizer — GPL-3.0

Installed with pip as dependencies of kokoro-onnx (`espeakng-loader` ships espeak-ng; `phonemizer`). They are used
locally to turn text into phonemes and are **not redistributed** by this repository.
