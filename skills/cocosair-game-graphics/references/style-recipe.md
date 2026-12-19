# Style recipe: write the look down before building it

The scorecard judges a frame after it exists. A style recipe states the
look before it exists, in numbers a screenshot can prove or refute.
Without one, review degenerates into taste arguments and parameter
fiddling: every tweak is plausible, none is accountable, and "better"
means whatever the last frame happened to do.

A recipe is a spec, not a mood board. Code fulfils it; screenshots verify
fulfilment first and quality second.

## When a recipe is required

| Tier | Requirement |
|---|---|
| polished | Reference extraction first (≤3 mechanism references, pixel-sampled, keep/change — [reference-driven](reference-driven.md)), then full recipe, all nine slots, before any visual code. No extraction, no recipe, no polished claim. |
| playable | Light recipe: at minimum Color-Grade, Light, Composition, Motion. The other five slots may be one line each, but they may not be absent. Reference extraction optional; recommended when a dimension stalls at 3.5 twice. |
| prototype | May skip. The skip must be declared with a reason in the project record ("prototype: recipe skipped, testing whether the loop is fun at all"). A silent absence is not a skip, it is a missing spec. |

Raising the tier makes the recipe debt come due before polish code, not
after. Writing the recipe to describe a frame that already exists is
documentation, and it will describe the accidents along with the intent.

## The five layers

Every recipe has five layers. A missing layer is a named gap, not a
stylistic choice.

| Layer | Contents |
|---|---|
| 1. Identity | id, name, version, where it applies (screens, states, moods), and source. |
| 2. Mechanism facets | Retrieval tags in mechanism words only (see retrieval discipline). |
| 3. Construction | The nine slots: parameters with units and provenance, plus keep/change per slot. |
| 4. Preview | Fixed camera / seed / state frames, stored at the same version as the source they depict. |
| 5. Review | Check and bypass per key mechanism, then the six-dimension scorecard. |

Identity discipline: declare whether the recipe is original or adapted
from a reference. A reference contributes technique — ratios, timings,
mechanisms. It never contributes assets, names, text or layout copied
wholesale. If the source cannot be named in the identity layer, the
adaptation boundary has not been thought through.

## Retrieval discipline

Search for mechanisms, not stories.

- Facet vocabulary: `material`, `light`, `movement`, `camera`, `mood`,
  `scale`, `colour`. Tag and search with words like "emissive trim on
  matte dark", "low-key rim light", "slow settle, small overshoot".
- Never search with story words, theme names or genre labels. "Cozy
  farm" and "cyberpunk city" retrieve plots and props; they say nothing
  about how light, colour or motion should behave, and they smuggle in
  someone else's art direction unexamined.
- At most 3 candidates. A longer shortlist means the mechanism is not
  yet understood well enough to choose; narrow the facet words instead
  of collecting more references.
- Adaptation transfers technique and keeps your own story, cast and
  timing. What transfers and what does not is written as keep/change in
  each slot before code changes, not discovered afterwards.

## Parameters: unit and provenance, or it is a guess

Every number in a slot carries a unit and a provenance grade. A number
with neither is a guess wearing a uniform.

| Grade | Meaning |
|---|---|
| measured | Taken from a real frame, device or reference with a tool. |
| derived | Computed from measured values by a stated formula. |
| estimated | Reasoned approximation; expected to move when measured. |
| tuned | Adjusted against screenshots until the check passed. |
| artistic | Chosen for feel; no measurement could overrule it, only taste. |

Grades are honesty labels, not quality ranks. An artistic 8:1 light
ratio is fine. An artistic ratio recorded as measured will poison every
later decision that trusts it.

## The nine slots

Each slot states what to write and its keep/change list. Keep is the
invariant adaptation must not break; change is what this project
deliberately does differently from the reference or the previous
version. An empty keep/change means the adaptation boundary is
undecided, and the first hard screenshot will decide it by accident.

### 1. Material

Write: surface classes and their mechanism tags (matte / glossy /
emissive / translucent / procedural texture), roughness and emissive
behaviour ranges per class, which class the subject uses and which the
background is forbidden from using. Colour alone is not a material
spec: each hero/collectible/hazard class also names its modelling
layers (primary mass axis scales, secondary forms, detail pieces —
[modeling](modeling.md)) and its surface vocabulary (pattern mechanism,
feature scale in world units, value range, gloss word —
[textures](textures.md)). Mechanics route to
`cocosair-materials-effects`.
Keep/change example: keep "subject substance identifiable in a
greyscale crop"; change "texture source: procedural canvas instead of
image files".

### 2. Light

Write: key direction (azimuth and elevation, degrees) and illuminance
in lux, ambient `skyIllum` with its derived ratio to key (default 20000
is over cap in every mood — state the number you chose), directional
fill and rim mechanisms with illuminance ratios, practical point lights
with flux computed from nearest-surface distance, shadow behaviour (who
casts, who receives, PCF level, map size with texel size, fixed-area or
CSM choice, degradation step if the map is off — contact fake named,
never silent absence; switches and ladder in [modeling](modeling.md)),
foreground/midground/background value bands, fog or value-layer fake
with distances, and exposure/tonemap choice. The full rig, unit
formulas, ambient cap and greyscale self-check: [lighting](lighting.md).
Background depth rules and fog derivation:
[scale-and-depth](scale-and-depth.md). Ratios are numbers with
derivations, not adjectives: "moody" is not a light spec, "key 65000,
ambient 13%, fill 18%, rim 40%" is. Mechanics and units route to
`cocosair-rendering`.
Keep/change example: keep "one readable key direction in every mood";
change "night key becomes the warm practical source, ratio drops to
4:1".

### 3. Color-Grade

Write: palette tokens with hex values and roles — dominant, supporting,
accent — plus each role's target share of frame area in percent, and
the grade order (exposure, tone curve, Bloom threshold, then palette).
Day/night or mood variants restate the tokens and keep the roles; a
variant that swaps the accent's meaning is a new recipe version.
Keep/change example: keep "accent means look here, under 5% of pixels";
change "supporting family shifts warm at night, accent unchanged".

### 4. Composition

Write: projected height and width bands for player, collectible and
hazard at near/centre/far positions; margin rules; where negative
space sits and what it is for; foreground share and clear play
corridor; background flat-region/dominant-colour caps; UI occlusion
share in percent; and the eye path (first, second, third landing).
State it at the smallest and largest target viewport; a composition
that only works at desktop size is a desktop composition. Starting
bands, conversion formula and readability test:
[scale-and-depth](scale-and-depth.md). A collector player under 7% of
frame height is a scale defect until camera/subject scale is amended.
Keep/change example: keep "subject first glance at every aspect
ratio"; change "right third reserved for the queue panel on wide
viewports, stacked below on narrow".

### 5. Camera

Write: field of view in degrees, position/height and tilt per state,
camera-to-subject distance, the derived projected subject height in
pixels, focus distance, depth-of-field settings if used, and the
framing table for each shot in the preview list. Whole-arena framing
must state its scale price; follow/crop is preferred when showing the
whole map pushes actors below their Composition bands. If depth of field or another
optional pass can fail on real hardware, the slot states the fallback
framing with the pass off — composition must survive degradation.
Mechanics route to `cocosair-camera`.
Keep/change example: keep "arena fully inside frame at smallest
viewport"; change "shake amplitude capped at 0.4% of frame width".

### 6. Motion

Write: event classes with durations in milliseconds and the easing
primitives they use — keep the primitive set small (three or four) so
motion has a grammar instead of per-event improvisation. State
anticipation / action / settle per class, idle amplitude versus signal
amplitude, and a frame table for contact or beat moments that must land
on an exact frame. Effect choreography itself routes to
`cocosair-game-vfx`; this slot owns rhythm and hierarchy.
Keep/change example: keep "idle never outshouts a gameplay signal";
change "settle overshoot removed on UI, kept on world pickups".

### 7. Audio

Write: the event ledger shared with the visuals — which visual events
carry sound, the sync tolerance in milliseconds, and the loudness
hierarchy (signal above ambience above idle). If audio is genuinely out
of scope, write `n/a` with the reason ("silent target surface", "audio
owned by a later milestone"). A blank slot is unfinished; an explicit
n/a is a decision.
Keep/change example: keep "reward sound lands within 30 ms of the
visual pop"; change "ambience ducks 6 dB under signal events".

### 8. Interaction

Write: press-feedback timing in milliseconds (visual response budget),
minimum hit-target size in pixels, the readability floor (text contrast
ratio over the busiest background frame), and which feedback channel
carries which state change. HUD structure routes to
`cocosair-game-ui`; this slot owns the feel and legibility numbers the
look must honour.
Keep/change example: keep "every press answers within 50 ms"; change
"disabled state shown by desaturation plus icon, never colour alone".

### 9. Performance

Write: the frame's budget — draw calls, triangles, texture memory in
MB, post-process passes, frame time in milliseconds on the target
device — the degradation ladder in order (what turns off first, second,
last), and the evidence boundary: headless frame times are software
rendering and never prove real-GPU performance. Budget format and
measurement: [art-budget](art-budget.md).
Keep/change example: keep "degraded plain rendering is shippable, blank
frame is not"; change "Bloom resolution halves before shadows turn
off".

## Workflow

0. Polished tier: select and extract references first
   ([reference-driven](reference-driven.md)) — mechanism words, at most 3,
   pixel-sampled, each assigned to slots, conflicts declared not averaged.
   The extraction is the evidence the slot numbers derive from.
1. Write the recipe first. For polished tier this precedes visual code;
   for playable tier the light recipe precedes the first screenshot
   round.
2. Code fulfils the recipe and nothing else. A visual idea that is not
   in a slot goes into the recipe first or stays out of the build.
3. Capture preview frames at fixed camera, seed and state, and store
   them at the same version as the source. A preview from an older
   build is a picture of a game that no longer exists.
4. Screenshot review checks recipe fulfilment first — do the numbers in
   the slots match the frame — and only then runs the six-dimension
   scorecard. Scoring taste before checking fulfilment grades the wrong
   thing.
5. When spec and implementation drift, change the spec first, then the
   code. Code-first drift turns the recipe into fiction, and every
   later round reviews against a lie.
6. No spec-less parameter-fiddling loops. Every tweak names its slot
   and its expected visible effect before the rebuild. Two rounds
   without improvement: stop and report the bottleneck with its
   attribution — spec problem (the recipe is wrong or incomplete),
   mechanism problem (the chosen technique cannot deliver the slot), or
   prior ceiling (asset quality or art direction beyond current means;
   say so plainly and name what would raise it: reference assets, a
   human art pass, a different tool). Loop discipline:
   [self-review-loop](self-review-loop.md).

## Check and bypass

Every key mechanism — the two or three decisions the look stands on —
gets a check and a bypass, defined before building:

- **Check**: a measurable proxy with a pass threshold, stated in the
  recipe. Projected subject height in pixels and percent, background
  flat-region share, subject-to-background contrast ratio, accent
  pixel share, audio-visual sync error in milliseconds, frame time on
  target device. "Looks neon" is not a check; "accent
  under 5% of pixels and subject contrast at least 3:1 in a greyscale
  crop" is.
- **Bypass**: the identical frame with only that mechanism switched
  off. If the bypass frame reads the same, the mechanism earns nothing:
  fix it or cut it and reclaim its budget. If the bypass collapses the
  read, the mechanism is load-bearing and its cost is justified.

A recipe without check/bypass pairs is a mood board with tables. The
pairs are what make the spec falsifiable, and falsifiable is what makes
it a spec.

The conformance walk also checks the frame edges explicitly, every
round, at the largest and smallest target viewports: no HUD element,
button or subject clipped by the frame edge or inside the safe-area
margin the Interaction slot declared. Edge clipping is a conformance
failure, not a composition opinion — a clipped Restart button once
passed both recipe and self-score because nobody walked the edges.

## Relationship to the scorecard

Recipe fulfilment is the pre-check; the scorecard is the judgement.

- Unfulfilled recipe: fix fulfilment or amend the spec. Do not score
  yet — the frame being scored is not the frame that was designed.
- Fulfilled recipe, low score: the spec itself is indicted. Revise the
  slots, bump the version, rebuild. This is the loop working, not
  failing.
- Unfulfilled recipe, high score: a lucky frame. It is not reproducible
  and proves nothing until the recipe is amended to describe it and the
  frame is re-captured from the amended spec.

The bar does not move: polished means every scorecard dimension >= 4.5,
no averaging. A fully fulfilled recipe with one dimension at 3.5 is a
3.5 frame whose spec needs work. Anchors and record format:
[scorecard](scorecard.md).

## Anti-patterns

- Reference image as spec. A picture cannot be diffed, versioned or
  proven wrong; extract its ratios and tokens into slots
  ([reference-driven](reference-driven.md)) or admit there is no spec.
  Extracted numbers copied into slots without scene derivation are the
  same failure one step later (run5 verbatim lighting numbers).
- Palette without tokens. "Warm and friendly" drifts every round; hex
  values with roles and area shares do not.
- Light ratio without numbers. Adjectives cannot be checked in a
  screenshot.
- Preview and source version drift. Reviewing last build's frames
  against this build's recipe manufactures both false passes and false
  failures.
- Averaging scores to hide the weak dimension. The player's eye stops
  at the weakest dimension, not at the mean.
- Recipe written once and never re-read. If a round's change cannot
  name its slot, the recipe is already decoration.
- Story-word retrieval. Searching themes imports plots; searching
  mechanisms imports technique.

## Template and examples

- Blank template, copy and fill:
  [style-recipe.template.md](../assets/style-recipe.template.md)
- Worked example, high-energy arcade look:
  [neon-arcade.recipe.md](../assets/examples/neon-arcade.recipe.md)
- Worked example, warm slow-paced management look:
  [cozy-management.recipe.md](../assets/examples/cozy-management.recipe.md)
