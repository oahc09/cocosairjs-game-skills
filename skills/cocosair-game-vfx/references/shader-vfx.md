# Custom shader effects: EffectAsset path with hard gates

Mechanics authority: `cocosair-materials-effects`. This page is the safe
production path for a game effect shader: what format it is, what must be
checked before it ships, and which silent failures to expect.

## What a custom effect actually is

- No `ShaderMaterial`, no runtime `.effect` YAML compiler. The input is
  already-compiled EffectAsset JSON: techniques/passes, property
  declarations with numeric type ordinals, shader entries with GLSL
  variants, defines/attributes/blocks/sampler metadata.
- The browser (WebGL2) consumes the `glsl3` variant. A beautiful `glsl4`
  master that was never converted or checked as `glsl3` proves nothing.
  In `glsl3`, declare and write your own fragment output; `gl_FragColor`
  does not exist there.
- Registration sequence: after `createAirApp`, build the asset from the
  JSON (`Object.assign(new EffectAsset(), json)`), call `onLoaded()`, then
  a fresh `Material` with `initialize({ effectAsset })`, then
  `setProperty` and bind to the renderer. Re-initialising a material that
  already has passes warns and changes nothing — use a fresh material.
- Changed shader source or layout needs a new program identity. On
  current runtimes, omitting the explicit hash lets registration derive
  it from content; reusing a stale hash or name for different source is
  how the second effect silently renders the first one's program.
  Confirm the installed bundle's contract before relying on either.

## Gate 1: shader preflight (hard gate)

When the installed package provides the `cocosair.js/shader-preflight`
entry, run `preflightEffect` / `preflightEffects` on the compiled JSON
before binding any material. Check the package's actual exports first —
an older tarball may not carry the entry, and then the gate is the
runtime compile plus screenshot below, labelled as such.

Read the report honestly:

- `failed` — a definite bounded error. Stop and fix; do not ship around it.
- `unknown` — macros/includes or layouts outside the checked scope.
  Resolve by simplifying the effect or verifying that exact path at
  runtime; do not read it as a pass.
- `passed` — identity and bounded layout checks only. It is never GLSL
  compilation, render correctness, or GPU proof.

## Gate 2: naming and type discipline

- Pass `program` must equal the shader entry `name`, character for
  character. Property names are case-sensitive; an undeclared name warns
  once and writes nothing.
- Types must match the declaration exactly: `FLOAT` takes a number,
  `FLOAT2/3/4` take `Vec2/3/4` (or `Color`/`Quat` for FLOAT4), matrices
  take `Mat3/Mat4`, samplers take `Texture2D`. Plain arrays and object
  literals are rejected; wrong uniform types throw, but a sampler fed an
  `ImageAsset` or `SpriteFrame` is a silent no-op — wrap pixels in a
  `Texture2D` first.
- Pack effect scalars into `vec4` members (progress, intensity, seed,
  time) with semantic names, instead of scattering floats whose std140
  padding you then have to guess. If a shader has no material constants,
  omit the block entirely; an empty constants block is a trap, not a
  placeholder.
- `Color` is 0-255 bytes converted at write; `Vec4` is verbatim
  fractions. Byte values in a `Vec4` blow out colour with no warning.
- Blend state takes numeric blend-factor/op enums. Creator string values
  such as `'one'` or `'src_alpha'` are not converted and produce a black
  additive effect with no exception.
- Macros must be declared in the effect's defines metadata before
  `initialize({ defines })` can reach them, and must match the sampling
  path: `USE_TEXTURE` for unlit-style `mainTexture`, `USE_ALBEDO_MAP`
  for standard albedo. Vertex-stage defines do not reach the fragment
  stage. Wrong macro = flat colour, no error.

## Gate 3: real pixels

Compile success in a log is not an effect. Draw it in WebGL2, screenshot
at gather / peak / contact / embers, and confirm: shape present, colour
in range, alpha compositing as intended over both dark and bright
backgrounds, and clean return to rest. A black quad, magenta/yellow
fallback colour, or invisible-but-running effect each point at a
different gate above — diagnose in gate order, not by tweaking uniforms.

If the effect feeds an HDR post chain, output linear radiance (values
above 1 allowed) and let the chain tone-map; clamping or sRGB-encoding
in the effect double-processes the frame. See `cocosair-game-graphics`.

## Advanced looks: applicability and fallback

- **Soft particles** need scene-depth access to fade against geometry.
  No ready switch is documented; verify a depth route in
  `cocosair-rendering` before promising it. Fallback: smaller, alpha-
  faded sprites that avoid hard intersections by placement.
- **Volumetric light** as true volumetrics is not a documented route.
  Fallback: additive translucent shaft geometry with fresnel-ish edge
  fade, excluded from bloom blowout by threshold discipline.
- **Caustics**: procedural texture or shader pattern scrolling on the
  receiver surface, modulated by the receiver's light. It is a surface
  effect, not a light; budget it as one transparent layer.
- **Refraction/glass**: transmission capture exists as a rendering
  feature with its own constraints; route through `cocosair-rendering`
  and keep an opaque or simple-transparent fallback material ready.

Every advanced look ships with its fallback already wired into the
degradation ladder. An effect whose only state is "full quality or blank
screen" is not finished.
