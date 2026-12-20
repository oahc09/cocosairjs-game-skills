# Lighting: three-point recipe on the engine's real light surface

Light & shadow scored **3.5 in all four polished eval rounds** (v0.3.0–
v0.3.3) while other dimensions moved. This reference is the fix: why it
stalled, what the engine actually offers, and a numeric three-point rig
calibrated on the hero example's flat-vs-recipe pair
(`../assets/examples/hero-crystal-warden/preview/lighting-flat.png` vs
`lighting-recipe.png`, same camera, same seed state). Mechanics route to
`cocosair-rendering`; this file owns the look decisions and the numbers.

Provenance grades follow [style-recipe](style-recipe.md): **measured**
(calibration frames in this repo), **derived** (computed from engine
source constants, formula stated), **estimated / tuned / artistic** as
labelled. Engine facts below were verified against the engine checkout's
`.d.ts`, `skills/cocosair-rendering` and shader chunks on 2026-12-14.

## Why Light stalled at 3.5: cause audit

Each cause names the frame evidence and whether it is missing guidance,
execution slip, or engine ceiling. "Flat" is not a cause; these are.

| # | Cause | Evidence | Class |
|---|---|---|---|
| 1 | **Ambient fill left at engine default.** Nobody set `scene.globals.ambient`: default `skyIllum` 20000 against key 65000, sky colour (0.2, 0.5, 0.8). Derived from the shader: ambient diffuse has no 1/π term, key diffuse does, so up-facing ambient is 19% / 48% / 77% of key per RGB channel — a blue wash at half key strength from every direction. Form modelling is filled away before any other choice matters. | All four rounds: shadow sides barely darker than lit sides (run4-playing pines and arena walls read as flat value shapes; run2-playing ground/wall/trees share one mid-green). Hero `lighting-flat.png` reproduces it exactly (byte-identical to the pre-recipe `game.png`). | Guidance missing: no reference ever named `skyIllum` or a fill cap. |
| 2 | **One light total.** Every round shipped the single directional and stopped: no fill with a direction, no rim/back separation, no practical accent. A second `DirectionalLight` is silently inert (legacy forward shades one main light), so "add another directional" — the obvious move — does nothing and nobody documented the working substitutes (`RangedDirectionalLight`, spot, point). | run1 polished-collector-playing: warm key reads on the hero, everything else is ambient value; backdrop silhouettes merge into the clear colour. run4: hero robe and pine backdrop share value, separation carried by hue alone. | Guidance missing. |
| 3 | **Local-light intensity in the wrong unit regime.** Point/sphere/spot defaults are physical and huge: default point luminance ≈1914 (≈75,600 lm equivalent) with 1/d² falloff. A "small lantern accent" placed ~1–2 m over ground erases texture in a white pool. | run3-playing: lantern pool covers the arena centre, near-white 4.68% of frame, largest blob 4.26% (now hard-gated). run2: cyan pool discs under every crystal, square disc edges visible in bypass. | Guidance missing (no flux-to-distance formula) + execution slip (no intensity check against the frame). |
| 4 | **Shadow map treated as a checkbox.** When it arrived (run2) it used defaults: hard PCF, CSM over `shadowDistance` 50 for a ~17-unit arena, no normal bias, no contact supplement. Shadows exist but read weak and thin; grounding still carried by discs. | run4-playing: cast shadows are short dark smudges under hazards; hero contact is ambiguous. Bypass-shadow frames in run2/run4 barely change global luminance metrics (mean Δ≈0.01) — the shadow layer is that faint. | Guidance missing: modeling.md listed switches, not quality parameters or texel budgeting. |
| 5 | **No value-separation budget between subject and background.** Recipes stated value bands, but light was never assigned the job of hitting them: background got the same key+ambient as the playfield, fog (when present, run3) was the only separator. | run2: background pines at playfield value, top corners dead. run3: tan apron/mesa field one near-flat region, sky/sun out of frame. run4: pine wall uniform dark green, arch grey at wall value. | Guidance partial (scale-and-depth owns bands; nobody owned the light-side lever). |
| 6 | **Exposure/tonemap never touched, defaults unexamined.** HDR is on by default, ACES tonemap is the default curve, camera exposure is physical (f/16, 1/125, ISO 100 ⇒ 1/38400). Rounds that "darkened the night" did it by albedo, crushing material separation instead of grading light. | run1/run4 night frames: mean luminance 0.19/0.28 with p95 only 0.55/0.45 — highlights never approach the top of the curve; the frame lives in the bottom half. | Guidance missing. |
| 7 | **Emissive asked to do lighting's job.** Crystals/eyes glow (emissive + pool discs) but cast no light on neighbours, so accents float in a differently-lit world. Bloom, when present (run2), was nominal (cyan 1.21% vs bypass 1.19%). | run2/run4 crystals: bright teardrops over unlit ground contact; no spill on base stones. | Execution/prior: mechanism known, budget never assigned. |

Not the cause: engine ceiling. The engine has a real shadow map, PCF
levels, hemisphere ambient, ranged directionals, spot shadows, fog and
an HDR post chain (below). Four rounds used roughly one of those.

## Engine light surface (verified, with fakes and their price)

| Capability | Real surface | Notes / fake + price |
|---|---|---|
| Key directional | `DirectionalLight`, `illuminance` in lux, HDR default 65000; `color` or `useColorTemperature` + `colorTemperature` (1000–15000 K). | **Only one** ordinary directional shades (legacy forward main light); extras warn once and add nothing. |
| Fill / rim directionals | `RangedDirectionalLight`: multiple allowed, `illuminance` lux, direction from node rotation, lit volume = node world scale box, hard step edge. No shadow. | This is the three-point workhorse. Price: box edge prints on any surface it crosses — size/place so edges land off-frame, in fog, or above the ground plane (rotated box: lowest *corner* must clear). |
| Ambient / hemisphere | `scene.globals.ambient`: `skyIllum` (default 20000), `skyColor`, `groundAlbedo` (Vec4 fractions). Hemisphere mix by normal Y in shader. | No ambient occlusion term beyond material `occlusion`. Fake AO: contact blobs + baked gradient in albedo texture. |
| Point light | `PointLight`: `luminousFlux` (lm) or `luminance`, `range`. 1/d² falloff with smooth window to `range`. **No shadow.** | Default flux equivalent ≈75,600 lm — two orders over a practical accent. Always set flux from distance (formula below). |
| Spot light | `SpotLight`: flux/luminance, `size`, `range`, `spotAngle`, `angleAttenuationStrength`; shadow collected by ShadowFlow when `shadowEnabled` + ShadowMap (not separately evidenced — treat as UNVERIFIED until your frame proves it). | Extra `size²/d²` factor in shader: small `size` (default 0.15) makes it nearly invisible at metres distance; raise `size` or luminance per formula. |
| Sphere light | `SphereLight`: flux/luminance, `size`, `range`. No shadow. | Same `size²/d²` factor; soft area feel only at large `size`. |
| Shadow map | `scene.globals.shadows.enabled`, `.type = 1` (ShadowMap; 0 planar), `.shadowMapSize` (default 1024); light `shadowEnabled`, `shadowPcf` 0–3 (hard/soft×4/×9/×16), `shadowBias`, `shadowNormalBias`, `shadowDistance`, CSM levels or `shadowFixedArea` + `shadowOrthoSize`/`shadowNear`/`shadowFar`; caster `shadowCastingMode`, receiver `receiveShadow`. | Planar type exists but ROI evidence was not obtained in engine docs — do not budget on it. Point/sphere cast nothing: fake with blob disc. |
| Fog | `scene.globals.fog`: set `enabled` before numeric `type` (0 linear), `fogColor`, `fogStart`, `fogEnd`. Scene-global, no per-material exemption. | Separation fake when fog is off: compressed background values (scale-and-depth). |
| HDR / tonemap | HDR on by default (`scene.globals.skybox.useHDR = true`); default tonemap curve is ACES (`postSettings.toneMappingType` 0; 1 = linear/clip). Camera exposure physical: aperture/shutter/iso ⇒ default 1/38400. | Turning HDR off without rescaling is a trap: LDR `illuminance` slot is pre-scaled (1.69) but LDR `skyIllum` slot is not (20000) — ambient blows out. Stay HDR unless you rescale both. |
| Bloom / post | `createAirPostProcess(camera, { exposure, toneMapping: 'aces'\|'reinhard'\|'none', bloom: { intensity, threshold, softKnee, scatter } })`, RGBA16F chain; `attachAirBloom` / `attachAirVignette` for one cheap LDR pass. | Optional pass = guilty until proven on real GPU; degrade to direct render on failure. Bloom is not a lighting substitute (cause 7). |
| IBL / env reflection | `skybox.envLightingType`: 0 hemisphere diffuse (default), 1 autogen hemisphere + reflection, 2 diffuse convolution map + reflection; needs env cubemap for real IBL. | Without a cubemap asset, hemisphere ambient is the environment. Metallic >0.5 with no env term goes muddy (textures.md). |
| Colour temperature | Every light: `useColorTemperature` + `colorTemperature`. | Cheaper warm/cool discipline than hand-picked RGB: key 4000–4500 K warm, fill/rim 6500–8000 K cool (artistic). |

Unit discipline (derived, HDR + default exposure): key diffuse
coefficient = `illuminance / 120637` (65000 ⇒ 0.54, 55000 ⇒ 0.46,
45000 ⇒ 0.37). Ambient up-facing coefficient = `skyColor × skyIllum /
38400` — **no 1/π**, which is why default ambient is so strong. If you
change camera aperture/shutter/iso, every lux number in this file
scales by the exposure ratio; record exposure in the Light slot.

## The three-point recipe (raised-camera arena starting point)

Numbers are the hero-example calibration defaults; scale by arena size
and mood, keep the ratios. Ratios are the recipe, absolutes are the
starting point.

### Key

- One `DirectionalLight`, elevation 45–60°, azimuth 30–45° off camera
  axis so shadows fall visibly sideways, never straight toward camera
  (flat) or away (hidden). Hero: euler (-52, -38). *(tuned)*
- `illuminance` 50000–65000 lux day/dusk; night key 8000–25000 with
  ambient cut proportionally (campfire-night example: 2500–50000 by
  time of day). *(derived + tuned)*
- Warm against cool scene (or the reverse, declared): key colour
  (255, 214–222, 170–178) or 4200 K. *(artistic)*

### Fill (two layers, both capped)

- **Ambient cap (the discipline that was missing):** `skyIllum` such
  that ambient luminance ≤ ~15% of key diffuse for dusk/night, ≤ ~25%
  for bright day. With key 65000 and sky colour luminance ≈0.45 that is
  `skyIllum` ≈ 6000 (13%) to 10000 (22%); default 20000 is 44% — over
  the cap in every mood. Formula: ratio ≈ `skyIllum × π × skyLuminance
  / keyIlluminance`. *(derived; band tuned on calibration sweep)*
- `skyColor` cool (0.30, 0.45, 0.70), `groundAlbedo` warm dark
  (0.28, 0.20, 0.13): hemisphere gradient then models undersides warm,
  tops cool, instead of one blue wash. *(tuned)*
- **Directional fill:** `RangedDirectionalLight` from camera-left/front,
  elevation ~35–40°, opposite azimuth sign to key, cool
  (150, 190, 255), `illuminance` 15–25% of key (hero: 12000 = 18%).
  Box covers the whole playfield plus margin so its hard edge never
  crosses visible ground. Fill with a direction models form; ambient
  alone flattens it. *(tuned)*
- Key:fill ratio to write in the recipe: state both numbers —
  ambient ratio and directional-fill ratio — e.g. "key 65000, ambient
  13%, fill 18% ⇒ effective key:fill ≈ 3.2:1 on the shadow side".
  A single "8:1" with no derivation is decoration.

### Rim / back

- `RangedDirectionalLight` behind-above the subject band, elevation
  50–65°, cool-bright (170, 225, 255), `illuminance` 40–60% of key
  (hero: 26000 = 40%). It only edges silhouettes facing away from key,
  so it can be strong without washing the front. *(tuned)*
- Box it to the subject band (hero: scale 6×2×3.2 at hero height) and
  verify the rotated box's lowest corner clears the ground — the first
  calibration attempt printed a bright parallelogram pool on the arena
  floor. Check the frame, not the centre height. *(measured)*
- Rim is what separates subject from background when values are close;
  if the subject still merges in greyscale, rim first, albedo second.

### Practical / accent point lights

Contribution at distance d (metres, facing the light, inside range):
≈ `luminousFlux × 0.0021 / d²` in the same coefficient units as key
(0.54 at 65000). *(derived from shader falloff + UBO conversion)*

| Flux | d=0.7 m | d=1 m | d=2 m | d=3 m | Read |
|---:|---:|---:|---:|---:|---|
| 60 lm | 0.26 | 0.13 | 0.03 | 0.01 | subtle spill |
| 90 lm | 0.39 | 0.19 | 0.05 | 0.02 | hero staff accent (measured) |
| 200 lm | 0.86 | 0.42 | 0.11 | 0.05 | strong local, watch near surfaces |
| 900 lm | 3.86 | 1.89 | 0.47 | 0.21 | campfire-class; pool if over ground <2 m |
| default ≈75,600 lm | 324 | 159 | 40 | 18 | white pool, guaranteed |

Rules: compute flux from the *nearest* lit surface, not the target;
keep nearest-surface contribution ≤ key coefficient unless blowout is
the declared effect; set `range` to where contribution falls under
~2% of key so the window edge is invisible; then verify against the
overexposure hard gate (near-white ≤1.0%, largest blob ≤0.5% —
`cocosair-game-qa` quality-gates). A point light that fails the gate is
recomputed, not waived.

Spot/sphere add a `size²/d²` factor: at `size` 0.15 and d=3 m that is
0.0025× — set `size` comparable to the lit radius (1–3) or expect to
raise luminance by orders of magnitude. *(derived; spot shadow
UNVERIFIED)*

### Shadows: quality, not checkbox

- Map size from texel budget: `shadowMapSize` 1024 over a 22-unit
  fixed area ⇒ ~2.1 cm/texel; 2048 ⇒ ~1.1 cm. Desktop arena: 1024
  starting point, 2048 when contact detail matters; mobile 512–1024.
  State texel size in the recipe, not just map size. *(derived)*
- Prefer `shadowFixedArea` for a bounded arena: park the light node
  up-sun, `shadowOrthoSize` = half the arena diagonal + margin (hero:
  11), `shadowNear`/`shadowFar` bracketing the scene (2/42). CSM
  (default, `shadowDistance` 50, 4 levels) spends texels on distance
  the arena does not have; if CSM, cut `shadowDistance` to the visible
  depth (hero comparison: 34, level 2). *(measured pair)*
- `shadowPcf` 2 (soft ×9) starting point; 0 reads CG-hard, 3 costs
  taps for little gain at arena scale. `shadowNormalBias` ~0.02 to
  kill acne on lathe/curved forms; raise before `shadowBias`.
  *(tuned)*
- Casters: hero/hazard/collectible/border; receivers: ground/apron.
  Background silhouettes usually neither (fog carries them) — every
  caster is paid per frame.
- **Contact blob** supplements the map at the exact contact point and
  is the named fake when the map degrades off: radial-gradient alpha
  disc (builtin-unlit + `states` blend override, since unlit ships
  opaque-only), radius ~1.1–1.3× actor footprint, peak alpha
  0.55–0.75 after strength. Blob alone (no map) is acceptable at
  prototype/playable tier or when casters are budgeted out; blob +
  map is the polished default because the map's texel is too coarse
  to ground feet. Square disc edges (run2) are a defect: gradient to
  zero alpha at the rim, clamp wrap. *(measured in hero pair)*

### Exposure and grade order

1. Light ratios first (key/fill/rim/ambient) — grade cannot fix ratio.
2. Exposure: camera aperture/shutter/iso for overall level, or
   `createAirPostProcess` exposure when the HDR chain is in. One stop
   = ×2 on every lux number's effect.
3. Tonemap: ACES default; linear only for a declared graphic look.
4. Bloom threshold above the brightest diffuse surface so only
   emitters glow; intensity last.
5. Palette/albedo tweaks after light, never instead of it (cause 6).

Night is a ratio change, not a dimmer: key down, ambient down harder,
practicals up relative to key, rim kept for separation. Score day and
night separately (graphics SKILL.md).

### Fog with light

- `fogColor` = horizon/clear colour; linear fog starts beyond the far
  gameplay edge, ends inside the background plane (scale-and-depth).
- Fog compresses background value toward fog colour: that is a
  lighting contribution — background then needs less key contrast, and
  rim/fill boxes should not re-light fogged silhouettes back to
  playfield value. Keep fill/rim boxes inside the playfield depth.
- Warm key + cool fog (or reverse) is the cheapest depth cue after
  value step; same-temperature fog reads as haze over everything.

### Subject–background value separation

Starting bands (normalized luminance in the captured frame, dark
scene; invert deliberately for light scenes): background 0.08–0.22,
playfield ground 0.18–0.38, subject key surface 0.45–0.85, subject
shadow side ≥0.12 above the background behind it. Adjacent planes
differ by ≥0.12–0.18 or carry two separators (value + saturation,
value + fog, value + rim). *(estimated bands from scale-and-depth;
verify per frame below)*

## Greyscale self-check (before scoring Light)

1. Convert the gameplay frame to greyscale, view at 50% linear size.
2. Subject nameable by silhouette + value against whatever is behind
   it; hazard/collectible likewise. Colour rescuing the read = fail.
3. One light direction nameable from shadows/highlights; shadow sides
   visibly darker (if not, ambient is over cap — cause 1).
4. Background planes separable without outlines; no single flat region
   over the scale-and-depth cap.
5. Highlights exist but near-white is accents only (hard gate numbers).
6. Contact: every actor grounded by cast shadow and/or blob; no
   floating, no square disc edges.

Then score with [scorecard](scorecard.md) Light anchors. A Light score
above 4 with ambient at default, one light total, or no rim/fill
mechanism named in the recipe is a scoring error, not a style choice.

## Pixel proxies: report metrics, not a hard gate (calibrated)

Global luminance statistics were measured on run1–run4 playing frames
(all Light 3.5), hero `game.png` (known-good for the existing gates)
and the flat/recipe pair, world region only (top 16% HUD band and
bottom 6% excluded). They do **not** separate the 3.5 frames from the
good frame — run4's IQR (0.156) is wider than hero's (0.127), and
shadow on/off changes mean luminance by ≈0.01 — so no threshold here
earns hard-gate status. `quality-gates.mjs --lighting-report` prints
them as report-only metrics for the recipe record:

| Frame | mean | p5 | p50 | p95 | IQR | dark<0.08 | hi 0.55–0.85 |
|---|---:|---:|---:|---:|---:|---:|---:|
| run1 playing (3.5) | 0.192 | 0.117 | 0.135 | 0.554 | 0.046 | 0.9% | 5.0% |
| run2 playing (3.5) | 0.281 | 0.164 | 0.272 | 0.433 | 0.087 | 1.2% | 1.0% |
| run3 playing (3.5, blowout) | 0.619 | 0.195 | 0.642 | 1.000 | 0.200 | 1.0% | 60.8% |
| run4 playing (3.5) | 0.276 | 0.115 | 0.226 | 0.451 | 0.156 | 0.6% | 0.7% |
| hero game (pre-recipe) | 0.219 | 0.124 | 0.166 | 0.422 | 0.127 | 0.6% | 0.6% |
| hero lighting-flat | 0.219 | 0.124 | 0.166 | 0.422 | 0.127 | 0.6% | 0.6% |
| hero lighting-recipe | 0.224 | 0.122 | 0.175 | 0.410 | 0.106 | 0.7% | 0.4% |

Use them as drift detectors within one scene (same camera, before/
after), never as cross-scene quality thresholds. The hard gates that
do separate — near-white share and white-blob size — already exist;
lighting quality beyond blowout is judged by the greyscale check and
scorecard anchors, with the flat/recipe-style bypass pair as evidence.

### Calibration sweep record (hero example, 2026-12-14)

Same camera/state, one variable per frame via the example's calibration
overrides. Mean luminance (world region) and the visual verdict that
set the defaults above:

| Variant | Mean | Verdict |
|---|---:|---|
| flat (engine defaults) | 0.219 | Shadow sides washed, hero merges into backdrop value |
| sky 1500 / 3000 / 6000 / 8000 / 12000 (key 65000) | 0.190–0.217 at key 55000 base | Below ~3000 shadow detail crushes (dark share 1.7%); 12000 visibly re-flattens; 6000 (13%) keeps modelling + readability |
| fill 0 | 0.168 | Largest single drop; shadow side collapses — fill is load-bearing |
| rim 0 | 0.199 (base 0.199) | Global metrics blind to rim; silhouette separation is the check, greyscale only |
| point 0 / 90 / 200 / 900 lm | 0.198 / 0.199 / 0.200 / 0.205 | 90 lm spill reads on robe/staff; 900 lm pools cyan over hero + ground, near-white still 0.1% (coloured pool evades the white gate — flux formula is the guard) |
| shadow CSM (dist 34, level 2) vs fixed-area | 0.199 / 0.199 | Indistinguishable at arena scale in stills; fixed-area preferred for texel predictability |
| PCF 0 vs 2 | 0.199 / 0.199 | Edge hardness only; visible in close-up, not in metrics |
| recipe defaults (key 65000, sky 6000, fill 12000, rim 26000, point 90) | 0.224 | Flat-frame brightness recovered with modelling the flat frame lacks |

## Check / bypass for the rig

| Mechanism | Check | Bypass |
|---|---|---|
| Ambient cap | Shadow sides measurably darker; greyscale form modelling reads | `skyIllum` back to 20000: form flattens, blue wash returns |
| Directional fill | Shadow-side detail readable without lifting blacks | Fill illuminance 0: shadow side collapses to ambient only |
| Rim | Subject silhouette separates from background in greyscale | Rim 0: subject merges where values are close |
| Practical point | Spill visible on neighbours, near-white gate passes | Point 0: accent floats unlit (cause 7) |
| Shadow quality | Contact + cast direction read at gameplay distance | Map off, blob only: grounding survives, direction dies |
| Whole rig | Recipe frame vs flat frame, same camera | Engine defaults only (`?light=flat` in hero example) |

## Anti-patterns

- Ambient untouched. The single most expensive default in the engine.
- Second `DirectionalLight` as fill. It is inert; use ranged/spot/point.
- Local light at default flux, or flux chosen without a distance.
- Rim/fill box edge crossing visible ground (bright parallelogram).
- Darkening night by albedo; brightening by emissive everywhere.
- Bloom threshold inside the diffuse range (whole frame glows).
- HDR off without rescaling `skyIllum` (ambient blowout trap).
- Scoring Light from a close-up; gameplay distance or it did not happen.

## Value hierarchy before effects (absorbed 2026-12-20)

Leverage order for a flat frame, each level worth more than everything
below it: value/colour hierarchy -> light -> form -> ground/sky distance
-> contact -> surface -> motion -> screen effects. Adding bloom,
particles, or bright materials to a scene whose hierarchy is weak makes
it busier, not better.

- **Squint test, mechanised.** Downscale the frame and desaturate it.
  The things the player must read (subject, danger, pickup) should hold
  the strongest value contrast; background planes should be the weakest.
  Put the greyscale squint frame in the evidence pack and score value
  hierarchy as its own line before Light.
- **Empty horizon reads unfinished.** A flat clear-colour band above the
  playfield is a composition defect, not negative space. One painted
  backdrop plane (gradient sky, light-source anchor, ridge/pine
  silhouettes) costs one draw and replaces several silhouette meshes;
  verify it actually renders (backface culling silently eats a rotated
  plane — set cullMode NONE and pixel-diff the top band before/after).
- **Contact before gloss.** Soft contact darkening under actors carries
  most of the grounding effect; specular work before contact exists is
  budget spent in the wrong order.
