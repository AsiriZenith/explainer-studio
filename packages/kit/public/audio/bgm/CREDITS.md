# BGM beds — sources and licences

All beds are mastered to **−16.4 LUFS integrated** (the level `ducking.ts` assumes: `TRACK_LUFS`), so one set of bed levels
(rest 0.186 ≈ −31 LUFS, ducked 0.033 ≈ −45 LUFS) applies to every bed. Pick one in `episode.yaml` (`bgm: { track: audio/bgm/<file> }`).
Beds shorter than the episode loop with a 3 s equal-power crossfade (`src/audio/bgmLoop.ts`).

| file | title | author | licence | length | source |
|---|---|---|---|---|---|
| `calm-ambient-piano.mp3` | Calm Ambient Piano Loop | Jadis0x | CC0 1.0 (no attribution required) | 86 s | https://freesound.org/people/Jadis0x/sounds/832628/ |
| `calm-lofi-ambient.mp3` | Calm Lofi Ambient | FortHell0 | CC0 1.0 (credit appreciated, not required) | 60 s | https://freesound.org/people/FortHell0/sounds/746329/ |
| `wandering-ambient.mp3` | Wandering | Andrewkn | CC0 1.0 | 290 s | https://freesound.org/people/Andrewkn/sounds/455855/ |
| `g-eazy-nba-type.mp3` | G Eazy NBA type (old stop-gap, beat-driven; not for the calm series) | Arulo | Mixkit Stock Music Free License | 104 s | see ATTRIBUTION.md |

Sourcing: `vendor/video-shotcraft/assets/scripts/sfx-source.py search/get --license cc0` (licence checked by the script at download:
`license: CC0-1.0`, `is_preview: true`, i.e. the 128 kbps MP3 preview Freesound serves; per-file metadata with hashes was kept in the
download manifest, not committed). Processing: gain to −16.4 LUFS (+ a peak limiter at −1 dBFS), re-encoded MP3 128 kbps; nothing else.
Freesound previews are lossy; for the published episode re-download the original WAV/FLAC if quality matters.
