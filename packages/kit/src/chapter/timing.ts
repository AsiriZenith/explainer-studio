// Pure chapter-title timing (no React): used by ChapterTitle (render) and the spec build (anchor `demote`).
export const DEMOTE_FRAMES = 26;
export const CHAPTER_CONTENT_DELAY = 12; // content grows from demote + 12 (card: zero-gap hand-over)

/** Chars of the hero reveal → frames until the last char has risen (TextReveal rise, each 16, gap 1.6). */
export const chapterRevealFrames = (title: string) => Math.ceil(16 + 1.6 * (title.length - 1));

/** Frame the demotion starts: reveal + rise + 20f stand. */
export const chapterDemoteAt = (title: string, reveal = 0) => reveal + chapterRevealFrames(title) + 20;
