# EP05 thumbnail prompts (ChatGPT image, 16:9)

Same recipe as EP03 and EP04: subject on the right, empty dark left side, no text in the picture. The engine adds the words later.
Make one picture per prompt and save them as `youtube\thumb-src-1.png`, `-2.png`, `-3.png` in the EP05 episode folder (after Claude Code has created it).

## 1 (main) · text overlay: "DATABASE / FULL?"
Wide 16:9 YouTube thumbnail background, 1920x1080. On the right side, one large glossy database cylinder made of three stacked discs, glowing violet, so overfull that bright yellow paper receipts burst out of its top and spill down its sides. Deep navy blue to black background, soft teal and violet rim light, clean modern 3D style, high contrast, simple shapes. Keep the left 45% of the image empty and dark for text. No text, no letters, no numbers, no logos, no people.

## 2 · text overlay: "3 DATABASES / 1 BUSY"
Wide 16:9 YouTube thumbnail background, 1920x1080. On the right side, three identical database cylinders side by side. Two are calm, dim teal and almost asleep. The third is glowing hot coral-red, overloaded, with a stream of bright particles pouring only into it. Deep navy blue to black background, soft violet rim light, clean modern 3D style, high contrast, very simple. Keep the left 45% of the image empty and dark for text. No text, no letters, no numbers, no logos, no people.

## 3 · text overlay: "SPLIT IT / RIGHT"
Wide 16:9 YouTube thumbnail background, 1920x1080. On the right side, one large glowing violet database cylinder cut cleanly into three vertical slices that are moving apart, with bright yellow light shining from the cuts and thin teal beams between the slices. Deep navy blue to black background, clean modern 3D style, high contrast, simple shapes. Keep the left 45% of the image empty and dark for text. No text, no letters, no numbers, no logos, no people.

## Overlay settings (for Claude Code)
```json
[
  { "lines": ["DATABASE", "FULL?"], "accent": 1, "size": 150, "background": "youtube/thumb-src-1.png" },
  { "lines": ["3 DATABASES", "1 BUSY"], "accent": 1, "size": 125, "background": "youtube/thumb-src-2.png" },
  { "lines": ["SPLIT IT", "RIGHT"], "accent": 1, "size": 150, "background": "youtube/thumb-src-3.png" }
]
```
The sizes are a first guess. Check that every line fits on the left side.
