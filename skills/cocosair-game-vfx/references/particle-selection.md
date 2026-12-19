# Carrier selection: 2D particles, 3D particles, streaks, quads

Choose by space first (UI or world), then by what defines the silhouette,
then by determinism needs. API mechanics for every carrier below live in
`cocosair-2d-subsystems`; this page is the decision.

## Decision table

| Need | Carrier | Why |
|---|---|---|
| Burst in HUD/menu space | `ParticleSystem2D` | Canvas-layer renderer, plist-tuned, sorts with UI |
| Emitter in the 3D world | `createAirParticleSystem` (CPU) | Full lifecycle modules, trails, noise, limits |
| Huge counts, simple motion | `createAirParticleSystem` (GPU) | Analytical GPU particles; no trails/noise/limits |
| Ribbon behind one mover | `MotionStreak` | One trailing strip, no emitter bookkeeping |
| Tail per particle | CPU 3D particle trails | Each particle owns its trail geometry |
| Ring / beam / shockwave / flash | Mesh or sprite quad + shader/texture | Silhouette is geometry, not a particle cloud |
| Flipbook explosion, smoke puff | Sprite with procedural atlas frames | Cheap, art-directed, deterministic |

## ParticleSystem2D (UI space)

- Lives on the Canvas UI layer; the Canvas and its camera must exist
  before the emitter is assigned. It will not appear in the world layer
  and world effects will not appear in it.
- Configured by a plist dictionary parsed at runtime. Silent traps:
  lifespan key is `particleLifespan` (a `life` key does nothing); missing
  `startColorAlpha` / `finishColorAlpha` means invisible particles;
  emission rate is clamped to `totalParticles / life`.
- Blend trap: Creator-exported plist values 770 and 1 are out of range for
  the native blend-factor slots — the emitter simulates and draws nothing.
  Override via the renderer's `srcBlendFactor` / `dstBlendFactor`, or keep
  plist integers in native range. "Computes but no pixels" is this bug
  until proven otherwise.
- `custom = true` makes the component ignore the plist entirely.
- Determinism needs all three: replaced random generator
  (`math.setRandGenerator`), manual `simulator.step(dt)`, and a pinned
  assembler max delta. Missing any one, counts differ run to run.

## 3D particles via createAirParticleSystem (world space)

- Configure inside the `configure` callback, before activation: capacity,
  lifetime, rate, shape, space (local follows the emitter, world keeps
  emitted positions), trails. Do not parent or activate the node yourself.
- CPU mode: native lifecycle modules, texture animation, noise, velocity
  limits and trails. Material `builtin-particle`.
- GPU mode (`useGPU: true`): analytical particles with curve textures,
  material `builtin-particle-gpu`. Trail, noise or velocity-limit
  configuration throws instead of degrading, unsupported devices throw,
  and there is no automatic CPU fallback — choosing GPU is a commitment
  the degradation ladder must handle explicitly (degradation.md).
- Lifecycle: `pause()` retains, `play()` resumes, `stopEmitting()` drains,
  `stop()` clears. Destroy the node to release; shared textures/materials
  stay caller-owned.
- Verify pixels, not counters: a running emitter with a wrong material or
  layer reports healthy numbers and draws nothing.

## MotionStreak

- A plain trailing ribbon for one moving node: sword arcs, projectile
  tails, cursor trails. It is not an emitter; for sparks along the path,
  pair it with a small particle system.
- `texture` takes a raw `Texture2D`, not a `SpriteFrame`. Feeding a frame
  is a type error the compiler should catch — let it.
- Streaks read through width taper and alpha falloff; a constant-width,
  constant-alpha ribbon reads as a solid bar. Budget its transparent
  coverage like any other translucent layer.

## Shader quads and procedural sprites

Core shapes (ring, beam, shockwave, flash, slash) are geometry: a quad or
simple mesh with a custom shader (shader-vfx.md) or a procedurally drawn
texture (`cocosair-game-graphics` procedural-art). They are the cheapest
carrier, the most readable, and fully deterministic from normalised
progress. Reach for particles to decorate the shape's edge and contact
point, not to replace the shape.

## Layer and sorting discipline

- World effects: world layer, world camera. A `MeshRenderer` under the
  Canvas UI layer does not render — invisible 3D effect means check layer
  and camera visibility before touching materials or shaders.
- UI effects: Canvas layer only, using sprites, `ParticleSystem2D` or
  `MotionStreak`.
- Transparent sorting between overlapping effects is verified by
  screenshot at peak overlap, not assumed from creation order. If two
  effects must composite in a fixed order, separate them by layer/camera
  or merge them into one carrier; do not sprinkle depth tweaks hoping.
