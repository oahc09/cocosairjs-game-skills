# Style recipe: Crystal Warden hero scale/depth example

Teaching asset, not a shipped game. It demonstrates the scale and depth
gates in `../../references/scale-and-depth.md` and the three-point
lighting rig in `../../references/lighting.md` with a runnable scene.

## 1. Identity

| Field | Value |
|---|---|
| id | hero-crystal-warden |
| Name | Crystal Warden |
| Version | 0.3.8 |
| Tier | polished teaching example |
| Applies to | Raised-camera 3D collector gameplay frame and hero close-up |
| Source | Original; technique adapted from the skill pack's modeling, texture, StyleRecipe and scale/depth references |
| Owner | cocosair-game-graphics maintainers |

## 2. Mechanism facets

| Facet | Tags |
|---|---|
| material | woven matte robe, faceted emissive crystal, brushed brass trim, moss/stone ground |
| light | warm key, capped cool ambient, ranged fill/rim, practical point, fixed-area shadow map + contact blobs, cool linear fog |
| movement | slow idle bob, crystal rotation, no camera drift in evidence frames |
| camera | raised fixed gameplay camera, separate close-up |
| mood | dusk, quiet, readable |
| scale | hero 11-15% frame height at gameplay distance, three depth planes |
| colour | teal dominant, warm supporting, cyan accent, magenta danger |

Retrieval candidates (max 3): none external; mechanisms taken from the
pack's modeling/textures/scale-and-depth references.

## 3. Construction: the nine slots

### Slot 1 — Material

| Parameter | Value | Unit | Provenance | Keep | Change |
|---|---:|---|---|---|---|
| Hero form layers | lathe robe primary; hood/shoulders/arms/staff secondary; belt/trim/eyes/chest crystal detail | layers | artistic | Three layers nameable at gameplay distance | Staff crystal replaces a held weapon silhouette |
| Hero surface vocabulary | woven cloth, roughness 0.78; brass roughness 0.32, metallic 0.55; crystal roughness 0.16 + emissive | ratio | tuned | Greyscale substance separation | Procedural canvas textures, no image files |
| Collectible vocabulary | faceted crystal + bright core + stone base | layers | artistic | Silhouette before glow | Base grounds the pickup |
| Hazard vocabulary | spiky sphere, dark spikes, emissive eyes | layers | artistic | Danger silhouette before colour | Magenta reserved for hazard |
| Background vocabulary | compressed pine/hill values, stone arch | classes | tuned | Background never uses accent/danger | Fog carries distance separation |

### Slot 2 — Light

| Parameter | Value | Unit | Provenance | Keep | Change |
|---|---:|---|---|---|---|
| Key | DirectionalLight euler (-52, -38), illuminance 65000, colour (255,222,178) | degrees / lux | tuned | One readable warm key | Warm key against cool scene |
| Ambient cap | skyIllum 6000 (derived ratio 13% of key), skyColor (0.30,0.45,0.70), groundAlbedo (0.28,0.20,0.13) | lux / ratio | derived | Shadow sides model form | Default 20000 (51%) is the flat bypass |
| Fill | RangedDirectionalLight euler (-38, 42), illuminance 12000 (18% of key), colour (150,190,255), box 44x24x44 | lux / ratio | tuned | Directional fill, edge off-frame | Second ordinary directional is inert |
| Rim | RangedDirectionalLight euler (-58, 168), illuminance 26000 (40% of key), colour (170,225,255), box 6x2x3.2 at hero band | lux / ratio | tuned | Subject separates from backdrop in greyscale | Rotated box corner must clear ground |
| Practical | PointLight at staff crystal, luminousFlux 90, range 6, colour (110,220,255) | lm / units | derived | Spill without white pool | Default flux equivalent ~75600 lm blows out |
| Shadow | ShadowMap 1024, fixed area ortho half-size 11 (texel ~2.1 cm), PCF 2, normalBias 0.02, hero/collectible/hazard/border cast, ground receives, contact blobs supplement | px / switches | measured | Contact grounding | Bypass removes map, blobs remain as named fake |
| Foreground value | 0.10-0.20 | normalized luminance | estimated | Dark edge framing | No foreground accent |
| Midground value | ground 0.20-0.36, hero key 0.45-0.80 | normalized luminance | estimated | Highest readability | Cyan accent reserved |
| Background value | 0.10-0.24, saturation compressed | normalized luminance | estimated | Value step from playfield | Linear fog plus silhouettes |
| Fog | enabled before type; type 0 linear; start 27, end 48; colour #16283C | world units | derived | Fog begins beyond far playfield edge | Clear colour matched |

### Slot 3 — Color-Grade

| Parameter | Value | Unit | Provenance | Keep | Change |
|---|---:|---|---|---|---|
| Dominant | #285F4B / #16283C | hex, about 65% frame | artistic | Teal world | Dusk sky |
| Supporting | #315F73 robe, #687786 stone, warm skin/brass | hex, about 25% frame | artistic | Warm subject separation | Brass trim |
| Accent | #74E7FF crystal | hex, under 5% pixels | tuned | Accent means collectible/hero power | Emissive, no Bloom dependency |
| Reserved danger | #B02D70 hazard | hex | artistic | Danger only | Eyes warm, body magenta |
| Grade order | light ratios -> exposure -> ACES tonemap (engine default) -> accent check | order | derived | No post pass required for read | HDR default on; no Bloom dependency |

### Slot 4 — Composition

| Parameter | Value | Unit | Provenance | Keep | Change |
|---|---:|---|---|---|---|
| Hero projected height | 88-120 at 1280x800 | px, 11-15% frame height | derived | Three layers separate | Staff top included |
| Collectible projected height | 36-56 at 1280x800 | px, 4.5-7% frame height | derived | Base/shard/core separate | Seven pickups, no accent clutter |
| Hazard projected height | 56-88 at 1280x800 | px, 7-11% frame height | derived | Spiky silhouette first | One hazard reference |
| Foreground share | 5-12, central 60% width clear | % frame | estimated | Edge framing only | Rocks/pines at corners |
| Background flat region | under 35 | % frame pixels | estimated | Horizon silhouettes break sky | Arch, hills, pines |
| Eye path | hero -> nearest crystal -> hazard -> arch/background | order | artistic | Subject first | Hero left of centre |

### Slot 5 — Camera

| Parameter | Value | Unit | Provenance | Keep | Change |
|---|---:|---|---|---|---|
| Gameplay camera | position (0, 11.8, 18.6), look (0, 0.6, -1.2), FOV 42 | world units / degrees | tuned | Raised readable field | Cropped arena, not whole-map miniature |
| Camera-to-hero distance | about 23 | world units | derived | Hero scale band | Formula in scale-and-depth |
| Derived hero height | about 104 | px at 800 px viewport | derived | 11-15% band | Staff top included |
| Close-up camera | position (2.15, 2.05, 4.35), look (-0.75, 1.05, 0.2) | world units | tuned | Inspect form/texture | Not used to claim gameplay read |
| Fallback framing | same cameras with fog/shadow/texture bypassed | — | derived | Composition survives degradation | Bypass frames are evidence |

### Slot 6 — Motion

| Parameter | Value | Unit | Provenance | Keep | Change |
|---|---:|---|---|---|---|
| Hero idle | bob 0.025 world units, yaw ±4 degrees | world units / degrees | artistic | Idle below signal | Slow warden sway |
| Crystal idle | rotation 28-52 | degrees/s | artistic | Collectible shimmer | No scale pulsing |
| Evidence frame | fixed query state, 900 ms settle | ms | measured | Comparable captures | Motion score not claimed from stills |

### Slot 7 — Audio

n/a — silent teaching scene; no gameplay events to synchronize.

### Slot 8 — Interaction

| Parameter | Value | Unit | Provenance | Keep | Change |
|---|---:|---|---|---|---|
| Interactive elements | none in scene; query switches only | count | derived | No HUD occlusion | Evidence controls are URLs |
| Edge safety | foreground may touch corners; hero/collectible/hazard fully inside frame | px margin | tuned | No subject clipping | Foreground framing is deliberate |
| Readability floor | roles nameable in greyscale at 50% linear size | test | estimated | Colour does not rescue form | Reviewer checks preview |

### Slot 9 — Performance

| Parameter | Value | Unit | Provenance | Keep | Change |
|---|---:|---|---|---|---|
| Draw calls | snapshot `drawCount`, target under 180 | calls/frame | measured | Teaching scene stays inspectable | Background trees are the main cost |
| Shadow map | 1024 | px | tuned | Grounding | Degrade map before removing contact |
| Procedural textures | moss 512, stone/cloth/bark 256 | px | derived | Under 3 MB with mips | Canvas-generated |
| Degradation ladder | fog/value fake -> smaller shadow map -> contact discs -> flat materials | order | derived | Never blank frame | Bypass switches demonstrate steps |
| Evidence boundary | headless proves render/scale/depth, not real-GPU frame time | — | — | Honest labels | No performance claim |

## 4. Preview frames

Fixed viewport 1280x800. Capture from the exact production `dist/`
build with `npm run capture`.

| Frame | Query | File |
|---|---|---|
| Gameplay distance | `?view=game` | `preview/game.png` |
| Hero close-up | `?view=close` | `preview/close.png` |
| Lighting recipe | `?view=game&light=recipe` | `preview/lighting-recipe.png` |
| Lighting flat (bypass) | `?view=game&light=flat` | `preview/lighting-flat.png` |
| Bypass shadow | `?view=game&bypass=shadow` | `preview/bypass-shadow.png` |
| Bypass texture | `?view=game&bypass=texture` | `preview/bypass-texture.png` |
| Bypass scale | `?view=game&bypass=scale` | `preview/bypass-scale.png` |
| Bypass depth | `?view=game&bypass=depth` | `preview/bypass-depth.png` |

## 5. Review: check, bypass, scorecard

| Mechanism | Check | Bypass | Expected collapse |
|---|---|---|---|
| Subject scale | Hero 88-120 px, collectible 36-56 px, hazard 56-88 px at 1280x800; layers nameable at 50% size | `bypass=scale` multiplies actors by 0.45 | Secondary/detail layers merge |
| Background depth | Three planes separable; background flat region under 35%; fog starts beyond playfield | `bypass=depth` disables fog and restores saturated background values | Horizon flattens into playfield |
| Shadow grounding | Cast shadows visible under hero/hazard/border | `bypass=shadow` | Cast direction collapses; contact blobs keep grounding (named fake) |
| Lighting rig | Greyscale: subject separates by value, shadow sides model form, one key direction nameable | `light=flat` (engine defaults only) | Ambient wash flattens form, hero merges into backdrop value |
| Surface texture | Moss/stone/cloth/bark vocabulary visible at gameplay distance | `bypass=texture` | Surfaces collapse to flat colour |

Score the gameplay frame with the six-dimension scorecard after
conformance. The example does not claim polished 4.5 by construction;
its job is to make scale/depth mechanisms inspectable and falsifiable.
