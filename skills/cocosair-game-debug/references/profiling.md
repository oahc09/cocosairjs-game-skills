# Profiling: measure, indict, then optimise

Order matters. Each step below either indicts a subsystem or clears it, so the expensive fix (batching rewrite, atlas pipeline, pass removal) is only spent where the numbers point. Technique choice itself belongs to `cocosair-performance`; this file owns the check order and what each number can and cannot prove.

## Step 0 — Fix the measurement conditions

- Same scene, same state, same viewport, same seed for every measurement. A frame time without its conditions is not comparable to anything.
- Warm up first: shader compilation and texture upload make the first seconds unrepresentative. Measure steady state, and say so.
- Note where you measured: real device, desktop GPU, or headless software rendering. The last one cannot support a performance claim at all — see [evidence-boundaries](evidence-boundaries.md).

## Step 1 — Split the frame

`profiler.showStats()` overlays the engine counters: FPS, frame time, game logic, physics, renderer, present, draw calls, dispatch calls, instance count, triangles, texture memory, buffer memory. There is no numeric readout API; read the overlay (or screenshot it into the evidence bundle). Counters refresh on a 500 ms gate, so do not chase per-frame jitter in the overlay.

Read the split before anything else:

| Dominant slice | Indictment | Next step |
|---|---|---|
| Logic | per-frame game code, allocation churn, update fan-out | profile the update path; check entity counts |
| Physics | body count, solver load, fixed-step backlog | reduce active bodies; check step settings |
| Renderer | draw submission: too many draws, state changes | Step 2 |
| Present | GPU-bound: fill rate, overdraw, big passes | Steps 4-5 |
| None, but FPS low | frame pacing / vsync / an idle wait | check frame-rate settings and on-demand pausing |

## Step 2 — Draw calls and batches

- Draw calls roughly equal to object count means no batching is happening. That is a routing fact for `cocosair-performance` (static merge, instancing, dynamic atlas), not something to hand-fix node by node.
- Know the traps before choosing: static batching does not preserve per-node materials; `UIStaticBatch` is inert, so "I enabled it and nothing changed" is expected; turning a dynamic atlas on mid-scene does not guarantee fewer draws.
- Re-measure after the change at the same state. "Should batch" is not a draw-call count.

## Step 3 — Textures and memory

- Texture memory from the overlay, plus a count of distinct textures: many small unbatched textures break batches and cost binds; a few huge ones cost memory and bandwidth.
- Growth across restarts is a leak, not a budget problem — go to the memory row in [symptom-routing](symptom-routing.md).
- Buffer memory climbing with particle/trail counts points at per-frame geometry rebuilds; check whether dynamic geometry is being re-uploaded whole.

## Step 4 — Pixel ratio

- Fragment cost scales with rendered pixels. `pixelRatioCap` (default 2) caps the density the canvas renders at; on a DPR-3 phone the default already saves work, and capping to 1.5 or 1 is often the cheapest large win on fill-bound scenes.
- Trade-off is legibility: text and thin geometry soften first. Screenshot at the target device size before and after; do not decide from a desktop monitor.
- Changing the cap goes through `createAirApp` options; invalid values fail startup with `AIR_E_PIXEL_RATIO_CAP`. Route `cocosair-performance` for the resolution chain.

## Step 5 — Post-process passes, one at a time

- Disable passes individually (bloom, depth of field, vignette, colour grade) and re-measure after each single change. The delta belongs to that pass; disabling all at once only proves the sum.
- A pass that costs little headless can cost a lot on a real mobile GPU, and vice versa. Pass budgets are real-device numbers or they are UNVERIFIED.
- If a pass must stay, shrink its input (half-resolution buffers) before cutting the effect; route the technique to `cocosair-rendering`.

## Step 6 — Confirm the win, keep the receipt

- Same conditions as Step 0, before/after numbers side by side: frame split, draw calls, texture memory, viewport, device.
- A change that helps one state can hurt another (batching that breaks per-node colour, atlas that delays first frame). Spot-check the neighbouring states: menu, gameplay, result.
- Record the numbers with the evidence bundle for `cocosair-game-qa`; a performance claim without its measurement conditions will be re-litigated later.

## Anti-patterns

- Optimising the slice you enjoy (shader micro-tweaks) while logic dominates the frame.
- Quoting headless frame times as performance evidence. They measure a CPU rasterizer.
- Comparing runs at different viewports, seeds, or warm-up states and calling the difference a regression or a win.
- Importing `profiler` without calling `showStats()` and claiming the panel was checked; or drawing a homemade DOM FPS counter instead of reading the engine counters.
