# Audio engine comparison

A (reference): D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\renders\audio
B: D:\my-works\video-lab\explainer-studio\.cache\scratch\mix-ep01

| check | A | B | B−A | tolerance | |
|---|---|---|---|---|---|
| master integrated LUFS | -14.10 | -14.10 | +0.00 | ±0.2 | ok |
| master true peak dBTP | -1.80 | -1.80 | +0.00 | ±0.2 | ok |
| master gain dB | 8.27 | 8.27 | +0.00 | ±0.5 | ok |
| pre-master integrated LUFS | -22.27 | -22.27 | +0.00 | ±0.2 | ok |
| BGM-only 17-24s (final-mix LUFS) | -29.43 | -29.43 | +0.00 | ±0.5 | ok |
| BGM-only 293-294s (final-mix LUFS) | -29.83 | -29.83 | +0.00 | ±0.5 | ok |
| BGM-only 309-310s (final-mix LUFS) | -29.93 | -29.93 | +0.00 | ±0.5 | ok |
| BGM-only 322-324s (final-mix LUFS) | -29.93 | -29.93 | +0.00 | ±0.5 | ok |
| BGM-only 331-333s (final-mix LUFS) | -29.33 | -29.33 | +0.00 | ±0.5 | ok |
| BGM-only 374-376s (final-mix LUFS) | -29.33 | -29.33 | +0.00 | ±0.5 | ok |
| BGM under VO S01 (final-mix LUFS) | -49.63 | -49.63 | +0.00 | ±0.5 | ok |
| VO-BGM margin S01 (dB) | 36.00 | 36.00 | +0.00 | ±0.5 | ok |
| BGM under VO S03 (final-mix LUFS) | -42.63 | -42.63 | +0.00 | ±0.5 | ok |
| VO-BGM margin S03 (dB) | 28.80 | 28.80 | +0.00 | ±0.5 | ok |
| BGM under VO S04 (final-mix LUFS) | -42.83 | -42.83 | +0.00 | ±0.5 | ok |
| VO-BGM margin S04 (dB) | 28.60 | 28.60 | +0.00 | ±0.5 | ok |
| BGM under VO S05 (final-mix LUFS) | -43.03 | -43.03 | +0.00 | ±0.5 | ok |
| VO-BGM margin S05 (dB) | 29.00 | 29.00 | +0.00 | ±0.5 | ok |
| BGM under VO S06 (final-mix LUFS) | -42.83 | -42.83 | +0.00 | ±0.5 | ok |
| VO-BGM margin S06 (dB) | 28.90 | 28.90 | +0.00 | ±0.5 | ok |
| BGM under VO S07 (final-mix LUFS) | -42.93 | -42.93 | +0.00 | ±0.5 | ok |
| VO-BGM margin S07 (dB) | 29.20 | 29.20 | +0.00 | ±0.5 | ok |
| BGM under VO S08 (final-mix LUFS) | -42.63 | -42.63 | +0.00 | ±0.5 | ok |
| VO-BGM margin S08 (dB) | 28.80 | 28.80 | +0.00 | ±0.5 | ok |
| BGM under VO S09 (final-mix LUFS) | -42.83 | -42.83 | +0.00 | ±0.5 | ok |
| VO-BGM margin S09 (dB) | 28.40 | 28.40 | +0.00 | ±0.5 | ok |
| BGM under VO S10 (final-mix LUFS) | -42.93 | -42.93 | +0.00 | ±0.5 | ok |
| VO-BGM margin S10 (dB) | 29.00 | 29.00 | +0.00 | ±0.5 | ok |
| BGM under VO S11 (final-mix LUFS) | -42.83 | -42.83 | +0.00 | ±0.5 | ok |
| VO-BGM margin S11 (dB) | 28.90 | 28.90 | +0.00 | ±0.5 | ok |
| BGM under VO S12 (final-mix LUFS) | -42.93 | -42.93 | +0.00 | ±0.5 | ok |
| VO-BGM margin S12 (dB) | 28.90 | 28.90 | +0.00 | ±0.5 | ok |
| BGM under VO S13 (final-mix LUFS) | -42.53 | -42.63 | -0.10 | ±0.5 | ok |
| VO-BGM margin S13 (dB) | 28.60 | 28.70 | +0.10 | ±0.5 | ok |
| BGM under VO S14 (final-mix LUFS) | -42.93 | -42.93 | +0.00 | ±0.5 | ok |
| VO-BGM margin S14 (dB) | 29.10 | 29.10 | +0.00 | ±0.5 | ok |
| BGM under VO S15 (final-mix LUFS) | -42.73 | -42.73 | +0.00 | ±0.5 | ok |
| VO-BGM margin S15 (dB) | 29.00 | 29.00 | +0.00 | ±0.5 | ok |
| VO offset S01 (frames) | +0.15 | +0.15 | | ±1 | ok |
| VO offset S03 (frames) | +0.16 | +0.15 | | ±1 | ok |
| VO offset S04 (frames) | +0.15 | +0.15 | | ±1 | ok |
| VO offset S05 (frames) | +0.15 | +0.15 | | ±1 | ok |
| VO offset S06 (frames) | +0.15 | +0.15 | | ±1 | ok |
| VO offset S07 (frames) | +0.15 | +0.15 | | ±1 | ok |
| VO offset S08 (frames) | +0.16 | +0.15 | | ±1 | ok |
| VO offset S09 (frames) | +0.14 | +0.15 | | ±1 | ok |
| VO offset S10 (frames) | +0.15 | +0.15 | | ±1 | ok |
| VO offset S11 (frames) | +0.14 | +0.15 | | ±1 | ok |
| VO offset S12 (frames) | +0.15 | +0.15 | | ±1 | ok |
| VO offset S13 (frames) | +0.14 | +0.15 | | ±1 | ok |
| VO offset S14 (frames) | +0.14 | +0.15 | | ±1 | ok |
| VO offset S15 (frames) | +0.14 | +0.15 | | ±1 | ok |

## Null test (A − B)

- stem vo 100 ms envelope, B vs A over 3102 windows: mean -0.00 dB, 95th percentile |Δ| 0.09 dB, max |Δ| 3.85 dB
- stem bgm 100 ms envelope, B vs A over 3792 windows: mean +0.03 dB, 95th percentile |Δ| 0.46 dB, max |Δ| 3.96 dB
- stem sfx 100 ms envelope, B vs A over 277 windows: mean -0.02 dB, 95th percentile |Δ| 0.12 dB, max |Δ| 0.55 dB
- stem vo: length A 18209616 / B 18209600 samples; block lag -16..17 samples; residual after alignment -66.3 dB re the signal (worst 1 s block at 214 s: -28.2 dB)
- stem bgm: length A 18209584 / B 18209600 samples; block lag 16..16 samples; residual after alignment -26.9 dB re the signal (worst 1 s block at 324 s: -11.2 dB)
- stem sfx: length A 18209616 / B 18209600 samples; block lag -16..64 samples; residual after alignment -16.0 dB re the signal (worst 1 s block at 295 s: 11.2 dB)
- master: length A 18209616 / B 18209600 samples; block lag -16..17 samples; residual after alignment -21.6 dB re the signal (worst 1 s block at 321 s: -4.5 dB)
