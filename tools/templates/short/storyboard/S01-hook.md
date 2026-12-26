# S01: Hook

One tall component (example: HostStory). All scenes of the short use the same one: they are one take, the cuts cannot be seen.

```scene
id: S01
type: custom
custom: HostStory
captions: off
lead: 15            # not less in the first scene: the voice-offset check looks 0.5 s before the voice
tail: 4
props:
  events:
    - { kind: open, at: scene_start, guests: 100 }
  words:
    - { lines: ["A few", "big words"], at: scene_start, until: scene_end }
```
