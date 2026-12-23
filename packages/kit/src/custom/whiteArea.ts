// The free area of a course scene (TASK-A02): under the module label, and above the bottom band only when the scene has a tag or a chip.
export const freeArea = (p: { tags: unknown[]; chips: unknown[] }) => ({ top: 150, bottom: p.tags.length + p.chips.length > 0 ? 870 : 970 });
