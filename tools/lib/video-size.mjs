// The two picture sizes of the engine (TASK-038). packages/kit/src/spec/build.ts refuses every other `size:` in episode.yaml; export checks the finished video.
export const SIZES = [[1920, 1080], [1080, 1920]];

/** '' when the video has the size of its episode.yaml and that is one of the two; else what is wrong */
export function sizeProblem(video, episode) {
  const want = [episode?.width ?? 1920, episode?.height ?? 1080];
  if (!SIZES.some(([w, h]) => w === want[0] && h === want[1])) return `episode.yaml size ${want.join('x')} is not ${SIZES.map((s) => s.join('x')).join(' or ')}`;
  return video.width === want[0] && video.height === want[1] ? '' : `size ${video.width}x${video.height}, need ${want.join('x')} (episode.yaml size)`;
}
