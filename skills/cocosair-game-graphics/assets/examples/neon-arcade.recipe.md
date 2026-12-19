<!-- Teaching example: filled in to show the format at full strength.
     The numbers are self-consistent design values, not measurements
     from a shipped build. Do not cite them as measured results. -->

# Style recipe: neon arcade (teaching example)

## 1. Identity

| Field | Value |
|---|---|
| id | neon-arcade-01 |
| Name | Neon arcade arena |
| Version | 1.0 |
| Tier | polished |
| Applies to | Arena gameplay, wave-clear result, game-over; single mood, no day/night |
| Source | Original. Retrieval candidates contributed technique only (emissive-on-matte hierarchy, complementary rim pair); all assets, names and layout original |
| Owner | Graphics owner; amendments bump version before code changes |

## 2. Mechanism facets

| Facet | Tags |
|---|---|
| material | matte near-black surfaces, emissive trim, glossy hero shell |
| light | low-key, one hard key, complementary rim pair |
| movement | snappy overshoot, short anticipation, quiet fast idle |
| camera | fixed arena, slight tilt, no depth of field |
| mood | electric, high contrast, dark room |
| scale | compact arena, small fast subject |
| colour | cyan–magenta complementary pair on near-black, amber reserved |

Retrieval candidates (max 3): emissive-trim hierarchy study — technique
taken: accent pixel budget; low-key rim lighting study — technique
taken: complementary rim pair at fixed ratio; score-attack motion study
— technique taken: 120 ms dash with overshoot settle.

## 3. Construction: the nine slots

### Slot 1 — Material

| Parameter | Value | Unit | Provenance | Keep | Change |
|---|---|---|---|---|---|
| Arena floor / walls | matte, roughness 0.85–0.95 | ratio | artistic | Background never competes in gloss or emission | Floor gets faint grid lines at 8% accent luminance, wayfinding only |
| Hero shell | glossy, roughness 0.2–0.3 | ratio | artistic | Hero is the only glossy surface | — |
| Emissive trim (hero, pickups) | 2.5 | x Bloom threshold | estimated | Only gameplay-meaningful objects emit | Enemy trim emits at 1.6x, dimmer than hero, threat reads second |
| Texture source | procedural canvas, one 1024 atlas | px | derived | No image-file pipeline | — |

### Slot 2 — Light

| Parameter | Value | Unit | Provenance | Keep | Change |
|---|---|---|---|---|---|
| Key direction | azimuth -35, elevation 50 | degrees | artistic | One readable key direction in every state | — |
| Key:fill ratio | 8:1 | ratio | artistic | Low-key value structure; background stays near black | Result screen drops to 5:1 so the score panel reads calm |
| Fill source | sky/ambient term only, cool | — | derived | No second directional pretending to be fill | — |
| Rim pair | cyan left, magenta right, 0.6 of key | ratio | estimated | Subject separates from floor by rim, not outline | Rim colours swap sides on boss wave, ratio unchanged |
| Shadows | hero + enemies cast, floor receives, soft radius small | — | tuned | Contact shadow under every actor | — |

### Slot 3 — Color-Grade

| Parameter | Value | Unit | Provenance | Keep | Change |
|---|---|---|---|---|---|
| Dominant token | #0A0E1A | hex, ~70% of frame | artistic | Near-black dominant holds the low-key read | — |
| Supporting token | #00E5FF (cyan) | hex, ~20% of frame | artistic | Cyan = player side: hero, pickups, friendly UI | — |
| Accent token | #FF2E88 (magenta) | hex, <= 5% of pixels | artistic | Magenta = threat side; scarcity is what makes it mean danger | Boss core may reach 8% for its intro frame only, logged as exception |
| Reserved token | #FFC400 (amber) | hex | artistic | Amber = warning telegraphs only, never decoration | — |
| Exposure | 0.0 | EV | tuned | Grade order fixed: exposure → ACES → Bloom threshold → palette | — |
| Tone curve | ACES | — | derived | Highlight rolloff protects emissive cores from clipping to white | — |
| Bloom threshold | 1.0 | linear radiance | estimated | Only true emitters glow; floor and walls never bloom | — |

### Slot 4 — Composition

| Parameter | Value | Unit | Provenance | Keep | Change |
|---|---|---|---|---|---|
| Subject (hero) share | 10–14 | % of frame width | estimated | Small subject, arena reads as the stage | Result screen: score panel takes 40% width, hero parked left third |
| Arena share | 85 | % of frame width | derived | Whole arena visible, no scrolling, at every viewport | Narrow viewport: arena 92%, HUD compresses to top strip |
| UI occlusion | <= 8 | % of frame | estimated | HUD never covers play space | — |
| Eye path | hero (cyan, glossy) → nearest magenta threat → amber telegraph | — | artistic | Colour roles carry the eye path, not arrows | — |
| Margins | >= 4 | % of frame width each side | derived | Arena edge never touches frame edge | — |

### Slot 5 — Camera

| Parameter | Value | Unit | Provenance | Keep | Change |
|---|---|---|---|---|---|
| Field of view | 55 | degrees | artistic | Fixed camera; framing identical every round | — |
| Position / tilt | centred on arena, tilt 18 down | degrees | artistic | Slight tilt gives floor depth without hiding the far wall | — |
| Focus distance | arena centre | world units | derived | — | — |
| Depth of field | off | — | derived | Nothing in frame may blur; threats stay readable | — |
| Fallback framing | Bloom off: emissive trim still separates by value | — | estimated | Degraded frame still playable and readable | — |
| Shake amplitude cap | 0.4 | % of frame width | tuned | Shake sells impact, never moves the arena edge out of frame | Boss slam may use 0.6 for 150 ms, logged exception |

### Slot 6 — Motion

Easing primitives: ease-out cubic (actions), overshoot 1.15 (rewards),
linear (telegraphs — timing must be readable, not eased).

| Parameter | Value | Unit | Provenance | Keep | Change |
|---|---|---|---|---|---|
| Dash duration | 120 | ms | tuned | Signal events complete inside 150 ms | — |
| Hit flash | 80 | ms | tuned | Flash shorter than dash, never masks position | — |
| Enemy spawn anticipation | 200 | ms | estimated | Every threat announces before it can hurt | Boss spawn 600 ms, arena dims to 5:1 during it |
| Score pop | 180, overshoot to 1.15 scale | ms, scale factor | artistic | Reward motion is the only overshoot in the game | — |
| Idle pulse (pickups) | 1600 period, amplitude 10% of signal | ms, % | artistic | Idle never outshouts a signal | — |
| Exact-frame moments | dash contact frame = damage frame | frame @ 60 fps | derived | Visual contact and gameplay effect share one frame | — |

### Slot 7 — Audio

| Parameter | Value | Unit | Provenance | Keep | Change |
|---|---|---|---|---|---|
| Events carrying sound | dash, hit, pickup, telegraph, wave-clear | — | derived | Every signal visual has a sound; idle has none | — |
| Sync tolerance | ±30 | ms | estimated | Sound lands with the visual pop, not after it | — |
| Loudness hierarchy | signal 0, ambience -12, idle none | dB relative | artistic | Ambience is a floor, never a competitor | — |
| Ducking | ambience -6 under telegraph | dB | estimated | Warning is heard before it is seen | — |

### Slot 8 — Interaction

| Parameter | Value | Unit | Provenance | Keep | Change |
|---|---|---|---|---|---|
| Press feedback budget | <= 50 | ms to visible response | derived | Every press answers inside 3 frames at 60 fps | — |
| Minimum hit target | 48 | px | derived | Touch targets survive the smallest viewport | — |
| Text contrast floor | 4.5:1 | ratio | measured | HUD text legible over the brightest Bloom frame | — |
| State channels | danger = magenta + shape + telegraph motion | — | derived | No state carried by colour alone | — |

### Slot 9 — Performance

| Parameter | Value | Unit | Provenance | Keep | Change |
|---|---|---|---|---|---|
| Draw calls | <= 120 | calls / frame | estimated | Budget checked against profiler, not scene counts | — |
| Triangles | <= 350k | tris / frame | estimated | — | — |
| Texture memory | <= 64 | MB | derived | One procedural atlas carries the whole look | — |
| Post-process passes | <= 3 (HDR chain incl. Bloom) | passes | derived | — | — |
| Frame time, target device | <= 16.6 | ms | estimated | 60 fps is a look requirement; motion grammar assumes it | — |
| Degradation ladder | Bloom resolution halves → rim lights to emissive-only → shadows off | — | derived | Plain rendering shippable; blank frame never | — |
| Evidence boundary | Headless captures prove composition/colour only; frame time and Bloom compile need a real GPU | — | — | No performance claim from software rendering | — |

## 4. Preview frames

| Frame | State | Viewport / DPR | Seed | Camera | Build / recipe version | File |
|---|---|---|---|---|---|---|
| idle arena | hero centred, no enemies | 1280x720 @1 | 42 | slot 5 fixed | <build> / 1.0 | previews/neon-idle.png |
| peak wave | 12 enemies, 2 telegraphs active | 1280x720 @1 | 42 | slot 5 fixed | <build> / 1.0 | previews/neon-peak.png |
| result | wave-clear panel up | 1280x720 @1 | 42 | slot 5 fixed | <build> / 1.0 | previews/neon-result.png |
| smallest viewport | peak wave state | 800x450 @2 | 42 | slot 5 fixed | <build> / 1.0 | previews/neon-peak-small.png |

## 5. Review: check, bypass, scorecard

### Check / bypass per key mechanism

| Mechanism | Check (proxy + threshold) | Bypass frame | Bypass result | Verdict |
|---|---|---|---|---|
| Accent scarcity (magenta = threat) | Magenta <= 5% of pixels in peak-wave frame, counted from capture | Same frame, enemy trim recoloured cyan | Threat/friendly separation collapses; eye path check fails | Keep — mechanism is load-bearing |
| Bloom threshold discipline | Floor/wall pixels above threshold = 0; only emissive trim blooms | Same frame, Bloom off | Hero still separates by value and gloss; glow is polish, not structure | Keep, but Bloom is first on the degradation ladder |
| Rim pair separation | Hero-to-floor contrast >= 3:1 in greyscale crop | Same frame, rim lights off | Hero merges into floor at arena edges; contrast drops under 2:1 | Keep — rim carries subject separation |

### Recipe fulfilment (before scoring)

- [ ] Slot numbers verified against preview frames, or spec amended
      first and version bumped.
- [ ] All three checks pass; bypass verdicts recorded above.
- [ ] Preview frames captured from the same build the recipe version
      describes.

### Scorecard record

```text
Shot: peak wave, 1280x720 @1, seed 42, single mood  Build: <commit>  Recipe: neon-arcade-01 v1.0
Composition 4.5 — hero first glance, arena margins hold; right HUD strip slightly heavy
Light       4.5 — one key, rim separates; far corners fall to pure black, acceptable here
Material    4.5 — glossy hero vs matte arena distinct in greyscale; walls featureless by design
Colour      5.0 — cyan/magenta roles hold, amber only on telegraphs
UI          4.5 — rank clear; combo counter contrast dips over bright Bloom frame
Motion      4.5 — dash/hit/pop hierarchy clear; pickup idle pulse slightly fast
Largest gap: UI (tie broken by readability). Next change: slot 8 — dark backing
plate behind combo counter, expect contrast floor held at peak Bloom.
Stall check: round 1 on UI; two rounds without improvement stops the loop.
```
