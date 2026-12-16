# Audio engine comparison

A (reference): D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\renders\audio
B: D:\my-works\video-lab\explainer-studio\.cache\scratch\mix-ep02

| check | A | B | B−A | tolerance | |
|---|---|---|---|---|---|
| master integrated LUFS | -14.10 | -14.10 | +0.00 | ±0.2 | ok |
| master true peak dBTP | -1.60 | -1.60 | +0.00 | ±0.2 | ok |
| master gain dB | 8.42 | 8.42 | +0.00 | ±0.5 | ok |
| pre-master integrated LUFS | -22.42 | -22.42 | +0.00 | ±0.2 | ok |
| BGM-only 28-35s (final-mix LUFS) | -29.48 | -29.48 | +0.00 | ±0.5 | ok |
| BGM-only 318-319s (final-mix LUFS) | -29.38 | -29.38 | +0.00 | ±0.5 | ok |
| BGM-only 335-337s (final-mix LUFS) | -29.28 | -29.28 | +0.00 | ±0.5 | ok |
| BGM-only 354-355s (final-mix LUFS) | -29.38 | -29.38 | +0.00 | ±0.5 | ok |
| BGM-only 368-369s (final-mix LUFS) | -29.58 | -29.58 | +0.00 | ±0.5 | ok |
| BGM-only 420-422s (final-mix LUFS) | -29.48 | -29.48 | +0.00 | ±0.5 | ok |
| BGM under VO S01 (final-mix LUFS) | -44.98 | -44.98 | +0.00 | ±0.5 | ok |
| VO-BGM margin S01 (dB) | 30.90 | 30.90 | +0.00 | ±0.5 | ok |
| BGM under VO S03 (final-mix LUFS) | -42.68 | -42.68 | +0.00 | ±0.5 | ok |
| VO-BGM margin S03 (dB) | 28.60 | 28.60 | +0.00 | ±0.5 | ok |
| BGM under VO S04 (final-mix LUFS) | -42.78 | -42.78 | +0.00 | ±0.5 | ok |
| VO-BGM margin S04 (dB) | 28.70 | 28.70 | +0.00 | ±0.5 | ok |
| BGM under VO S05 (final-mix LUFS) | -42.48 | -42.48 | +0.00 | ±0.5 | ok |
| VO-BGM margin S05 (dB) | 28.70 | 28.70 | +0.00 | ±0.5 | ok |
| BGM under VO S06 (final-mix LUFS) | -42.68 | -42.68 | +0.00 | ±0.5 | ok |
| VO-BGM margin S06 (dB) | 28.90 | 28.90 | +0.00 | ±0.5 | ok |
| BGM under VO S07 (final-mix LUFS) | -42.78 | -42.78 | +0.00 | ±0.5 | ok |
| VO-BGM margin S07 (dB) | 28.90 | 28.90 | +0.00 | ±0.5 | ok |
| BGM under VO S08 (final-mix LUFS) | -42.68 | -42.68 | +0.00 | ±0.5 | ok |
| VO-BGM margin S08 (dB) | 28.80 | 28.80 | +0.00 | ±0.5 | ok |
| BGM under VO S09 (final-mix LUFS) | -42.58 | -42.48 | +0.10 | ±0.5 | ok |
| VO-BGM margin S09 (dB) | 28.60 | 28.50 | -0.10 | ±0.5 | ok |
| BGM under VO S10 (final-mix LUFS) | -42.78 | -42.68 | +0.10 | ±0.5 | ok |
| VO-BGM margin S10 (dB) | 29.00 | 28.90 | -0.10 | ±0.5 | ok |
| BGM under VO S11 (final-mix LUFS) | -42.48 | -42.48 | +0.00 | ±0.5 | ok |
| VO-BGM margin S11 (dB) | 28.40 | 28.40 | +0.00 | ±0.5 | ok |
| BGM under VO S12 (final-mix LUFS) | -42.68 | -42.68 | +0.00 | ±0.5 | ok |
| VO-BGM margin S12 (dB) | 28.70 | 28.70 | +0.00 | ±0.5 | ok |
| BGM under VO S13 (final-mix LUFS) | -42.58 | -42.58 | +0.00 | ±0.5 | ok |
| VO-BGM margin S13 (dB) | 28.90 | 28.90 | +0.00 | ±0.5 | ok |
| VO offset S01 (frames) | +0.15 | +0.15 | | ±1 | ok |
| VO offset S03 (frames) | +0.14 | +0.15 | | ±1 | ok |
| VO offset S04 (frames) | +0.15 | +0.15 | | ±1 | ok |
| VO offset S05 (frames) | +0.16 | +0.15 | | ±1 | ok |
| VO offset S06 (frames) | +0.14 | +0.15 | | ±1 | ok |
| VO offset S07 (frames) | +0.15 | +0.15 | | ±1 | ok |
| VO offset S08 (frames) | +0.15 | +0.15 | | ±1 | ok |
| VO offset S09 (frames) | +0.16 | +0.15 | | ±1 | ok |
| VO offset S10 (frames) | +0.16 | +0.15 | | ±1 | ok |
| VO offset S11 (frames) | +0.16 | +0.15 | | ±1 | ok |
| VO offset S12 (frames) | +0.14 | +0.15 | | ±1 | ok |
| VO offset S13 (frames) | +0.16 | +0.15 | | ±1 | ok |

## Null test (A − B)

- stem vo 100 ms envelope, B vs A over 3311 windows: mean +0.00 dB, 95th percentile |Δ| 0.12 dB, max |Δ| 4.49 dB
- stem bgm 100 ms envelope, B vs A over 4243 windows: mean +0.03 dB, 95th percentile |Δ| 0.38 dB, max |Δ| 3.14 dB
- stem sfx 100 ms envelope, B vs A over 179 windows: mean -0.01 dB, 95th percentile |Δ| 0.05 dB, max |Δ| 0.55 dB
- stem vo: length A 20376016 / B 20376000 samples; block lag -16..17 samples; residual after alignment -67.0 dB re the signal (worst 1 s block at 138 s: -30.6 dB)
- stem bgm: length A 20375984 / B 20376000 samples; block lag 16..16 samples; residual after alignment -27.8 dB re the signal (worst 1 s block at 112 s: -14.4 dB)
- stem sfx: length A 20376016 / B 20376000 samples; block lag -16..56 samples; residual after alignment -12.7 dB re the signal (worst 1 s block at 369 s: 1.7 dB)
- master: length A 20376016 / B 20376000 samples; block lag -16..16 samples; residual after alignment -24.7 dB re the signal (worst 1 s block at 30 s: -3.4 dB)
