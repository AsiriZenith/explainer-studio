# EP06 thumbnail prompts (ChatGPT image, 16:9)

Same recipe as EP03 to EP05: subject on the right, empty dark left side, no text in the picture. The engine adds the words later.
Make one picture per prompt and save them as `youtube\thumb-src-1.png`, `-2.png`, `-3.png` in the EP06 episode folder (after Claude Code has created it).

## 1 (main) · text overlay: "1 PIZZA / PAID TWICE?"
Wide 16:9 YouTube thumbnail background, 1920x1080. On the right side, one large glossy pizza slice floating above a dark smartphone, and two identical glowing violet blank bank cards flying out of the phone, one behind the other. Deep navy blue to black background, violet and emerald green rim light, warm yellow glow on the pizza, clean modern 3D style, high contrast, simple shapes. Keep the left 45% of the image empty and dark for text. No text, no letters, no numbers, no logos, no people.

## 2 · text overlay: "DID IT / WORK?"
Wide 16:9 YouTube thumbnail background, 1920x1080. On the right side, two glossy rounded server boxes, one bright blue and one violet, joined by a glowing line of light that is broken in the middle, with a small bright envelope shattering into pieces at the break. Deep navy blue to black background, soft emerald and violet rim light, clean modern 3D style, high contrast, very simple. Keep the left 45% of the image empty and dark for text. No text, no letters, no numbers, no logos, no people.

## 3 · text overlay: "1 FAILS / ALL FALL"
Wide 16:9 YouTube thumbnail background, 1920x1080. On the right side, a row of five tall glossy server towers falling like dominoes. The first one glows coral-red, the next ones are tilting, and the last ones still stand and glow blue and emerald green. Deep navy blue to black background, violet rim light, clean modern 3D style, high contrast, simple shapes. Keep the left 45% of the image empty and dark for text. No text, no letters, no numbers, no logos, no people.

## Overlay settings (for Claude Code)
```json
[
  { "lines": ["1 PIZZA", "PAID TWICE?"], "accent": 1, "size": 130, "background": "youtube/thumb-src-1.png" },
  { "lines": ["DID IT", "WORK?"], "accent": 1, "size": 150, "background": "youtube/thumb-src-2.png" },
  { "lines": ["1 FAILS", "ALL FALL"], "accent": 1, "size": 145, "background": "youtube/thumb-src-3.png" }
]
```
The sizes are a first guess. Check that every line fits on the left side.
