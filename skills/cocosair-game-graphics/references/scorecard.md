# Visual scorecard: six dimensions, anchored

Score what is in the screenshot, not what the code intended. Each dimension
gets 1-5 in half points plus one sentence of visible evidence. A score
without evidence is an opinion; evidence without a score cannot be tracked
across rounds.

## Anchors

### Composition

- **1** — Subject competes with clutter; eye lands nowhere first; important
  content touches or crosses the frame edge by accident.
- **3** — Subject is findable and roughly placed, but secondary elements
  pull equal weight, dead space sits where action should be, or actors
  sit below the recipe scale band so form layers merge.
- **5** — First glance lands on the subject at gameplay distance;
  player/collectible/hazard projected sizes sit inside their recipe
  bands, supporting elements form a clear path to the subject, and
  margins/negative space look chosen at every target aspect ratio.
  Scale bands and measurement: [scale-and-depth](scale-and-depth.md).

### Light & shadow

Rig, ratios and greyscale self-check: [lighting](lighting.md). Score the
frame, then name which rig mechanism is missing or over cap.

- **1** — Flat or contradictory: no light direction, objects float without
  contact, highlights fight each other, or a local light blows out a
  white pool (overexposure hard gate fails).
- **3** — One direction reads and contact shadows exist, but depth is thin:
  foreground/background share the midground value range, background is
  a large flat region, or fog/value separation is absent. Typical
  signature: ambient left at engine default (`skyIllum` 20000) washing
  shadow sides to lit-side value, one light total, no rim — the exact
  configuration that scored 3.5 in four consecutive polished rounds.
- **4** — Ambient capped with a stated ratio, directional fill and rim
  mechanisms present and visible in greyscale (subject separates from
  background by value, shadow sides model form), shadow quality set
  deliberately (PCF, texel budget, contact supplement), practicals
  spill without pooling. Remaining gap named (e.g. background still
  shares midground saturation).
- **5** — Direction, falloff and shadow shape model the forms; value,
  saturation, fog and overlap separate foreground, midground and
  background without outlines doing the work, warm/cool contrast is
  deliberate, highlights approach the top of the curve as accents only,
  and the background passes the flat-region/dominant-colour caps in
  [scale-and-depth](scale-and-depth.md).

A Light score above 4 with ambient at default, one light total, or no
fill/rim mechanism named in the recipe Light slot is a scoring error.

### Material

- **1** — Everything is flat colour; metal, cloth, water and skin are
  indistinguishable except by hue.
- **3** — Main surfaces differ (rough vs glossy, matte vs emissive) but
  close-ups or grazing angles break the illusion.
- **5** — Each substance is identifiable in a greyscale crop; specular,
  roughness and emissive behaviour agree with the light.

### Colour

- **1** — Palette is accidental: saturated colours everywhere, or mud where
  contrast should be; accent colour also used for decoration.
- **3** — A dominant family exists, but supporting colours drift in
  temperature or the accent appears too often to mean anything.
- **5** — Dominant / supporting / accent roles hold across screens; the
  accent still means "look here"; day and night variants keep the roles.

### UI hierarchy

- **1** — Text and panels compete with the world; the primary action is
  found by reading everything.
- **3** — Primary information is ranked, but secondary readouts or panels
  steal weight, or contrast fails over bright world areas.
- **5** — Rank is visible at arm's length: one primary action, supporting
  readouts quieter, text legible over the busiest background frame.

### Motion

- **1** — Movement is noise: idle animation, particles or camera drift
  compete with gameplay signals, or state changes have no visible motion.
- **3** — Important changes animate, but timing or amplitude is uniform —
  everything moves the same amount at the same speed.
- **5** — Motion has hierarchy: anticipation, action and settle differ per
  event class; idle motion never outshouts a gameplay signal.

Motion evidence is a sequence, not a still. Score it from a labelled
phase sheet or frame sequence at fixed camera/seed class covering idle,
locomotion, collect/contact and hit/settle; frame-difference metrics may
prove that pixels changed, but the reviewer still judges hierarchy and
readability. A still frame can support at most a provisional motion
note, never a polished motion claim. Every motion mechanism named in
the recipe must appear in the sequence or be removed from the recipe
before scoring (spec/build drift).

A 4.5 means: between the 3 and 5 anchors, with the remaining gap named in
one sentence (for example "composition 4.5 — subject clear, top-left panel
still pulls first glance on the small viewport"). If the gap cannot be
named, the score is not 4.5, it is a guess.

## Bars by tier

| Tier | Bar |
|---|---|
| prototype | No bar; score only to choose the next fix. |
| playable | Every dimension >= 3.5, no red line. |
| polished | Every dimension >= 4.5, no red line, at the smallest and largest target viewport, day and night if both exist. |

Averages are reported for tracking only. One dimension at 3.0 with five at
5.0 is a 3.0 frame, because that is where the player's eye stops.

## Red lines (fail regardless of scores)

- Blank, white or black frame in any supported state, including after a
  post-process failure fallback.
- Gameplay-critical text or the primary action unreadable or occluded.
- A state the player must distinguish (danger, selected, locked, ready)
  distinguishable by colour alone with no shape, icon or motion difference.
- Night or any alternate mood where the subject merges into the background.

## Recipe conformance comes before scoring

If a StyleRecipe exists (polished tier always, playable light recipe), the
first check is fulfilment, not taste: walk the slots against the screenshot
— palette tokens present, light ratio in range, subject share inside the
specified band, preview frame matching the recipe version. A frame that
does not fulfil its own spec is scored as a spec/build drift defect first;
fix the spec or the build, then score. Scoring an unfulfilled recipe as if
it were the target teaches the loop to chase accidents. Recipe format:
[style-recipe](style-recipe.md).

## Scoring against a target

When a reference look exists, extract measurable structure before scoring:
subject share of frame width, UI occlusion share, subject-to-background
value contrast, palette roles, light direction. Score against those
measurements, not against a vibe. Copying composition ratios is alignment;
copying the reference's art, names or text is not — keep assets original.
Extraction protocol: [reference-driven](reference-driven.md).

### Reference-fulfilment checks (before dimension scores)

Polished tier always has a reference extraction; walk it against the frame
side by side at the same size. Each item passes, fails, or is recorded as
a declared refusal (gameplay readability outranked the reference — see
keep/change). Pixel similarity to the reference is never the criterion.

| Check | Pass condition |
|---|---|
| Value structure | Own frame sampled with the extraction script (HUD exclusion stated): p5/p50/p95, dark/highlight shares inside the recipe's derived bands. |
| Palette roles & accent share | Dominant/supporting/accent shares under the extraction thresholds; accent shape as declared (filament/point vs solid). |
| Light hierarchy | One key direction nameable in greyscale; practicals rationed to their share; subject separates by value. |
| Depth planes | Foreground/midground/background luminance bands in the declared order, adjacent planes separated per recipe. |
| Eye path | First/second/third landing as the Composition slot declared — not the reference's staging. |

Unfulfilled mechanism: fix fulfilment or amend recipe/extraction before
scoring dimensions. Fulfilled mechanism with a low dimension score
indicts the derivation, not the execution — revise and bump the recipe
version. Record the five checks in the score record (below).

## Record format

```text
Shot: <state, viewport, DPR, seed, time-of-day>  Build: <commit or file>
Composition 4.0 — subject centred-left, right third empty without purpose
Light       3.5 — direction clear, contact shadow missing under hero
Material    4.5 — water/glass/metal distinct; cloth still reads as plastic
Colour      4.0 — accent also used on decorative trim, dilutes meaning
UI          4.5 — rank clear; timer contrast weak over bright sky
Motion      3.5 — idle sway same amplitude as hit reaction
Largest gap: Light. Next change: enable receiver shadows on ground set.
Reference: value PASS, palette PASS, light FAIL (practicals 4.1% vs 2% budget),
  depth PASS, eye path PASS. (Polished tier; omit only with declared skip.)
```

Keep records with the paired screenshots. A later round that cannot show
its before record did not run the loop, whatever the final frame looks like.

## Screening mode (multi-candidate)

When scoring candidates against each other (see
[multi-candidate](multi-candidate.md)): same states/seed class/framing per
candidate, hard-gate output attached, vetoes applied before ranking,
reviewer scores before reading executor self-scores, lowest dimension is
the headline, losers recorded with elimination reasons. Report the
candidate ceiling and the single-candidate baseline separately.

## Evidence pack and single-axis A/B gate (absorbed 2026-12-20)

External review (see eval/results/2026-12-20-idea-research.md) found the
pack's review loop strong on paired blind scoring but missing three
mechanical pieces. Adopted, original wording:

- **Fixed shot list.** Every polish round captures the same states at the
  same seed/framing/resolution: wide, gameplay, and one off-axis shot for
  scene rounds (UI hidden), title / HUD-full / result shots for UI rounds
  (UI shown). Animated subjects add a 6-frame strip at ~150 ms intervals
  from the gameplay shot. A round that changes the shot list cannot claim
  a delta.
- **Standard evidence pack.** Before scoring, assemble gallery (hero /
  enemy / prop prototypes isolated on a neutral pedestal), title,
  busy-play (peak-action frame: subject scale, depth planes, hostile
  colour hierarchy, HUD under load), and a filmstrip across the session.
  The reviewer scores the pack, not builder-chosen screenshots. UI judged
  only on a calm frame is how a 3.5 hides.
- **Single-axis A/B promotion gate.** After polishing the lowest axis,
  show a fresh reviewer the previous and current same-shot frames
  unlabelled and ask only which is better on that axis. Pass that before
  spending a full rubric re-score; cap scored rounds (5 is a sane
  default) and let the worst axis decide, including failing to finish.
  Reviewer input is rubric + screenshots only — no code, builder notes,
  or historical scores.

## Motion evidence honesty (measured 2026-12-20)

- Whole-frame adjacent-frame pixel diff is a phase-sensitive proxy: a
  cleaner after-filmstrip measured 2.28% vs before 2.33% while motion
  genuinely improved. Frame diff may corroborate (feedback sequences:
  collect 1.38/2.11/1.62% mid-peak = echo ring; hit 6.71/4.67/2.79%
  monotonic decay = shake envelope) but never proves a motion gain
  alone. Motion evidence = filmstrip + feedback sequence + timing
  parameters, scored by a reviewer who sees the strips.
- Filmstrips must be captured from a fresh page: under a frozen view,
  bot-residue floaters/vignette do not decay and contaminate every
  frame (one contaminated strip was discarded this round).
- Three-layer timing order: environment (drift/breath/phase offsets),
  subject (turn lag, spring-damped lean with slight overshoot, cloth
  counter-lag), feedback (delayed echo, staggered burst, decaying
  shake). One layer per round; qualitative subject gains may not move
  whole-frame diff at all — record that instead of inflating.
- Feedback must be sized for the strip, not the live game (measured
  2026-12-20, coastal TD): a motion round of small idle sway bought
  zero reviewer points; the round that moved Motion 3.0 -> 3.5 used
  event-scale feedback readable in single frames — hit ring + flash,
  kill ring r~3 world units / 1.3s + burst + 34px gold floater,
  leak red vignette + shake, build landing ring + squash. Check the
  feedback sequence frames one by one: if an event cannot be named
  from one frame, it is too small. Cap flash spheres — oversized
  muzzle/kill flashes read as solid balls, the opposite failure.
