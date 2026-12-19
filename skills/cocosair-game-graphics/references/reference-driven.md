# Reference-driven look: extract mechanisms, then write the recipe

Five polished rounds (v0.3.0–v0.3.4) wrote StyleRecipes from first
principles and Light never broke 3.5, Colour and Composition drifted
round to round, and run5 adopted the hero lighting numbers verbatim
without deriving them for its scene. The missing step is not more
adjectives: it is a reference frame whose structure has been measured,
so the recipe's numbers answer to something outside the author's taste.
This reference is that step. It sits **before** the nine slots in
[style-recipe](style-recipe.md); it does not replace them.

A reference contributes mechanism — value structure, colour-temperature
contrast, light hierarchy, accent share, depth layering. It never
contributes assets, layout, characters, names or text. If you cannot
state what you are taking as a ratio, band or hierarchy, you are about
to copy a picture.

## When to use a reference

| Tier | Reference step |
|---|---|
| polished | Required before the nine slots. No reference extraction, no polished claim — same status as the recipe gate. |
| playable | Optional but recommended when the look stalls (same dimension ≤3.5 twice) or the user names a target look. One reference is enough. |
| prototype | Skip. Declare the skip like a recipe skip. |

Also use one whenever the user supplies an image or names a commercial
look to match: extract first, argue second. "Make it look like X" without
extraction degenerates into copying X's surface.

## Selecting references

- **Search by mechanism words, never story words** (retrieval discipline
  in [style-recipe](style-recipe.md)): "low-key rim light, warm practical
  on cool field", "emissive filaments on dark ground", "low sun anchor,
  three-plane value gradient". Genre and theme words retrieve plots and
  props, and smuggle in someone else's art direction unexamined.
- **At most 3.** A longer list means the mechanism is not yet understood
  well enough to choose. Narrow the facet words instead.
- **Mechanisms must complement, not repeat.** Assign each reference to
  the slot(s) it governs (one for light/atmosphere, one for
  material/emissive hierarchy, one for composition/depth). Three frames
  that all say "dark and moody" are one reference said three times.
- **Conflicts are declared, not averaged.** If one reference is low-key
  (median luminance ≈0.10) and another is bright warm (≈0.44), the
  recipe picks a primary key and demotes the other to structure only.
  Averaging two keys produces the mud every round already had.
- **Prefer frames you may measure and store.** Record source, frame id
  and where the file lives in the recipe identity layer. A reference you
  cannot reopen at review time cannot be checked against.

Worked example (eval set, `eval/references/polished-collector/`):
#23 atmosphere (Light/Color-Grade), #08 emissive (Material/Color-Grade),
#04 depth (Composition/Camera). Extraction with measured numbers:
`eval/references/polished-collector/extraction.md`.

## Extraction: observation first, inference labelled

Write the extraction before the recipe, in two passes that must not mix.

### Pass 1 — observe and measure

1. **Look at the actual frame** and write what is in it: subject
   position and share of frame height/width, light anchor positions,
   foreground/midground/background contents, HUD or letterbox
   contamination. Correct the description against the image, not against
   what the reference was supposed to show.
2. **Sample pixels with a tool** (Pillow, Node canvas, any script that
   reads every pixel; state which). Minimum set:
   - luminance percentiles p5 / p50 / p95 and mean, with the luminance
     formula stated (sRGB bytes vs linear changes every number);
   - dark share and highlight share at stated thresholds
     (e.g. Y<0.15, Y>0.70);
   - palette clusters with shares (median-cut or equivalent; cluster
     centres are not authored colours — say so);
   - accent shares under **explicit RGB/HSV thresholds**, threshold
     printed next to the number. A hue-family share is not an accent
     share: dark water counted as "cyan" made #08's cyan family 59.2%
     while its bright-cyan emissive layer is 7.80% under a brightness
     threshold. Cite the threshold or the number is fiction;
   - region boxes for subject / background / light anchor / foreground,
     hand-placed from looking at the frame, coordinates recorded;
   - row/column thirds luminance for the depth gradient.
3. **Name the contamination.** HUD, subtitles, compression, thumbnail
   resolution. #23's saturated-red share (2.95%) includes fire and HUD,
   so it is an upper bound on the cape, not the cape. An extraction that
   hides this will set an accent budget the scene cannot hit.

Numbers from memory or impression are not extraction. If a value was not
sampled, it does not go in the table.

### Pass 2 — infer mechanism, then adapt

For each reference, state the mechanism as structure, then the adaptation
boundary:

- **Mechanism sentence:** "Subject separates by saturation, not value:
  cape-box Y 0.109 vs background 0.127; brightness reserved for
  practicals (warm-bright 1.34%)." Ratios, bands, hierarchies — things a
  screenshot of *our* frame can prove or refute.
- **Keep:** the invariant that transfers (temperature split, accent
  rationing, three-plane gradient, emissive value gap).
- **Change:** what our scene does differently and why (subject also
  separates by value because gameplay readability is a red line; sun
  anchor moves out of the play corridor; emissive share drops because
  collectibles are solid, not filaments).
- **Slot assignment:** which of the nine slots each mechanism feeds.
  A mechanism assigned to no slot will not survive contact with code.

### Deriving recipe numbers from extraction

Extracted numbers are evidence about the reference, not settings for our
scene. Derive, with provenance grades from [style-recipe](style-recipe.md):

- Palette tokens: take roles and shares from extraction (dominant family
  share, accent share, warm-highlight share), choose hexes for our
  materials and lighting, grade them derived/artistic — never "measured"
  unless the hex came off our own frame.
- Light ratios: extraction says how dark the field is and how rationed
  the practicals are; [lighting](lighting.md) says what lux, ambient cap
  and point flux produce that on this engine. Both steps are required.
  Run5 is the warning: hero numbers (key 65000, ambient 13%, fill 18%,
  rim 40%, point 90 lm) copied verbatim, correctly implemented, Light
  still 3.5 — the numbers were never derived for that scene's albedo and
  composition. Reference numbers copied the same way fail the same way.
- Value bands: convert row-third gradients and region boxes into
  foreground/midground/background bands for our camera (scale-and-depth
  bands), then check our frame with the same sampling script.
- Accent budgets: state share **and shape**. #08's 7.80% bright cyan
  works as filaments over darkness; 7.80% as solid discs is run2's pool
  defect. Solid accents stay ≤5% unless the extraction justifies more.

## When reference and gameplay conflict

Gameplay wins, in this order: readability red lines (subject/hazard/
collectible distinguishable at gameplay distance, text legible) >
recipe scale bands > performance budget > reference mechanism. The
reference is demoted, not silently dropped: record in keep/change what
was refused and why ("#23 subject below background value refused:
player must separate by value; saturation contrast kept"). A conflict
resolved silently will be re-litigated by every later screenshot.

## Acceptance: mechanism fulfilment, not pixel similarity

Review places our frame and the reference side by side at the same size
and checks mechanism by mechanism. Resemblance is not the criterion; a
frame can look nothing like the reference and fulfil it, or mimic its
palette and fail every mechanism.

| Check | How |
|---|---|
| Value structure | Same sampling script on our frame (state HUD exclusion): p5/p50/p95 and dark/highlight shares inside the bands the recipe derived — not equal to the reference's numbers. |
| Palette roles | Dominant/supporting/accent shares under the same thresholds as extraction; accent still means "look here". |
| Light direction & hierarchy | Greyscale view ([lighting](lighting.md) self-check): one key direction nameable, practicals rationed, subject separates by value. |
| Depth planes | Row/region luminance: foreground/midground/background bands monotonic in the declared direction, adjacent planes ≥0.12–0.18 Y apart or carrying two separators. |
| Accent shape & share | Accent pixels under threshold, and shape as declared (filament/point vs solid). |
| Composition anchor | Eye lands where the recipe said (first/second/third), subject inside its scale band — the reference's subject position is not copied. |

Then the six-dimension [scorecard](scorecard.md), including its
reference-fulfilment items. Order matters, as with recipe conformance:
unfulfilled mechanism → fix fulfilment or amend the recipe before
scoring; fulfilled mechanism, low score → the extraction or derivation
was wrong, revise it and bump the recipe version. Scoring a frame
against a reference it never attempted teaches nothing.

Check/bypass still applies per key mechanism ([style-recipe](style-recipe.md)):
the bypass frame (mechanism off, same camera) is what proves the
reference-derived mechanism is load-bearing in our scene, not just
present in the reference.

## Anti-patterns

- **Copying composition.** Same subject position, same props, same
  layout with our names on it. Mechanism transfers; staging does not.
- **Palette without value structure.** Taking hexes and skipping the
  luminance bands. #23's palette at #04's brightness is a different,
  worse frame; colour is the last layer of the extraction, not the first.
- **Reference as texture/backdrop.** Shipping the image, or a crop of
  it, inside the game. It is a measuring instrument, not an asset.
- **Numbers copied, not derived.** Extraction values pasted into slots
  (or hero calibration values pasted, run5) without the scene-specific
  derivation step. Correct implementation of someone else's numbers is
  still someone else's scene.
- **Averaging references.** Blending a low-key and a high-key reference
  into a mid-grey compromise instead of declaring a primary per slot.
- **Threshold-free accent claims.** "About 5% red" with no stated
  threshold, or a hue-family share presented as an accent share.
- **Extraction from the thumbnail description.** Writing the mechanism
  from what the reference was supposed to show without opening the
  frame. Look first; two of this set's subject positions were not where
  the brief implied, and one subject was darker than its background.
- **Story-word retrieval.** Searching themes imports plots; searching
  mechanisms imports technique.
