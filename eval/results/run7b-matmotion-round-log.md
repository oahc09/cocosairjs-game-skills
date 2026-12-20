# v0.3.10 material + motion rounds (run7-b, winner B) — 2026-12-20

Baseline v0.3.9 paired mean 3.83, material 3.5 / motion(still) 3.5 floor.
Reviewer shortfalls: generic cone pines, checker repetition, harsh
medallion ring, moon against top-right UI. Direction/play unchanged.
Cap 6 rounds, one mechanism each, hard gates every round
(draw ≤190 all states incl. menu, overexposure, safe area via
quality-gates.mjs), stop after 2 consecutive no-gain rounds.
Capture: frozen-view still (reset7, move .4/-.6, step36 — collect peak
state) + menu snapshot; filmstrip = 8 frames, view clock advanced
350 ms then frozen per frame (headless screenshot ~20 s/frame would
otherwise smear timing). CDP captureScreenshot (Playwright screenshot
took ~120 s/frame under CPU contention).

## Before (v0.3.9 state)
- still: before-playing.png / before-menu.png; film: before-film-*.png
- draw: menu 190, playing(collect-peak, frozen) **192 — over budget**
  (floor3 final 183 was post-burst; peak with 8 shards+ring+floater
  exceeds 190). Gates: 5 PASS / 2 REPORT / 1 FAIL(budget).
  Overexposure near-white 0.10%, lighting mean 0.166 p50 0.129.
- This peak overage is a real defect the material rounds must repair
  (pine draw saving), not a capture artefact: shards/ring/floater are
  simultaneously active in real play at collect moment.

## R1 material — pine canopy (hypothesis)
Two smooth cones/tree read generic. Replace with one tiered canopy mesh
per tree: 5 drooping skirt ledges, per-segment radius modulation
(sin5+sin11+seeded jitter), flat shading, per-tree asymmetry/lean/rotY,
3 tint variants; needle texture redrawn as 5 tier bands (dark skirt,
fan strokes, frost at band top), tiling 4×1.
Expected: irregular tiered silhouette; draw −13 (peak 192→~179).

R1 result: KEEP. Tiered irregular silhouettes, no longer smooth cones;
draw menu 177 / playing-peak 179 (budget repaired), gates 6 PASS/2 REPORT,
near-white 0.10%, lighting mean 0.165. Screenshot r1-pine-playing.png.

## R2 material — floor tiling (hypothesis)
Checker parity + uniform 1u slabs repeat. Irregular slab grid (unequal
fractions, per-slab random tint, wobbly seams, partial bevels, larger
1.6u slabs via tiling 2.6x1.9, 1024 texture, cyan intersection dots
removed) + one non-tiled wear overlay plane (unique mottling, worn
centre path, edge falloff). Expected: no board read; draw +1.

R2 result: KEEP. Checker/board read gone; large irregular slabs +
mottling + edge falloff. Draw menu 178 / peak 180, gates 6 PASS/2 REPORT,
near-white 0.10%, lighting mean 0.167 p50 0.133. r2-floor-playing.png.

## R3 material — painted anchors: medallion + moon (hypothesis)
Hard glowing ellipse ring -> broken arc segments + rune ticks + wear
erasure + inner gradient (additive, lower alpha), scale 6.4->7.0.
Moon canvas (700,262)->(638,284): projection ~1.82 screen px/canvas-x-px
moves it ~113px left and ~22px down, clear of Pause/Restart buttons;
halo 190->165. Verify moon centroid in screenshot top band.

R3 result: KEEP. Moon clear of buttons, medallion broken rune ring
merges with slabs. Draw menu 178 / peak 180, gates 6 PASS/2 REPORT,
near-white 0.10%, lighting mean 0.165. r3-anchors-playing.png.

## R4 motion — environment layer (hypothesis)
Fireflies 4->9 with lissajous drift + cubed blink envelope; 3 mist
bands drifting/breathing behind walls; lantern sway amp up, ground
pool phase-lags globe by 0.7 rad; crystal breathing two-frequency
with glow counter-phase. Draw +8 (peak ~188). Filmstrip + frame diff
vs before (adjacent changed>8 ~2.3%/frame).

R4 result: KEEP. Draw menu 186 / peak 188, gates 6 PASS/2 REPORT,
near-white 0.10%. Film adjacent changed>8 mean 2.50% (before 2.33%),
meanAbsDiff 1.46 (before 1.32); film end player identical to before
(view-only). r4-env-filmstrip.png / r4-env-film-diff.txt.
Moon centroid measured: (966,30) -> (852,51), buttons start x=1098.

## R5 motion — subject layer (hypothesis)
View-yaw turn lag (exp chase 6.5/s, snap when frozen for stills),
spring-damper lean with slight overshoot (9deg fwd / 7.5 side),
hood + scarf counter-yaw from turn rate, hem flare with speed,
collect stretch vertical (xz shrink, y +1.7x pop). No draw change.

R5 result: KEEP (qualitative; global frame diff 2.48% ~ R4 2.50%,
subject turn-lag/lean not separable in whole-frame diff — honest
limit). Draw menu 186 / peak 188, gates 6 PASS/2 REPORT.

## R6 motion — feedback layer (hypothesis)
Collect: delayed echo ripple (+0.13s, smaller), burst shards staggered
0/35/70/105ms with drag+gravity, per-shard spin; floater ease-out
rise + drift. Hit: shake 0.34s exponential decay amp, lower freq.
Draw peak +1 echo ring (~189). Evidence: collect/hit 4+4 frame
sequence (110ms steps) instead of drive filmstrip (drive sequence
never collects/hits, score 0).

R6 result: KEEP. Gates 6 PASS/2 REPORT, near-white 0.10%, draw menu
186 / playing-at-collect-instant 182 (staggered shards+echo inactive),
computed collect peak 189 (188 pre-echo +1) <=190. Collect sequence
adjacent changed>8: 1.38/2.11/1.62% (peak mid = echo ripple); hit
sequence 6.71/4.67/2.79% decaying (exp shake+vignette). Sequence
r6-feedback-sequence.png.

## Final (after R1-R6)
- States draw: menu 186, playing 182, paused 182, won 181, over 187;
  computed collect peak 189. All <=190. Win/over bots reach won/over.
- Gates after: 6 PASS / 2 REPORT, near-white 0.10%, lighting mean
  0.167 p50 0.137 p95 0.384, uiRects inside safe margin.
- Clean after filmstrip (fresh page; first attempt polluted by bot
  floaters/vignette under frozen view, discarded): adjacent changed>8
  mean 2.28% vs before 2.33%, meanAbs 1.29 vs 1.32 — whole-frame diff
  does NOT prove motion gain (phase-sensitive proxy; R4 measured
  2.50% same method). Motion evidence is the filmstrips + feedback
  sequence + timing parameters, not the diff number.
- Playwright: 5 passed (menu/HUD, determinism, keyboard+P, win, lose),
  zero pageerror. Typecheck (local) + exact dist build every round.
- No failed rounds; no two consecutive no-gain rounds (R5 gain
  qualitative only, recorded as such). Real-GPU/touch/audio UNVERIFIED.
