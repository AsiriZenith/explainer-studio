// One take (TASK-038): several scenes, one picture that never stops. Every scene keeps its own script file, voice, sounds and word anchors, but the events of all
// scenes are put on ONE timeline (frames from the start of the video), so a cut between two of them cannot be seen: the next scene draws the very next frame.
// A component takes part when it has an entry here. Its props get `take: { start, total }`; it draws frame `take.start + frame` of the whole story.
import { hostTake } from '../custom/hostModel';

export type TakePart = { id: string; start: number; frames: number; props: Record<string, unknown> };
export type OneTake = (parts: TakePart[], total: number) => { problems: string[]; props: (part: TakePart) => Record<string, unknown> };
export const ONE_TAKE: Record<string, OneTake> = { HostStory: hostTake };
