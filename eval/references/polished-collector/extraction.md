# Reference set: polished collector (mechanism extraction)

Selected 2026-12-14, landed 2026-12-15 for the reference-driven experiment
(v0.3.5). Protocol: `skills/cocosair-game-graphics/references/reference-driven.md`.
Eval prompt (`eval/prompts/polished-collector-3d.md`) is unchanged; the
reference set informs the StyleRecipe the executor writes, nothing else.

**Boundary.** These three frames are mechanism references only: value
structure, colour-temperature contrast, light hierarchy, emissive share,
depth layering. They are not assets. Never ship them in a game, never use
them as textures, sprites, backdrops or tracing templates, and do not copy
their composition, characters, props, names or text. What transfers is
ratios and structure, re-derived for our scene (keep/change per slot).

| File | Source frame | Audit score | Mechanism taken | Primary recipe slots |
|---|---|---:|---|---|
| `ref-23-atmosphere.jpg` | hottest60 #23, frame f1 | 4.6 | Low-key cool field, warm practicals, saturated subject accent, mist depth | Light, Color-Grade |
| `ref-08-emissive.jpg` | hottest60 #08, frame f0 | 4.2 | Emissive hierarchy against a dark field, second accent kept small | Material, Color-Grade |
| `ref-04-depth.jpg` | hottest60 #04, frame f3 | 4.6 | Low sun anchor, foreground/midground/background value gradient | Composition, Camera, Light |

The three are complementary, not three votes for one look: #23 and #08 are
dark-field frames, #04 is a bright warm frame. Averaging them produces
mud. Each mechanism is assigned to the slot it governs; where they
conflict (overall key), the recipe declares one primary and demotes the
others to structure only (see "Synthesis for the collector" below).

## Sampling method (all numbers below are measured, reproducible)

- Tool: Python 3 + Pillow, every pixel of each frame (360×202,
  72,720 px; these are small audit thumbnails, so treat fine detail and
  exact edges as approximate — ratios and bands are the signal).
- Luminance `Y = (0.2126R + 0.7152G + 0.0722B) / 255` on sRGB byte values
  (not linearised). Percentiles are nearest-rank over all pixels.
- Palette: Pillow median-cut quantisation to 8 colours; share = pixels
  assigned to that palette entry. Palette hexes are cluster centres, not
  colours anyone painted with.
- Hue families: HSV hue bins counted only where saturation > 0.25 and
  value > 0.08; the remainder is reported as low-saturation/dark. A hue
  family share includes dark pixels of that hue — it is **not** an accent
  share (see #08, where dark water inflates "cyan").
- Accent shares use explicit RGB thresholds stated next to each number.
  Different thresholds give different shares; always cite the threshold.
- Region boxes are hand-placed from looking at the frame (fractions of
  frame width/height, origin top-left); box means include whatever else
  falls inside the box.
- Contamination: #23 includes game HUD (health bars top-left, item icon
  bottom-left). HUD pixels are inside every whole-frame number for #23;
  the saturated-red share in particular is pulled toward the fire and HUD,
  so it is an upper bound on the cape's share, not the cape alone.

## ref-23-atmosphere — low-key field, warm practicals, red subject

What is in the frame (verified by eye): a caped figure seen from behind,
centre-left (cape roughly x 0.40–0.52, y 0.50–0.72, about a quarter of
frame height), in a dark blue-grey ruin/forest clearing. A burning brazier
at the right edge (x ≈ 0.92, y ≈ 0.35) and a smaller round lamp
centre-right (x ≈ 0.63, y ≈ 0.30) are the warm practicals; warm-lit tree
canopy top-left; mist softens the middle distance; the foreground ground
falls to near-black. HUD top-left and bottom-left.

Measured structure:

| Metric | Value |
|---|---|
| Y mean / p5 / p50 / p75 / p95 / p99 | 0.127 / 0.026 / 0.102 / 0.157 / 0.328 / 0.549 |
| Y < 0.15 share | 72.7% |
| Y > 0.55 / Y > 0.70 share | 0.99% / 0.36% |
| Mean colour | #1E2122 (R/B = 0.90, cool) |
| Cool-dark pixels (B ≥ R, Y < 0.15) | 65.9%, mean #0E1519 |
| Hue families (S>0.25, V>0.08) | blue 30.6% (#151D25), cyan 11.0% (#152022), orange 5.6% (#664D35), red 5.5% (#522C28), green 3.9% |
| Low-saturation/dark remainder | 41.8% |
| Saturated red (R>35, R>1.8G, R>1.8B) | 2.95%, mean #642F24, Y 0.224 (cape + fire + HUD) |
| Warm-bright (R>150, G>70, R>B+60) | 1.34%, mean #C17B57, Y 0.532 |
| Median-cut palette (top) | #2C2F2F 15.4%, #141F24 15.4%, #0C1316 14.4%, #02070A 12.0%, #060D10 11.9%, #202325 11.9%, #151518 10.0%, #615448 9.1% |
| Row thirds Y mean (top/mid/bottom) | 0.156 / 0.162 / 0.063 |

Region boxes: cape box mean #26191B, Y 0.109; dark background centre
#18222B, Y 0.127; brazier box #8F5D47, Y 0.399, p95 0.915; foreground
ground #0D1213, Y 0.065; warm canopy #332C25, Y 0.177, p95 0.464.

Mechanism, stated as transferable structure:

1. **The subject is not the brightest thing; it is the most saturated
   thing.** Cape-box Y (0.109) is actually below the background centre
   (0.127). Separation is carried by saturated red against a blue-grey
   field plus silhouette, while brightness is reserved for practicals.
   For a collector this is only half transferable: the player must also
   separate by value at gameplay distance (scorecard red line), so keep
   the saturation contrast and add a value step the reference does not
   need.
2. **Warm light is rationed.** Warm-bright pixels are 1.34% of frame and
   Y > 0.70 is 0.36%, yet the brazier reads as a major anchor because
   everything else is dark. Two practicals at different sizes (large
   right, small centre) give a light hierarchy, not a uniform warm wash.
3. **Depth is value + mist, not detail.** Bottom third Y 0.063
   (foreground vignette), midground 0.162 with mist lifting the distance,
   background compressed into blue-grey. Adjacent planes differ by value
   and temperature, not by outline.
4. **The dominant is a family, not a colour.** ~66% cool-dark pixels
   spread over near-black blue-greys (#02070A–#2C2F2F palette entries);
   no single flat region carries the frame.

## ref-08-emissive — emissive hierarchy on a dark field

What is in the frame (verified by eye): glowing cyan jellyfish tendrils
occupy the left edge and top-left; a large striped fish crosses the
upper-middle (x ≈ 0.12–0.53, y ≈ 0.24–0.50); a dark submersible fills the
bottom-right foreground (x ≈ 0.57–0.97, y ≈ 0.52–1.00) with tiny warm
lamps and a small red beacon; red coral along the bottom-left; the right
two-thirds are deep dark water with faint god-rays.

Measured structure:

| Metric | Value |
|---|---|
| Y mean / p5 / p50 / p75 / p95 / p99 | 0.194 / 0.030 / 0.120 / 0.229 / 0.629 / 0.814 |
| Y < 0.15 share | 61.9% |
| Y > 0.55 / Y > 0.70 share | 7.46% / 3.19% |
| Mean colour | #273437 (R/B = 0.71, strongly cool) |
| Cool-dark pixels (B ≥ R, Y < 0.15) | 58.7%, mean #0C191D |
| Bright cyan (G>90, B>90, G>R+30, B>R+20) | 7.80%, mean #589399, Y 0.529 |
| Saturated red (R>35, R>1.8G, R>1.8B) | 2.52%, mean #592B28, Y 0.207, centroid (0.25, 0.90) |
| Warm-bright (R>150, G>70, R>B+60) | 0.62%, mean #D38077 |
| Hue families (S>0.25, V>0.08) | cyan 59.2% (#193035 — mostly dark water, not glow), blue 5.2%, red 4.7%, orange 1.8% |
| Median-cut palette (top) | #11262B 17.9%, #0C191E 17.6%, #08161A 13.7%, #415051 12.8%, #859E9C 11.4% (Y 0.598), #292D2F 11.0%, #040A0C 10.0% |
| Column thirds Y mean (left/mid/right) | 0.327 / 0.176 / 0.078 |
| Row thirds Y mean (top/mid/bottom) | 0.286 / 0.165 / 0.132 |

Region boxes: tendril box #73807E, Y 0.491, p95 0.848; fish box #2D515B,
Y 0.290; dark water right #0E1E23, Y 0.106; submersible #13181A, Y 0.091;
red coral #352725, Y 0.164.

Mechanism:

1. **Bimodal value distribution.** Median Y is 0.120 (dark frame) but
   p95 is 0.629 — the emissive layer lives in a separate value band
   roughly 4–5× the dark-water mean (tendril box 0.491 vs water 0.106),
   with little in between. That gap, not the hue alone, is what reads as
   "glowing". A collector equivalent: collectible emissive band clearly
   above the brightest diffuse surface, bloom threshold inside the gap.
2. **Emissive area is large but thin.** Bright cyan is 7.80% of pixels —
   far above the usual "accent under 5%" — yet it does not flood the
   frame because it is drawn as lines/tendrils over darkness, and the
   right column third stays at Y 0.078. Share budgets must state shape:
   8% as filaments ≠ 8% as solid discs (run2's cyan pool discs are the
   counterexample).
3. **Second accent is smaller, lower, warmer.** Saturated red 2.52%,
   centroid y 0.90 (bottom edge), mean Y 0.207 — present, subordinate,
   and spatially separated from the cyan. Tiny warm lamps (0.62%
   warm-bright) are a third, punctuation-level layer.
4. **Foreground subject as dark silhouette.** The submersible (Y 0.091)
   is darker than the water behind it; rim/lamp points carry its read.
   Transferable as: foreground framing elements may be value-dark if
   their edge is lit — but see run5, where unlit black foreground cones
   intruded instead of framing.

## ref-04-depth — sun anchor and three-plane value gradient

What is in the frame (verified by eye): a coastal sunset. The sun sits
right of centre (x ≈ 0.67, y ≈ 0.34) just above a horizon at y ≈ 0.46,
partly veiled by a dark cloud bank upper-right. A castle-like building
counterweights the left (x ≈ 0.07–0.30, y ≈ 0.25–0.60); sea fills the
middle-right with two rocks; dark domes and rooftops form a foreground
silhouette across the bottom third.

Measured structure:

| Metric | Value |
|---|---|
| Y mean / p5 / p50 / p75 / p95 / p99 | 0.441 / 0.102 / 0.438 / 0.641 / 0.793 / 0.849 |
| Y < 0.15 share | 15.0% |
| Y > 0.55 / Y > 0.70 share | 36.7% / 17.5% |
| Near-white (Y > 0.90) | 0.35%, mean #FDF0E3 |
| Mean colour | #7E6E66 (R/B = 1.23, warm) |
| Warm-bright (R>150, G>70, R>B+60) | 19.8%, mean #CC997B, Y 0.634 |
| Hue families (S>0.25, V>0.08) | orange 30.7% (#AE8469), blue 11.5% (#1A242B — shadowed roofs/sea shade), red 1.4%, cyan 1.8% |
| Low-saturation/dark remainder | 54.3% |
| Median-cut palette (top) | #CBA996 14.9% (Y 0.686), #765D4F 13.3%, #857F80 13.2%, #151A1E 13.2% (Y 0.099), #4C4B4C 13.1%, #DDC3B8 11.7% (Y 0.783), #2A2E31 11.0%, #B68B71 9.6% |
| Row thirds Y mean (top/mid/bottom) | 0.637 / 0.454 / 0.236 |

Region boxes: sky left #C5A188, Y 0.655; sun+glow box #DFB39E, Y 0.732,
p95 0.954 (tight sun box #F7D1BE, Y 0.845); sea mid-right #7D797C,
Y 0.478; castle #766154, Y 0.394; foreground domes #1D2123, Y 0.127;
foreground roofs bottom-right #444647, Y 0.272.

Mechanism:

1. **Three planes, three value bands, monotonic gradient.** Row thirds
   0.637 → 0.454 → 0.236; foreground silhouette Y 0.127 against sky
   0.655. Depth reads before any detail does. For the raised-camera
   collector this maps to: bright backdrop/horizon band, mid-value
   arena, darker foreground edge — with the play corridor kept in the
   middle band, never in the silhouette band.
2. **One light anchor, placed off-centre, with a counterweight.** The
   sun (tight box Y 0.845, near-white only 0.35% of frame) anchors the
   right; the castle mass balances the left; the eye path is
   sun → sea/rocks → foreground roofs. The anchor is small and extreme,
   not a broad bright region.
3. **Warm key, cool shadows.** Orange family 30.7% at Y 0.544 against
   blue family 11.5% at Y 0.134 (shadowed roofs). Temperature contrast
   does the modelling that value alone would flatten.
4. **Highlights are rationed even in a bright frame.** Y > 0.70 is
   17.5% but near-white is 0.35% — the top of the curve belongs to the
   sun alone. Same discipline as #23's 0.36% Y > 0.70, opposite key.

## Synthesis for the collector (derived, to be re-derived per recipe)

These are starting bands for the run6 recipe author to adapt, labelled
**derived/artistic**, not measured facts about our scene. Copying them
verbatim without scene derivation repeats the run5 failure (hero lighting
numbers adopted unchanged, Light stayed 3.5).

- **Overall key: declare one.** #23/#08 say low-key (p50 ≈ 0.10–0.12);
  #04 says bright warm (p50 0.438). A raised-camera collector that must
  keep player/hazard/collectible readable will usually take a middle
  path: dark cool surround + mid-value arena + bright backdrop anchor
  (#04's gradient, #23's temperature split). State the choice and the
  p50 band the frame should land in.
- **Dominant/supporting/accent shares:** cool-dark dominant family
  55–70% of pixels (#23: 65.9% cool-dark; #08: 58.7%); warm practical
  highlights 0.5–2% (#23: 1.34% warm-bright; #08: 0.62%); saturated
  subject/hazard accent 2–3.5% (#23: 2.95% incl. HUD/fire; #08 red
  2.52%); emissive collectible layer up to ~8% only if filament/point
  shaped, ≤5% if solid (#08: 7.80% as tendrils).
- **Value bands per plane:** backdrop brightest or darkest by declared
  key, arena mid, foreground edge darkest; adjacent planes ≥0.12–0.18 Y
  apart (lighting.md separation bands; #04 row steps are ≈0.18–0.22).
- **Light hierarchy:** one key direction nameable in greyscale; warm
  practicals as punctuation with computed flux (lighting.md formula),
  never a warm wash; rim separates the player where value cannot.
- **What not to take:** #23's subject-below-background value (gameplay
  readability wins), #08's left-edge emissive mass (collectibles must
  read across the whole arena), #04's sun glare inside the play corridor
  or behind HUD text.
