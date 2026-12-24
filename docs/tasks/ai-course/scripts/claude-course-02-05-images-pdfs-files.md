# Module 2, lesson 5: Images, PDFs and files

Status: draft v1 for the night run. **Asiri has not read this script yet**, so the video stays a draft until Asiri's review. Slug: `claude-course-02-05-images-pdfs-files`. Look: `night`. Voice, captions and rests as in the pilot. Narration = the plain paragraphs. On-screen notes = the `> screen:` lines.

**One everyday picture: a floor made of tiles. Claude sees a picture as a mosaic, tile by tile.**

The mystery: **Claude reads a long handwritten letter without a mistake, but gets the total on a simple receipt wrong. Why?**

---

## S01 · Hook
Mia's app reads receipts. You take a picture, and Claude tells you the total. For the demo, she tries something hard: an old handwritten letter. Claude reads every word. Impressive. So she launches the app. The next day, a user sends a simple printed receipt from a coffee shop. Eight dollars and eighty cents. And the app says: three dollars and eighty cents. A computer can read a hundred-year-old letter, but not a printed number? The model is the same. The code is the same. But something happened to the picture on its way.

> screen: a handwritten letter, lines light up as read ✓ · a printed receipt "TOTAL 8.80", the reply says "$3.80", dashed rose edge ✗ · tag "same model, same code"

## S02 · Title card (silent, 4 seconds)
> screen: "Images, PDFs and files" · "Module 2 · Messages API"

## S03 · A picture made of tiles
Think of a mosaic on a floor. From far away, you see a face. But it's really made of small square tiles. With many tiles, you can show every eyelash. With only a few, it's just a blurry shape. Claude looks at a picture in a similar way. It cuts it into little squares, twenty-eight by twenty-eight pixels each. Every square is one visual token, and you pay for it like any other input token. So a picture that's one thousand by one thousand pixels becomes thirty-six by thirty-six tiles. That's about thirteen hundred tokens.

> screen: a photo gets a grid, tiles flip in from the left · counter runs to 36 × 36 = 1,296 · the same photo with very few tiles next to it: only a blur · labels change: Tile → Visual token

## S04 · The mystery, solved
Now look at Mia's receipt. Before the app sent it, a helpful little function made the picture smaller, to save money. Much smaller. One hundred forty pixels on each side. That's five tiles by five tiles. Twenty-five tiles for a whole receipt. The eight became a gray smudge, and it could just as well be a three. Claude did its best with a picture nobody could read. The letter in the demo? Mia had sent it at full size. So here's the rule: if you can't read it at that size, Claude can't either. And the other direction is no problem. Pictures that are too large are shrunk for you.

> screen: the receipt shrinks to 140 × 140, a 5 × 5 grid lies on it, the "8" blurs into something like "3" ✗ · then the full-size receipt with many tiles, "8.80" sharp ✓ · counter 25 → 1,296 tiles · tag "can you read it? then Claude can too"

## S05 · How you send it
How does a picture get into the request? The content of a message can be a list of blocks. One block is the image, and the next one is your question. Put the image first, and the text after it. That usually works a little better. The image can travel in three ways. As text, encoded in the request itself. As a link that the API opens. Or as a file you've uploaded before. JPEG, PNG, GIF, and WebP all work. And some limits are good to know. Claude won't name a person from their face. And counting many small things is only approximate.

> screen: CodePanel, image block lights up, then the text block · three roads into the request: "in the request", "link", "uploaded file" · small notes "no names for faces", "counting: about right"

```python
content = [
    {"type": "image",
     "source": {"type": "url", "url": RECEIPT_URL}},
    {"type": "text",
     "text": "What is the total on this receipt?"},
]
reply = client.messages.create(
    model=MODEL, max_tokens=2000,
    messages=[{"role": "user", "content": content}],
)
```

## S06 · A PDF is read twice
PDFs work almost the same way. You only change the type from "image" to "document." But something nice happens inside. Every page is read twice. Once as text, so Claude gets every word. And once as a picture, so it also sees the charts, the tables, and the layout. That's why you can ask, "What does the chart on page four show?" But you also pay twice: for the text of the page, and for its picture. So if somebody only needs one chapter, send that chapter, not the whole book.

> screen: one PDF page splits into two layers: "text" and "picture", both slide into Claude · a chart on the picture layer lights up on "chart" · two small counters fill: text tokens, picture tokens · tag "send the pages you need"

## S07 · Upload once, use often
Now imagine a manual that a hundred people ask about. Sending the whole file a hundred times would be slow. For that, there's the Files API. You upload the manual once, and get back a file ID, like a number at a coat check. From then on, you just send the number. But be careful with one idea many people get wrong. The upload is free, and the request gets small. But Claude still reads the document each time. So you still pay for those tokens. To make the reading cheaper, add prompt caching. And never accept a file ID from a user. It could be the number of someone else's coat.

> screen: a coat check: the manual goes over the counter, a ticket `file_…` comes back · small tickets fly into many requests · "upload: free", "reading: input tokens, every time" · a stranger's ticket with ✗

```python
manual = client.files.upload(file=open("manual.pdf", "rb"))

block = {"type": "document",
         "source": {"type": "file", "file_id": manual.id}}
```

## S08 · Exam-style question (think pause)
Here's an exam-style question. An app answers questions about the same two-hundred-page PDF all day. The team uploads it with the Files API, and sends only the file ID. But the bill for input tokens hasn't changed. What should they add? A: upload the file again before each question. B: prompt caching for the document. C: put the question before the file ID. Pause and think. The answer is B. The file ID makes the request smaller, not the reading. Caching is what makes repeated reading cheap. And the question belongs after the document, so the start stays the same.

> screen: ExamCard "Exam-style question", hold about 90 frames, B turns green ✓, a short reason beside A and C
> question on screen: The same 200-page PDF all day, sent as a file ID. The input token bill hasn't changed. What should they add?

## S09 · Recap
Three things to remember. One: a picture is a floor of tiles. Too few tiles, and the details are gone. Two: a PDF page is read as text and as a picture, so send only the pages you need. Three: a file ID saves uploading, not reading. Mia removed the function that made the pictures so small. And the coffee costs eight dollars and eighty cents again. Which is a different problem.

> screen: StepList checklist, 3 ticks · tail 60

---

## Checks and sources (2026-12-24)
- 28 × 28 pixels per visual token, `⌈w/28⌉ × ⌈h/28⌉`: 1000 × 1000 = 36 × 36 = 1,296; 140 × 140 = 5 × 5 = 25. Large images are downscaled automatically. Formats, image before text, weak on images under 200 pixels, no naming of people, counting approximate: https://platform.claude.com/docs/en/build-with-claude/vision
- Extreme sizes are rejected, not shrunk (over 8000 × 8000 px or 10 MB on the Claude API). Small note on screen in S04.
- PDF: every page as text plus image, text typically 1,500 to 3,000 tokens a page, page image at most 1,568 tokens, up to 600 pages a request (100 with a smaller context window): https://platform.claude.com/docs/en/build-with-claude/pdf-support
- Files API: no beta header needed now, operations free, content priced as input tokens, never accept file IDs from users: https://platform.claude.com/docs/en/build-with-claude/files . Older SDK versions need `client.beta.files`. Check in the task that `client.files` exists in the installed SDK; if it does not, note it in the report and keep the code as it is (it follows the current docs).
- A long PDF with a real 200 pages can take 600,000 tokens or more. Keep numbers off the screen in S08.
