---
name: cocosair-game-graphics
description: "Polish a cocosairjs game spec-first: StyleRecipe, lighting rig, modeling, textures, scorecard, self-review. Use when it looks flat, plastic or cluttered."
license: MIT
compatibility: "Installed cocosair.js package or cocosairjs source checkout. Browser rendering requires WebGL 2; tooling requires Node.js >=18. Use host-provided tools and the user-authorized workspace."
allowed-tools: Read Edit Write Bash
when_to_use:
  - write the visual spec (StyleRecipe) before look code, polished tier
  - a playable game looks flat, muddy, cluttered or unfinished
  - judge a screenshot against a target look, dimension by dimension
  - set or check a technical-art budget for a target device
  - grade HDR output, or make day and night both readable
  - generate art procedurally instead of loading image files
  - models read as primitive toys, surfaces flat, shadows missing, actors float
  - subject too small for form layers to read, background flat or depthless
  - light flat at 3.5: ambient wash, one light total, no rim, white pool from a point light
  - polished look has no measured target, or a named reference look must be matched by mechanism
owns: [multi-candidate, reference-driven, style-recipe, visual-scorecard, self-review-loop, art-budget, lighting-recipe, color-grading, day-night-mood, procedural-art, modeling-form, surface-textures, subject-scale, backdrop-depth, shadow-grounding, post-process-degradation]
not_for:
  - effect choreography, particles and shader effects -> cocosair-game-vfx
  - HUD layout, menus and press feedback -> cocosair-game-ui
  - lighting, shadow and post-process API mechanics -> cocosair-rendering
  - material, uniform and GLSL mechanics -> cocosair-materials-effects
  - camera framing and projection -> cocosair-camera
  - batching and draw-call mechanics -> cocosair-performance
layer: game-production
metadata:
  author: "oahc09@gmail.com"
  version: "0.3.13"
  last-updated: "2026-12-20"
  description_zh: "cocosairjs 游戏视觉打磨：StyleRecipe 规格先行、建模形体层级、程序化表面纹理、阴影接地、六维评分卡与自校对闭环。用于画面平、塑料感、脏乱或未完成感强。"
---

# Game graphics: score the screen, then fix one dimension

Scope: how the whole frame reads and what it costs; engine mechanics live in routed engine skills, effect timing in `cocosair-game-vfx`, HUD structure in `cocosair-game-ui`. Polish starts after the loop is playable. HUD missing entirely is not a look problem — check the two-camera assembly (`cocosair-game-ui` world-hud-cameras) before scoring.

## Reference first (polished), then the StyleRecipe

Polished tier starts from measured references, not adjectives: at most 3 frames chosen by mechanism words (never story words), each assigned to the slots it governs, pixel-sampled (luminance percentiles, palette/accent shares under stated thresholds, depth-plane bands), mechanism extracted as ratios/hierarchies with keep/change before any slot is filled. Playable: optional, recommended when a dimension stalls at 3.5 twice. Mechanism only — never assets, layout or composition copied; gameplay readability outranks it, refusals recorded in keep/change. Protocol and worked example: [reference-driven](references/reference-driven.md).

## Multi-candidate (polished): screen directions, polish one
When budget allows, generate 2-3 complete candidates in pre-assigned directions (differing on ≥2 of: time-of-day light, palette/accent assignment, framing, subject memory point), screen by independent reviewer with scorecard + hard-gate vetoes, polish only the winner, keep losers on record. Protocol: [multi-candidate](references/multi-candidate.md).

## Spec first: the StyleRecipe

No look code before the spec. A StyleRecipe is a checkable visual spec: nine slots (Material / Light / Color-Grade / Composition / Camera / Motion / Audio / Interaction / Performance), each with parameters carrying units and a source grade (measured/derived/estimated/tuned/artistic) plus a keep/change list, wrapped in identity, mechanism facets, preview frames and check/bypass review. Polished tier: all nine slots before visual code. Playable tier: light recipe, at least Color-Grade / Light / Composition / Motion. Prototype: may skip, but declare the skip explicitly. Code exists to fulfil the recipe; screenshots first verify fulfilment, then score. Spec and build drift apart -> fix the spec first, then the code. Full discipline, template and worked examples: [style-recipe](references/style-recipe.md).

## Visual scorecard (summary)
Score a real screenshot 1-5 per dimension, half points allowed, each backed by visible evidence — never by intent or code.

Dimensions: Composition (subject first, scale bands met), Light & shadow (one direction, depth planes, contact), Material (distinct substances), Colour (dominant/supporting/accent roles), UI hierarchy (rank at a glance), Motion (hierarchy, not noise).

Bar for a polished claim: **every dimension >= 4.5**, no averaging away a weak one. Playable tier: every dimension >= 3.5 and no red line (unreadable text, occluded primary action, blank frame). Anchors and record format: [scorecard](references/scorecard.md).

## Self-review loop

1. Fix the shot: same camera, viewport, DPR, seed and game state every round.
2. Screenshot the real build; score all six dimensions against the target.
3. Change only the largest-gap dimension. Coupled tweaks are allowed only when logged as one change with one expected effect.
4. Re-shoot from the identical setup, re-score, keep before/after paired.
5. Repeat until the bar clears. Two rounds without improvement on the same dimension means stop and report the bottleneck honestly —
   what was tried, what blocks it (asset, engine limit, budget), what would unblock it.

Never claim the standard is met from a single flattering frame, and never compare shots taken at different sizes, states or times of day. Full loop discipline: [self-review-loop](references/self-review-loop.md).

## Scale and depth before detail

Measure projected actor size in the gameplay preview before spending on form or texture. Collector starting bands: player
9-14% of frame height, collectible 4.5-7%, hazard 7-11%; a player under 7% is a scale defect fixed by camera/subject/arena
scale, not more trim. Foreground, midground and background each need a value/saturation job, depth anchors and a flat-region
cap; fog or a named value-layer fake separates the background. Bands, conversion formula, readability test and check/bypass:
[scale-and-depth](references/scale-and-depth.md). Worked hero asset: [hero-crystal-warden](assets/examples/hero-crystal-warden/README.md).

## Modeling and textures: kill the toy look

Light and Material stall at 3.5 when actors are single generator shapes in flat colour.
[modeling](references/modeling.md) owns silhouette-first judgement, three-layer form hierarchy, lathe forms, density budget,
generator contract traps and shadow switches with degradation ladder. [textures](references/textures.md) owns procedural surface
vocabulary, the canvas -> `Texture2D` -> `builtin-standard` pipeline (`USE_ALBEDO_MAP`), gloss words, and the flat-colour audit
gating any Material score above 4. Polished tier: every hero/collectible/hazard class names form layers and surface vocabulary
in the recipe Material slot; shadows on unless budgeted off with a contact fake named instead.

## Lighting: the three-point rig (this was the 3.5 ceiling)

Light scored 3.5 in four consecutive polished rounds: every round shipped one directional plus untouched engine-default
ambient. The rig that breaks it — key, capped ambient, directional fill, rim, practicals, shadow quality, lux numbers, unit
formulas, flat-vs-recipe calibration pair — is [lighting](references/lighting.md). Non-negotiables: **cap the ambient**
(default `skyIllum` 20000 ≈ 44% of a 65000 key; dusk/night cap ≈15%, day ≈25%, ratio stated in the Light slot); **fill/rim
are `RangedDirectionalLight`s** (a second ordinary `DirectionalLight` is inert in legacy forward); **point lights are
physical** (default flux ≈75,600 lm, 1/d² — compute flux from nearest surface, verify with the overexposure hard gate);
shadows need every switch **and** quality parameters (PCF, texel budget, fixed-area vs CSM, contact blob). Greyscale
self-check before scoring Light: subject separates by value, shadow sides model form, one direction nameable.
Material choice is a look decision first: unlit for flat UI-like surfaces and silhouettes, standard PBR when light response sells
the substance. Texture macros differ per effect (`USE_TEXTURE` on unlit, `USE_ALBEDO_MAP` on standard); the wrong one renders flat
colour with no error (`cocosair-materials-effects`). HDR light magnitudes are physical (illuminance in the tens of thousands);
LDR-sized numbers in a custom shader render as near zero — a units bug, not a grading problem.

## HDR post-processing and grading

`createAirPostProcess(camera, options)` is the code-first HDR path: linear RGBA16F capture, multiscale Bloom, exposure, ACES /
Reinhard / none tone mapping, one sRGB output. Custom effects feeding it must emit linear radiance, values above 1 included — no
clamping, sRGB encode or tone mapping in their fragment output. Grade in this order: exposure for overall level, tone curve for
highlight rolloff, Bloom threshold so only true emitters glow, then palette. Bloom that lifts the whole frame is a threshold bug,
not a style.

Limits: WebGL2 forward only, one handle per camera, unsupported float attachments fail explicitly with no silent LDR fallback —
catching that is the caller's job (below). Inspect `post.info` for effective levels/samples. `attachAirBloom`/`attachAirVignette`
suit LDR scenes needing one cheap pass, not a full HDR chain.

## Day / night and procedural art

Treat each time of day as a named parameter set and interpolate the set; night is not day x 0.3, and day/night score separately.
No image pipeline required: draw offline on a 2D canvas, wrap `ImageAsset` -> `Texture2D` -> `SpriteFrame`, slice one atlas via
`rect`, seeded noise for reproducible screenshots. Traps: a shared `SpriteFrame` stretched by one node distorts every user (clone
per size or `SizeMode.CUSTOM`); atlas neighbours bleed without padding. [procedural-art](references/procedural-art.md).

## Budget and failure preflight

Keep a target-vs-actual table for draw calls, triangles, texture memory and post-process passes, measured with the profiler overlay
and the post handle's `info`, not estimated from scene-graph counts: [art-budget](references/art-budget.md). Headless frame times
are software rendering numbers; they never prove real-GPU performance. Any optional pass — HDR chain, DOF, a custom fullscreen effect — is guilty until proven on a real GPU: an exported setting class
does not prove the active pipeline runs it, and a headless pass does not prove the user's GPU compiles it. Preflight creation in a
try/catch, verify a non-blank frame with the pass on, and on any failure disable/dispose the handle and render direct. Degraded
plain rendering is a shippable state; a white or black screen is not.

## Reference map

- [How do I pick and measure references before the spec?](references/reference-driven.md) - selection, pixel extraction, derivation, mechanism acceptance
- [One direction or several?](references/multi-candidate.md) - candidate count vs budget, divergence axes, screening rubric and vetoes, winner-only polish
- [What is the visual spec before I write look code?](references/style-recipe.md) - nine slots, keep/change, check/bypass, template and examples
- [How do I score this frame?](references/scorecard.md) - dimensions, anchors, bars, red lines
- [How do I iterate without fooling myself?](references/self-review-loop.md) - shot discipline, before/after, bottleneck reports
- [What may this frame cost?](references/art-budget.md) - budget table format and measurement; [procedural-art](references/procedural-art.md) - canvas-to-sprite pipeline, atlas slicing, traps
- [Why do models read as toys / surfaces flat?](references/modeling.md) - silhouette, form hierarchy, lathe, shadows; [textures](references/textures.md) - vocabulary, pipeline, gloss, audit
- [Why do layers merge / background feel flat?](references/scale-and-depth.md) - projected-size bands, camera conversion, three depth planes, fog, empty-background caps
- [Why is light flat / stuck at 3.5?](references/lighting.md) - cause audit, engine light surface, three-point rig with lux ratios, ambient cap, point-light flux formula, shadow quality, greyscale check
