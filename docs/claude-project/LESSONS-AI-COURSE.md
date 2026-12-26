# LESSONS — AI course "Build with Claude" (TASK-A01 to A03)

The rules for every lesson. They come from the pilot `claude-course-02-01-life-of-one-request` (called `ai-m02-l01-one-request` in tasks A02 and A03). Component fields are in `ENGINE-CAPABILITIES.md`, "The AI course".

## Look: `look: night`
| Colour | Means | Always with |
|---|---|---|
| Teal | active now: the marked code line, the folder that travels, the word in focus | |
| Blue | structure: boxes, edges, code panels | |
| **Orange** | **Claude, and nothing else**: its box, its replies, the `text` chip, the line on the title card | |
| Rose | failure | ✗ and a dashed edge |
| Light teal | right, finished | ✓ |
| Grey | past, or "not this one" (a wrong exam option is not a failure) | |

- Background: sky light in all modules; teal in the hook and the recap. One soft orange corner, on the title card only.
- No Claude logo and no Anthropic logo. The orange box is only a box with the word "Claude".
- `white` is not used. Components that show failures in coral stop the build; ask for them to be converted when a lesson needs one.

## Order of a lesson
1. **S01 hook** (with voice): a small, concrete problem. It asks, it does not explain. The tag repeats the question ("what is missing?").
2. **S02 title card**: silent, 4 seconds.
   The lesson title is never the same as the module name: the card shows both ("Module 0 · Start here", then "How this course works"). It is also the chapter line in the joined video.
3. The everyday picture, then the same picture with the real names (Chef becomes Claude, Folder becomes Request). Same places, new names.
4. Picture first, then the code that does the same.
5. **Exam-style question**: the question stands **alone** while the voice reads it, even for 19 seconds. Options appear when they are read. Then 3 seconds "Pause & think".
6. Recap with three ticks. No Subscribe, no "next lesson": lessons are joined into one long video.

## Picture
- One scene holds one component. Split a script scene at a sentence end when it needs two.
- Letters in the folder are 36 px. Keep a letter under about 25 characters, so a ✓ or ✗ fits beside it. The build measures it.
- Never show an old good result next to a new bad one. The old one turns grey with "last time" and loses its ✓.
- Numbers need a unit ("60 tokens") and "toy numbers" when they are invented.
- A tag has at most one accent word, and only that word is underlined. A tag without an accent word has no line. `accent` counts from 0: the first word is 0 (lesson 4.4).
- Text inside a `<g stroke=…>` takes that outline, also with `halo={false}`, and a small sign becomes unreadable. Put the text in its own `<g stroke="none">` (lesson 4.2).
- A time in a new component's YAML must end in `_at` (`works_until_at`, not `worked_until`). Else the phrase stays text, the picture gets NaN: a stray sign at the top left, and "react-dom-client" lines in the stills log. The build does not see it (lesson 4.3).
- A component must not have the word "night" in its code (a test reads it as a question about the look): call it "runs" (lesson 3.3). The same for the name of the component: `NightShift` had to become `LateShift` (lesson 5.6).
- An anchor takes the first place where its words are spoken. "The main agent" jumped back to "what the main agent reads"; add the next word ("The main agent decides"). The build does not warn (lesson 5.3).
- The voice says "read" as "red" in some sentences ("It has to read large files"). Before `make`, phonemize every sentence with "read" (`kokoro_onnx.tokenizer.Tokenizer().phonemize`) and fix it in `lexicon.yaml` with the next word: `"to read large": "to reed large"` (lesson 5.4).
- An invoice, a customer or a price that comes back keeps its values in every scene. Another case gets another name (lesson 3.3).
- Code: at most 14 lines; a short note beside the line that the voice explains. The note names the thing it means ("messages = the list from request 1"), because it stands at the end of the line.

## Voice
- EP05's voice and settings. Every sentence that ends inside quotation marks needs `drop_closing_quotes: true` (in the template), or the voice runs into the next sentence.
- "Maya" before a vowel sounded like "Mayer": the template's `lexicon.yaml` fixes it. Add each new fix there, for the next lesson too.
- A very short sentence that ends in "error" ("There's no error.") was heard as "era" (lesson 1.2). Join it to the sentence before it with a phrase in `lexicon.yaml`: `"It all fits. There's no error": "It all fits; there's no error"`. Other spellings of the word did not help.
- "CI," with a comma after it was spoken like "sigh" (lesson 2.8). In the lesson's `lexicon.yaml`, use the phrase with its next word: `"CI, continuous": "see eye, continuous"`. "your CI robot" was right without help.
- "you'd tell" lost its d and was heard as "you tell" (lesson 3.1): fixed in the template. A short question that ends in "people?" was heard as "peoples": in the lesson's `lexicon.yaml`, a full stop helps (`"many people?": "many people."`).
- The option letter "A" before a verb ("A is a very large sign") is spoken like the small word "a" (lesson 5.5). In the lesson's `lexicon.yaml`: `"A is a very large": "Eigh is a very large"`. "A:" with a colon was right without help.
- Right without help: API, "messages dot create", max tokens, stateless, sorbet, Lisbon.
- The speech checker sometimes mishears good audio. Listen first; if it is right, write `asr:` in the scene.
- In `asr:` write numbers as the checker prints them ("2 ,500", "$400"), or it still reports a difference.
- What the voice says about the course must be visible on the road: no "those modules" when no module has that name (lesson 0.1).
- The checker can invent an ending ("Thank you for watching!") when the file stops right after the last word. Check the last sentence alone; if that is heard correctly, put the invented words in `asr:` with a note.

## Way of working
0. Run the tools with `.venv\Scripts\python`; the system Python has no Kokoro voice.
1. `studio new` → script → voice → storyboard.
2. **`studio stills` before the first render.** Look at every scene at full size and at the phone sheets.
3. **Fresh-eyes check on those stills**, by someone who has not seen the script. Fix one round. In the pilot this check came after the render and cost a second round of 11 minutes.
4. `make --until draft`, Asiri watches, `storyboard\APPROVED`, `make --until final`. The final renders every scene again.
   Small word changes after the draft: change the scene's script, the script in `docs/tasks/ai-course/scripts/`, and the storyboard anchors (`at:`, `until:`) that use the old words. `make --until align` then makes a new voice only for that scene.
5. Several lessons: `studio queue … --until draft` overnight; read the table in `ai\claude-course\_full-course\queue-log.md` in the morning.
6. Only one render at a time on this PC. The same for `studio stills` and `look-regression`: two at once disturb each other (TASK-037).
