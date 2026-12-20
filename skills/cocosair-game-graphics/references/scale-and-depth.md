# Subject scale and backdrop depth: make the layers survive gameplay distance

Modeling and textures do not raise a frame when the subject is too small
for its form layers to separate, or when the backdrop is one flat value.
This reference turns those two execution failures into measurable recipe
gates. It owns projected size, camera-to-subject scale conversion,
foreground/midground/background value structure, fog use and empty-
background detection. Form construction stays in [modeling](modeling.md),
surface vocabulary in [textures](textures.md), camera mechanics in
`cocosair-camera`, fog/ambient mechanics in `cocosair-scene-graph`.

## The scale gate comes before detail

Measure the subject's projected bounding box in the fixed gameplay
preview, at the smallest and largest target viewports. World height,
camera distance and a close-up screenshot are not substitutes.

Starting bands for a raised-camera collector / arena game:

| Actor class | Projected height | Projected width | Read requirement |
|---|---:|---:|---|
| Player / hero | 9-14% of frame height | 5-8% of frame width | Primary mass, one secondary form and facing/asymmetry separate |
| Collectible | 4.5-7% of frame height | 2.5-5% of frame width | Silhouette and value separate from ground; no detail smaller than 4 px is load-bearing |
| Hazard | 7-11% of frame height | 5-9% of frame width | Danger silhouette reads before its colour does |
| Scenery prop | 6-18% of frame height | varies | Supports depth; never outranks player or hazard |
| Hero showcase / menu | 45-65% of frame height | 25-45% of frame width | Three form layers and surface vocabulary inspectable |

Other starting bands, negotiated in the recipe rather than worshipped:

- 2D arcade player: 10-16% of frame height; pickup 5-8%.
- Management building: 12-22% of frame width; worker/unit 6-10% of
  frame height.
- Small 364x384-class viewport: player at least 42 px tall, collectible
  at least 24 px tall, unless the recipe names a zoom/follow camera that
  restores those sizes during play.

A player under 7% of frame height in a collector is a scale defect, not
a request for more detail. Fix in this order:

1. Move the camera closer or narrow the visible field; follow the player
   or crop the arena instead of showing the whole map by default.
2. Scale the actor classes up relative to the arena (player first, then
   hazard, then collectible), keeping collision/readability ratios in
   the recipe.
3. Reduce arena size or prop count if the whole field must remain
   visible.
4. Only then spend triangles/texture contrast. Detail below the read
   threshold is budget burned invisibly.

Showing the whole arena is a composition choice with a price. If it
forces the player below the band, the recipe must either accept a
playable-tier read or change the camera contract; it cannot claim the
missing form layers as polish.

## Convert world size, camera and pixels

For a roughly fronto-parallel subject, projected height is:

```text
heightPx ~= viewportHeightPx * subjectWorldHeight
            / (2 * cameraDistance * tan(verticalFov / 2))

cameraDistance ~= viewportHeightPx * subjectWorldHeight
                  / (2 * targetHeightPx * tan(verticalFov / 2))
```

Use camera-to-subject distance along the view axis. A tilted ground
plane foreshortens depth, so collectibles lying on the ground and
actors at the far edge must be measured in the screenshot, not inferred
from the centre actor. Record near-edge, centre and far-edge projected
heights when perspective makes them differ by more than 20%.

Worked check: at 1280x800, vertical FOV 42 degrees, a 1.2 m player at
25 m projects to about `800 * 1.2 / (2 * 25 * tan(21deg)) = 50 px`,
only 6.25% of frame height. The same player needs roughly 16-18 m
camera distance, a 1.7-2.0 m actor, or a narrower visible field to enter
the 9-14% band. Put the chosen lever and resulting pixel size in the
Composition and Camera slots; "raised camera keeps field readable" is
not a scale spec.

## Gameplay-distance readability test

Run this on the fixed preview before scoring Material or Light:

1. View at actual target size, then at 50% linear size. Role, facing and
   primary/secondary forms must still separate without zooming.
2. Convert a crop to greyscale. Player, collectible and hazard must
   remain nameable by silhouette and value; colour may help, not rescue.
3. Name the visible layers out loud: primary mass, secondary form,
   detail/accent. If only one blob can be named, form hierarchy has
   merged at gameplay distance even if the scene graph contains it.
4. Check near, centre and far actors. A readable centre actor does not
   excuse unreadable far-edge collectibles.

Merge diagnosis and repair:

| Signal in preview | Likely cause | Repair with a number |
|---|---|---|
| Secondary form under 6 px or outline gap under 3 px | Subject too small / layers too close | Scale subject or camera 1.25-1.6x; separate layer centres by at least 8% of subject height |
| Adjacent layers differ by under 0.08 normalized luminance | Value merge | Separate adjacent layer values by 0.12-0.18, or add rim/contact separation |
| Detail feature under 4 px carries identity | Detail spent below resolution | Promote it to secondary form, enlarge it, or cut it |
| Silhouette concavity under 4 px | Negative space collapses | Widen the gap or simplify the outline |
| Texture reads, form does not | Surface compensating for scale | Return to camera/subject scale; do not raise texture contrast first |

These are starting thresholds for review, recorded as estimated/tuned in
the recipe until project measurements replace them.

## Three depth planes, three jobs

Every polished 3D frame names foreground, midground and background.
"Background" is a designed plane, not whatever clear colour remains.

| Plane | Job | Starting value / saturation relationship | Density rule |
|---|---|---|---|
| Foreground | Frame the shot, prove near depth, occasional occlusion at edges | Darker or cooler than playfield; low saturation | 5-12% of frame; keep central 60% width clear unless occlusion is the mechanic |
| Midground | Playfield and actors; highest readability | Widest value range; subject key values separated from ground by at least 0.18 luminance | Gameplay silhouettes dominate; scenery does not use accent/danger hues |
| Background | Horizon, scale and atmosphere | Value range compressed to at most 50% of midground range; saturation 40-70% of midground | Edge/detail density at most 40% of midground; large silhouettes over small props |

For a dark scene, a starting value ladder is background 0.08-0.22,
playfield ground 0.18-0.38, subject key surface 0.45-0.85 normalized
luminance. For a light scene invert the ladder deliberately; do not let
all three planes share one value band. Adjacent planes need at least one
separator: value step, saturation step, fog, overlap, scale gradient or
focus. Two separators are safer than one strong outline.

Depth anchors that must be visible somewhere in frame:

- Ground contact: cast shadow or named contact fake under actors.
- Overlap: foreground occludes midground edge; background silhouettes
  overlap each other or the horizon.
- Scale gradient: repeated props/trees/rocks change projected size with
  distance instead of forming one stamped row.
- Horizon/ground termination: the playfield ends into apron, slope,
  wall, water, fog or sky gradient — not into an unexplained flat void.
- Light falloff: background receives less key contrast than the
  playfield, through fog, value choice or material roughness.

## Fog and atmosphere in cocosair.js

Scene fog is real and scene-global: configure `scene.globals.fog`
before running where practical, set `enabled = true` before `type`, and
use numeric types because `FogType` is not a top-level export
(`0` linear, `1` exponential, `2` exponential squared, `3` layered).
Mechanics and ordering traps route to `cocosair-scene-graph`.

Recipe rules:

- Match `fogColor` to the camera clear colour or horizon token unless a
  deliberate colour separation is specified.
- Linear fog: `fogStart` begins beyond the far gameplay edge so actors
  are not washed out; `fogEnd` lands inside the background plane, not
  behind every visible object. Record camera-to-far-edge and
  camera-to-background distances used to derive both numbers.
- Exponential fog: state density plus the distances at which background
  silhouettes should be roughly 25%, 50% and 75% fogged; density alone
  is not reviewable.
- There is no per-material fog exemption in the evidenced path. If hero
  or HUD-adjacent world objects must not fog, solve by distance, layer /
  camera separation, or choose value-layer fakes instead.
- Do not claim accurate per-pixel fog from the flag alone. Capture the
  bypass frame: fog off must visibly flatten background separation; if
  it does not, fog is decoration and its budget is not earned.
- Fog is not a substitute for background geometry. A flat clear colour
  plus fog still reads empty when no silhouette crosses the horizon.

Value-layer fake when fog is budgeted off: background materials use
compressed value/saturation, larger silhouettes, lower texture contrast
and a gradient sky/apron. Name it as a fake in the Light slot and bypass
it by restoring midground values.

## Empty-background and competition checks

Measure the fixed preview, excluding HUD:

- **Flat-region cap:** the largest near-flat connected background region
  should stay under 35% of frame area at polished tier. A top band over
  18% of frame height with fewer than two depth cues (silhouette,
  gradient, fog step, overlap, scale change) is an empty-background
  defect.
- **Dominant-colour cap:** one quantized background colour over 30% of
  frame pixels needs a named reason (intentional sky gradient, fog wall,
  minimal stage) and at least two depth cues breaking it.
- **Competition cap:** background edge density and saturation stay below
  the midground relationships above; background never uses the accent
  or danger token at gameplay strength.
- **Dead-corner check:** corners may be quiet, but two or more large
  dead corners plus a small subject means the camera is showing map
  area the composition is not using. Crop, follow, enlarge subject, or
  place foreground/background anchors with a job.

These caps are conformance checks, not beauty laws. A deliberate
minimal stage can exceed them only when the recipe says so before the
frame exists and the subject scale/readability gates still pass.

## Check / bypass pairs for scale and depth

Define at least two before building:

| Mechanism | Check | Bypass |
|---|---|---|
| Subject scale | Player/collectible/hazard projected heights inside recipe bands at near/centre/far positions; greyscale role test passes at 50% size | Shrink subject or pull camera back to the old scale; form layers should merge, proving scale is load-bearing |
| Background depth | Three planes separable by value/saturation; flat-region and dominant-colour caps pass; fog/value ladder recorded | Fog off or background values restored to midground; horizon should flatten and subject separation drop |
| Foreground framing | Foreground 5-12%, central play corridor clear, no HUD/subject clipping | Foreground hidden; frame should lose near-depth/edge framing without changing gameplay read |
| Grounding | Contact shadow/fake visible under every actor class | Shadows/contact off; actors should float |
| Route / playfield read | Gameplay-critical route (TD path, track, lanes) traceable end-to-end in the gallery frame at 50% size, by value/hue separation from the ground it crosses — a recipe-promised ribbon that renders invisible (coplanar, same value, covered, or **custom-mesh winding facing down and backface-culled** — coastal-TD path was culled whole; reverse indices or cull NONE and prove with a frame) fails composition however good the numbers are | Route material set to ground value; the read must collapse, proving separation was load-bearing |
| Light-volume boundary | No straight value step crossing the ground/playfield from a `RangedDirectionalLight` box edge; audit the gallery frame for diagonal splits before scoring Light (fresh coastal-TD: box edge printed as a triangular split across the grass and read as a rendering bug) | Enlarge/raise the box so the edge leaves the frame (coastal-TD polish: fill/rim boxes 36→95 wide, edges off-island); the split must vanish. Same audit for the shadow fixed-area boundary: `shadowOrthoSize` smaller than the playfield prints a second diagonal value step (17→25 removed it) |
| Backdrop identity | First prove the backdrop can enter the frame: camera pitch vs fov/2 decides whether horizon/sky exist at all (coastal-TD fresh run: 48° pitch + 42° fov put the top ray 27° below horizontal — sky/sun/sea were built but geometrically out of frame; 27.6° pitch restored them). Then check the visible band of a backdrop plane actually spans the gradient: at backdrop distance only a thin y-slice is on screen, so remap gradient stops to that slice or the sky renders as one flat mid-tone. Sea/sky must also separate by hue/value, not both fog to the same mauve. The named setting is identifiable from the backdrop alone (coast = sea + horizon + sky gradient occupying real frame area, not slivers at the slab corners; dusk = ground value agrees with sky, not noon-bright grass under a purple clear colour) | Backdrop replaced by flat clear colour; if the frame barely changes, the backdrop was never built |

Record measured pixel heights in the review, not adjectives. "Hero
bigger" is not evidence; "player 86 px / 800 = 10.8% frame height,
collectible 44 px = 5.5%, far collectible 36 px = 4.5%" is.

## Anti-patterns

- Whole-arena framing chosen first, actor readability discovered later.
- Close-up beauty shot used to claim gameplay-distance form.
- More spikes, trim and texture contrast added to a 40 px subject.
- Background props stamped at one scale/value along the back edge.
- Fog colour different from horizon, or fog starting inside the
  playfield and washing out hazards.
- Foreground silhouettes competing with the player or covering the
  primary action.
- Scorecard Composition 4+ while the player is under the recipe scale
  band or the background fails the flat-region cap. That is conformance
  drift; fix the spec or frame before scoring.
