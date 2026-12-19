<!-- Teaching example: filled in to show the format at full strength.
     The numbers are self-consistent design values, not measurements
     from a shipped build. Do not cite them as measured results. -->

# Style recipe: cozy management (teaching example)

## 1. Identity

| Field | Value |
|---|---|
| id | cozy-management-01 |
| Name | Cozy management garden |
| Version | 1.0 |
| Tier | polished |
| Applies to | Main management view (day), evening wind-down variant, harvest result |
| Source | Original. Retrieval candidates contributed technique only (soft diffuse wrap, warm-dominant palette shares, slow settle motion); all assets, names and layout original |
| Owner | Graphics owner; amendments bump version before code changes |

## 2. Mechanism facets

| Facet | Tags |
|---|---|
| material | matte cloth/paper surfaces, soft translucent foliage, no gloss |
| light | high-key diffuse, low ratio, warm key with cool bounce |
| movement | slow ease-in-out, gentle bob, long settle, no overshoot |
| camera | gentle top-down tilt, narrow field of view, slow drift only |
| mood | calm, warm, unhurried |
| scale | subject large in frame, generous margins |
| colour | warm cream dominant, sage supporting, terracotta accent |

Retrieval candidates (max 3): diffuse wrap-lighting study — technique
taken: 2:1 ratio with sky-term fill; warm palette-share study —
technique taken: dominant above 60% of frame; slow-settle motion study
— technique taken: 700 ms ease-in-out with no overshoot.

## 3. Construction: the nine slots

### Slot 1 — Material

| Parameter | Value | Unit | Provenance | Keep | Change |
|---|---|---|---|---|---|
| Ground / paths | matte, roughness 0.9–1.0 | ratio | artistic | Nothing in the world is glossy; gloss would read as plastic here | Stone path roughness 0.8, the single exception, marks walkable routes |
| Foliage | translucent, backlit tint | — | estimated | Leaves glow slightly against the key; never emissive | Evening variant: translucency off, foliage goes silhouette-warm |
| Buildings / props | matte painted, roughness 0.75–0.9 | ratio | artistic | Surfaces separate by value and hue, not specular | — |
| Texture source | procedural canvas, soft noise, one 1024 atlas | px | derived | No image-file pipeline; noise seeded for reproducible shots | — |

### Slot 2 — Light

| Parameter | Value | Unit | Provenance | Keep | Change |
|---|---|---|---|---|---|
| Key direction | azimuth 40, elevation 55 | degrees | artistic | One warm key, upper right, every state | Evening: azimuth -60 (low sun left), elevation 18 |
| Key:fill ratio | 2:1 | ratio | artistic | Low ratio is the calm; shadows stay open and readable | Evening ratio 3:1, longer shadows, still no crushed blacks |
| Fill source | sky/ambient term, slightly cool | — | derived | Cool bounce against warm key gives depth without contrast | — |
| Shadows | buildings + trees cast, ground receives, large soft radius | — | tuned | Soft contact grounds every object; hard shadow edges forbidden | — |
| Rim / volumetric | none | — | derived | Separation comes from value steps, not rim light | — |

### Slot 3 — Color-Grade

| Parameter | Value | Unit | Provenance | Keep | Change |
|---|---|---|---|---|---|
| Dominant token | #FFF3E0 (warm cream) | hex, ~60% of frame | artistic | Cream dominant carries the warmth; it is ground, walls, panels | Evening dominant #F7DFC4, same role, deeper |
| Supporting token | #9DBE9C (sage) | hex, ~30% of frame | artistic | Sage = living/growing things: crops, trees, healthy state | Evening sage #7FA383, roles unchanged |
| Accent token | #E07856 (terracotta) | hex, <= 6% of pixels | artistic | Terracotta = act here: ready to harvest, primary button | — |
| Reserved token | #B5524A (soft red) | hex | artistic | Soft red = needs attention (thirsty, blocked), always paired with icon | — |
| Exposure | +0.3 | EV | tuned | High-key overall; grade order: exposure → ACES → Bloom threshold → palette | Evening exposure -0.2, warm practicals carry the frame |
| Tone curve | ACES | — | derived | Gentle highlight rolloff; cream must not clip to white | — |
| Bloom threshold | 1.2 | linear radiance | estimated | Bloom nearly off; only lamp glow in evening crosses it | Day frame should show zero bloom; if it blooms, threshold is wrong |

### Slot 4 — Composition

| Parameter | Value | Unit | Provenance | Keep | Change |
|---|---|---|---|---|---|
| Subject (garden plot cluster) share | 45–55 | % of frame width | estimated | Subject large and centred-left; the garden is the portrait | Harvest result: basket + tally take 35% width, garden behind at reduced saturation |
| Margins / negative space | >= 10 | % of frame width each side | artistic | Breathing room is a feature; clutter is the failure mode | Narrow viewport: margins 6%, side panel becomes bottom sheet |
| UI occlusion | <= 15 | % of frame | estimated | Panels float on cream backing, never over the plot cluster | — |
| Eye path | terracotta ready-crops → sage plot rows → cream panel readouts | — | artistic | Accent scarcity points at the next action | — |
| Grid readability | plot rows aligned, paths form one loop | — | derived | Management state readable from layout alone | — |

### Slot 5 — Camera

| Parameter | Value | Unit | Provenance | Keep | Change |
|---|---|---|---|---|---|
| Field of view | 40 | degrees | artistic | Narrow FOV, flat calm perspective, no wide-angle distortion | — |
| Position / tilt | centred on plot cluster, tilt 35 down | degrees | artistic | Gentle top-down: rows readable, building faces still visible | Evening same framing; only light changes |
| Focus distance | plot cluster centre | world units | derived | — | — |
| Depth of field | off in gameplay; on for result backdrop only | — | estimated | Gameplay frame fully sharp; softness is a reward-screen treat | Result DOF failure falls back to sharp backdrop + cream scrim |
| Fallback framing | Post chain off: palette and value steps still separate subject | — | estimated | Degraded frame still calm and readable | — |
| Camera drift | <= 0.2% frame width over 8 s idle, stops on input | % / s | tuned | Drift is ambience, never fights the player's aim | — |

### Slot 6 — Motion

Easing primitives: ease-in-out sine (everything ambient), ease-out
cubic (player-triggered), linear (timers only). No overshoot anywhere:
overshoot reads as urgency, and urgency is off-brief.

| Parameter | Value | Unit | Provenance | Keep | Change |
|---|---|---|---|---|---|
| Harvest pop | 700 | ms | tuned | Reward motion slow enough to savour, fast enough to chain | — |
| Panel open / close | 450 | ms | estimated | UI moves like the world: unhurried, same easing family | — |
| Crop sway (idle) | 3200 period, amplitude 5% of signal | ms, % | artistic | Idle is weather, not signal | Evening sway period 4000, amplitude unchanged |
| Ready-state pulse | 2000 period, terracotta ring scale 1.0–1.06 | ms, scale factor | artistic | The only pulsing thing is the next action | — |
| Anticipation / settle | 150 anticipation, 550 settle on harvest | ms | estimated | Long settle is the signature; do not shorten to feel "responsive" — slot 8 owns responsiveness | — |
| Exact-frame moments | none; no frame-perfect events in this game | — | derived | Timing forgiveness is part of the mood | — |

### Slot 7 — Audio

| Parameter | Value | Unit | Provenance | Keep | Change |
|---|---|---|---|---|---|
| Events carrying sound | harvest, plant, water, panel, day-end chime | — | derived | Player actions sound; ambient life (birds, wind) is a bed, not events | — |
| Sync tolerance | ±80 | ms | estimated | Loose sync matches slow motion; tight sync would feel anxious | — |
| Loudness hierarchy | action 0, ambience -10, idle bed -16 | dB relative | artistic | Nothing startles; peak level capped below signal | Evening bed drops a further 4 dB |
| Ducking | ambience -4 under day-end chime | dB | estimated | The one ceremonial sound gets the room | — |

### Slot 8 — Interaction

| Parameter | Value | Unit | Provenance | Keep | Change |
|---|---|---|---|---|---|
| Press feedback budget | <= 50 visual acknowledgement; full animation may run 450–700 | ms | derived | Acknowledgement is instant even though motion is slow — calm is not lag | — |
| Minimum hit target | 56 | px | derived | Generous targets; mis-taps are the opposite of cozy | — |
| Text contrast floor | 4.5:1 on cream backing plates | ratio | measured | Soft palette never excuses unreadable text; backing plates carry contrast | — |
| State channels | ready = terracotta + ring pulse; thirsty = soft red + droplet icon | — | derived | No state carried by colour alone | — |

### Slot 9 — Performance

| Parameter | Value | Unit | Provenance | Keep | Change |
|---|---|---|---|---|---|
| Draw calls | <= 90 | calls / frame | estimated | Static garden batches well; budget leaves room for foliage | — |
| Triangles | <= 250k | tris / frame | estimated | — | — |
| Texture memory | <= 48 | MB | derived | One procedural atlas carries the look | — |
| Post-process passes | <= 2 (HDR chain; Bloom mostly idle) | passes | derived | — | — |
| Frame time, target device | <= 33.3 | ms | estimated | 30 fps is acceptable; motion grammar is slow by design | Input acknowledgement still inside 50 ms at 30 fps |
| Degradation ladder | Bloom off → shadow radius halves → foliage translucency off | — | derived | Plain rendering shippable; blank frame never | — |
| Evidence boundary | Headless captures prove composition/colour only; frame time needs a real GPU | — | — | No performance claim from software rendering | — |

## 4. Preview frames

| Frame | State | Viewport / DPR | Seed | Camera | Build / recipe version | File |
|---|---|---|---|---|---|---|
| day garden | mid-growth, 3 crops ready | 1280x720 @1 | 7 | slot 5 fixed | <build> / 1.0 | previews/cozy-day.png |
| evening | same state, evening variant | 1280x720 @1 | 7 | slot 5 fixed | <build> / 1.0 | previews/cozy-evening.png |
| harvest result | basket + tally, DOF backdrop | 1280x720 @1 | 7 | slot 5 fixed | <build> / 1.0 | previews/cozy-result.png |
| smallest viewport | day state, bottom-sheet UI | 800x450 @2 | 7 | slot 5 fixed | <build> / 1.0 | previews/cozy-day-small.png |

## 5. Review: check, bypass, scorecard

### Check / bypass per key mechanism

| Mechanism | Check (proxy + threshold) | Bypass frame | Bypass result | Verdict |
|---|---|---|---|---|
| Warm dominant share | Cream family >= 55% of pixels in day frame, counted from capture | Same frame, dominant swapped to neutral grey #E8E8E8 | Frame reads clinical; sage and terracotta lose their warmth contrast | Keep — warmth is structural, not a filter |
| Soft shadow grounding | Every building/tree has visible soft contact shadow; shadow edge gradient spans >= 8 px | Same frame, shadows off | Objects float; garden reads as stickers on cream | Keep — softness plus presence both required |
| Slow motion hierarchy | Idle sway amplitude <= 5% of harvest pop amplitude; no overshoot in any curve | Same clip, durations halved with overshoot added | Frame still pretty, but reads as a different, busier game; mood check fails | Keep — rhythm is the identity, not decoration |

### Recipe fulfilment (before scoring)

- [ ] Slot numbers verified against preview frames, or spec amended
      first and version bumped.
- [ ] All three checks pass; bypass verdicts recorded above.
- [ ] Day and evening frames both captured; passing one proves
      nothing about the other.

### Scorecard record

```text
Shot: day garden, 1280x720 @1, seed 7, day mood  Build: <commit>  Recipe: cozy-management-01 v1.0
Composition 4.5 — plot cluster first glance, margins breathe; top-right panel slightly heavy
Light       4.5 — 2:1 soft wrap, contact shadows ground everything; evening not yet scored
Material    4.5 — matte world coherent, foliage translucency reads; stone path exception works
Colour      5.0 — cream/sage/terracotta roles hold, accent scarce and meaningful
UI          4.5 — rank clear on cream plates; timer text small at smallest viewport
Motion      4.5 — slow settle signature present; ready pulse period could lengthen
Largest gap: UI (readability tie-break). Next change: slot 8 — timer text up one
size step on narrow viewport, expect contrast floor and rank both held.
Stall check: round 1 on UI; two rounds without improvement stops the loop.
```
