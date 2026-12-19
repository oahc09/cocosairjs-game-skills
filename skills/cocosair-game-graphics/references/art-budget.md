# Technical-art budget: target vs actual, measured

A budget is a table filled from measurements on a named scene, not a
feeling about scene-graph size. Set targets per device class before the
polish pass; a look that only fits the developer's desktop is a prototype
look.

## Table format

```text
Scene/state: <worst-case gameplay frame>   Target device: <class>
Viewport/DPR: <size, pixelRatioCap>        Build: <identity>

Item                  Target   Actual   Source            Verdict
Draw calls            <= 80    63       profiler overlay  OK
Triangles             <= 300k  412k     profiler overlay  OVER
Texture memory        <= 64MB  51MB     profiler overlay  OK
Buffer memory         <= 32MB  18MB     profiler overlay  OK
Post passes           <= 3     2        post handle info  OK
Post intermediates    <= 6     5        post handle info  OK
Shadow casters        <= 40    37       scene audit       OK
Local lights          <= 8     6        scene audit       OK
Transparent coverage  <= 25%   ~40%     frame inspection  OVER
```

Rules: every actual has a source; "estimated" is allowed only for
transparent coverage and must say so; an OVER row needs a decision
(fix, raise target with a reason, or degrade) before the look is claimed.

## How to measure

- `profiler.showStats()` overlay reports draw calls, triangles, texture
  and buffer memory, refreshed on a wall-clock gate — let it settle, and
  measure the busiest gameplay state, not the menu. There is no numeric
  readout API to scrape instead; read the overlay or count in code.
- The HDR post handle's `info` reports effective width/height, levels,
  samples and owned target/material counts. Requested MSAA samples are not
  effective samples; record the effective number.
- Draw calls equal to object count means batching is not happening;
  routes (static merge, instancing, dynamic atlas) live in
  `cocosair-performance`. This skill sets the number, that skill hits it.
- Texture memory math for planning: width x height x bytes-per-pixel,
  plus roughly a third again for a full mip chain. An uncompressed
  1024x1024 RGBA texture is 4MB, ~5.3MB with mips. HDR intermediates are
  RGBA16F: a 1920x1080 target is ~16.6MB before Bloom levels.
- DPR is a budget lever: fragment cost scales with pixel count. Capping
  pixel ratio usually buys more than shaving geometry on fill-bound
  scenes; lowering resolution scale costs text legibility instead.

## Starting targets (negotiate, do not worship)

These are starting points for a first table, to be replaced by measurements
on the real target device. They are not engine limits.

| Device class | Draws | Triangles | Texture mem | Post passes |
|---|---|---|---|---|
| Tiny viewport (364x384 class) | <= 60 | <= 150k | <= 32MB | <= 1 |
| Mobile web | <= 100 | <= 400k | <= 96MB | <= 2 |
| Desktop web | <= 250 | <= 1.5M | <= 256MB | <= 4 |

Transparent overdraw deserves its own row on every class: stacked
translucent layers (water, glass, glow sprites, fog cards) cost fill, not
draws, and a scene inside its draw budget can still be fill-bound. Estimate
coverage from the worst frame: how much of the screen is covered by two or
more transparent layers?

## Evidence honesty

- Headless software-rendering frame times do not transfer to real GPUs.
  Report them as launch/render-existence evidence only.
- A profiler screenshot from the menu proves the menu's cost. Label the
  state every number came from.
- If no real device was measured, the verdict column says UNVERIFIED for
  frame-time claims even when counts are inside target. Counts are
  portable; milliseconds are not.
- Budget changes are decisions: record who raised a target and why, next
  to the table, or the table quietly inflates every polish round.
