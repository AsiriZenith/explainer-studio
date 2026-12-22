# EP04 thumbnail prompts (ChatGPT image, 16:9)

Same recipe as EP03: subject on the right, empty dark left side, no text in the picture. The engine adds the words later.
Make one picture per prompt and save them as `youtube\thumb-src-1.png`, `-2.png`, `-3.png` in the EP04 episode folder (after Claude Code has created it).

## 1 (main) · text overlay: "DATABASE / DEAD?"
Wide 16:9 YouTube thumbnail background, 1920x1080. On the right side, one large glossy database cylinder made of three stacked discs, cracked and switched off, dark grey with a few glowing coral-red cracks and a thin wisp of smoke. Behind it, slightly smaller, a second identical cylinder glowing bright teal, fully alive, as if it is taking over. Deep navy blue to black background, soft teal and violet rim light, clean modern 3D style, high contrast, simple shapes. Keep the left 45% of the image empty and dark for text. No text, no letters, no numbers, no logos, no people.

## 2 · text overlay: "ORDER 10 / IS GONE"
Wide 16:9 YouTube thumbnail background, 1920x1080. On the right side, a tall neat stack of nine glowing teal paper receipts floating in the air, and above them one empty slot shown as a dashed bright yellow outline where a tenth receipt should be, with small yellow particles drifting away from it. Deep navy blue to black background, soft violet rim light, clean modern 3D style, high contrast, very simple. Keep the left 45% of the image empty and dark for text. No text, no letters, no numbers, no logos, no people.

## 3 · text overlay: "1 WRITES / 2 COPY"
Wide 16:9 YouTube thumbnail background, 1920x1080. On the right side, one large open notebook glowing violet with a bright yellow pen above it, and two smaller open notebooks below it glowing teal, connected to the large one by two thin beams of light. The pages show only simple blank glowing lines, no writing. Deep navy blue to black background, clean modern 3D style, high contrast, simple shapes. Keep the left 45% of the image empty and dark for text. No text, no letters, no numbers, no logos, no people.

## Overlay settings (for Claude Code)
```json
[
  { "lines": ["DATABASE", "DEAD?"], "accent": 1, "size": 150, "background": "youtube/thumb-src-1.png" },
  { "lines": ["ORDER 10", "IS GONE"], "accent": 1, "size": 150, "background": "youtube/thumb-src-2.png" },
  { "lines": ["1 WRITES", "2 COPY"], "accent": 1, "size": 150, "background": "youtube/thumb-src-3.png" }
]
```
The sizes are a first guess. Check that every line fits on the left side.
