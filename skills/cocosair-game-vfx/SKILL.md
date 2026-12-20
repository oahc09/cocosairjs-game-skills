---
name: cocosair-game-vfx
description: "Choreograph cocosairjs game effects: timed beats, particles, trails and custom shaders with degradation. Use for hits, skills, pickups and ambient effects."
license: MIT
compatibility: "Installed cocosair.js package or cocosairjs source checkout. Browser rendering requires WebGL 2; tooling requires Node.js >=18. Use host-provided tools and the user-authorized workspace."
allowed-tools: Read Edit Write Bash
when_to_use:
  - add or fix a hit, skill, pickup, explosion or ambient effect
  - an effect feels mushy, late, unreadable or hides the gameplay
  - choose between 2D particles, 3D particles, trails and shader quads
  - write a custom shader effect, or one renders black or invisible
  - an effect must survive weak GPUs without blanking the screen
owns: [effect-choreography, particle-selection, trail-selection, shader-vfx, effect-timeline, effect-budget, effect-degradation]
not_for:
  - whole-screen visual scoring and grading -> cocosair-game-graphics
  - HUD layout, menus and press feedback -> cocosair-game-ui
  - particle, streak and billboard API mechanics -> cocosair-2d-subsystems
  - material, uniform and GLSL mechanics -> cocosair-materials-effects
  - tween and clip API mechanics -> cocosair-animation-tween
  - gameplay rules and the fixed-step logic layer -> cocosair-gameplay
layer: game-production
metadata:
  author: "oahc09@gmail.com"
  version: "0.3.12"
  last-updated: "2026-12-20"
  description_zh: "cocosairjs 游戏特效：蓄势-释放-命中-余烬分拍编排、粒子与拖尾选型、自定义 shader 特效、确定性时间线与性能降级。用于打击、技能、拾取与氛围特效。"
---

# Game VFX: four beats, readable at peak, gone at rest

Scope: timed effects that communicate an event. Effect timing and amplitude budgets come from the StyleRecipe Motion slot when one exists (`cocosair-game-graphics` style-recipe); this skill choreographs inside those numbers. — what happened, where, and how strong. Whole-frame look and grading belong to
`cocosair-game-graphics`; the numbers an effect confirms belong to gameplay and UI. An effect that hides a telegraph, a target or
the HUD has failed however pretty it is.

## Choreography: gather -> release -> contact -> embers

Every effect is authored as four beats over its total duration T （蓄势 -> 释放 -> 命中 -> 余烬）:

| Beat | Share of T | Job |
|---|---|---|
| Gather | 0-25% | Anticipation: contract, charge, aim. Origin and direction readable; nothing has landed yet. |
| Release | 25-40% | Fastest expansion; peak silhouette and brightness near 35-45% of T. |
| Contact | 40-60% | Confirmation at the target: flash, ground response, brief hold so the result registers. |
| Embers | 60-100% | Decay and residue. By 100% the frame is back to rest, nothing opaque lingering. |

Duration classes: micro feedback 0.25-0.45s, standard hit 0.5-0.9s, skill or ultimate 1.2-2.5s, ambient loops beatless but capped.
Instant events (pickup) compress gather to 0-10% rather than deleting contact. Readability rules: silhouette before particles, one
focal point, direction encodes source -> target, colour is never the only signal, peak never whites out the whole screen. Detail:
[choreography](references/choreography.md).

## Choosing the carrier

- **UI-space bursts** (reward pops, button sparkles): `ParticleSystem2D` on the Canvas layer, plist-driven. Mind its silent traps —
  lifespan key is `particleLifespan`, colour alphas default to zero, Creator blend values 770/1 draw nothing. Mechanics:
  `cocosair-2d-subsystems`.
- **World-space emitters** (fire, spray, debris, rain): code-first 3D particles via `createAirParticleSystem`, configured before
  activation. CPU supports trails, noise and limits; GPU mode is analytical, rejects trail/noise/velocity-limit modules, and has no
  silent CPU fallback.
- **Trails**: `MotionStreak` for a ribbon behind one moving node; CPU 3D particle trails when each particle needs its own tail. Its
  texture is a raw `Texture2D`, not a `SpriteFrame`.
- **Core shapes** (ring, shockwave, beam, flash): a mesh or sprite quad with a custom shader or procedural texture. Particles
  decorate a shape; they rarely define one readably.

Selection table and sorting notes: [particle-selection](references/particle-selection.md).

## Custom shader effects

There is no `ShaderMaterial` and no runtime effect-YAML compiler: a custom effect is compiled EffectAsset JSON plus GLSL variants,
registered after `createAirApp`, then bound through a fresh `Material`. The browser consumes the `glsl3` variant. Hard gates before
any visual judgement:

1. Run the package's shader preflight (`preflightEffect` / `preflightEffects` from the `cocosair.js/shader-preflight` entry) when
   the installed package provides it — check its exports first. A preflight pass is bounded layout/identity checking, never GPU
   compilation proof.
2. Names and types match exactly: pass `program` equals the shader `name`; `setProperty` names are case-sensitive; a `FLOAT4` takes
   `Vec4`/`Color`, a sampler takes `Texture2D` (an `ImageAsset` or `SpriteFrame` there is a silent no-op); pack scalars into `vec4`
   members instead of guessing std140 padding; blend factors are numeric enums, not Creator strings.
3. Texture macros match the sampling path: `USE_TEXTURE` for unlit-style sampling, `USE_ALBEDO_MAP` for standard albedo. Wrong
   macro, flat colour, no error.

Then prove pixels in a real WebGL2 draw. Full path: [shader-vfx](references/shader-vfx.md).

## Advanced looks, honest routes

Depth-faded soft particles, volumetric light and caustics have no ready switch in the documented surface; promising them without
checking depth access in `cocosair-rendering` is how blank screens ship. Proven fakes: additive translucent shaft geometry for light
beams, a procedural caustic texture or shader scrolling on the receiver surface, alpha-faded small sprites instead of depth fading.
Each fake still needs the degradation ladder below.

## Deterministic timeline

Effect state lives in the pure logic layer — kind, start tick, duration in ticks, seed, target — advanced by the fixed step; the
renderer only reads normalised progress. Spawn and phase transitions are logic events a bot can assert from a snapshot; pixels are
verified separately by phase-sheet screenshots. Cosmetic randomness uses its own seeded stream, never the gameplay RNG. Stateful
native particles cannot be seeked backwards: reset and replay fixed ticks. Scalar tracks may use tweens (`cocosair-animation-tween`)
under the same single clock; hit-stop, camera shake and sound stay separate from the effect itself.

## Budget and degradation ladder

Budget per effect and in total: concurrent effects, particle capacity, trails, transparent screen coverage, extra passes. Measure
draws and triangles with the profiler overlay; headless frame times prove nothing about a real GPU. Degrade in steps — fewer
particles / lower resolution, drop trails and secondary layers, core shape plus contact flash only, then no effect but gameplay
feedback intact. Creation or compile failure of any optional pass disables that pass and renders direct, latched for the session:
never a white or black screen, never a retry every frame. Ladder and triggers: [degradation](references/degradation.md).

## Known trap

A `MeshRenderer` under the Canvas UI layer does not render, and its draw order against UI sprites is not a knob to tune. World
effects live in the world layer under the world camera; UI-space effects use sprites, `ParticleSystem2D` or `MotionStreak`. An
invisible 3D effect is a layer bug until proven otherwise — check that before touching the shader.

## Reference map

- [How is an effect timed?](references/choreography.md) - beats, duration classes, phase-sheet review
- [Which carrier fits?](references/particle-selection.md) - 2D vs 3D particles, streaks, shader quads
- [How does a custom shader effect ship safely?](references/shader-vfx.md) - EffectAsset path, preflight gate, uniform discipline
- [What happens on a weak GPU?](references/degradation.md) - budgets, ladder, failure latching
