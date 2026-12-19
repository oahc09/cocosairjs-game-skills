# Crystal Warden — hero scale, depth and lighting example

A runnable teaching asset for `cocosair-game-graphics`: one hero whose
three form layers read at gameplay distance, collectible/hazard scale
references, procedural textures, real shadow grounding, a
foreground/midground/background value ladder separated by linear fog,
and the three-point lighting rig from
[../../references/lighting.md](../../references/lighting.md) with a
flat-vs-recipe same-camera pair.

Read [STYLE_RECIPE.md](STYLE_RECIPE.md) first. The governing rules are
in [../../references/scale-and-depth.md](../../references/scale-and-depth.md),
[../../references/lighting.md](../../references/lighting.md),
[../../references/modeling.md](../../references/modeling.md) and
[../../references/textures.md](../../references/textures.md).

## Run it

cocosair.js is not on npm yet. Use the engine checkout alias path:

```bash
npm install
npm run typecheck:local
COCOSAIR_ENGINE_DIR=/path/to/cocosairjs npm run build
COCOSAIR_ENGINE_DIR=/path/to/cocosairjs npm run dev
```

Or place a local SDK tarball named `cocosair.js-1.0.0.tgz` beside
`package.json`, run `npm install`, then use the normal `typecheck`,
`build` and `dev` scripts. Port defaults to 5188 and follows
`PORT` / `COCOSAIR_GAME_PORT`.

## Evidence frames

Build first, then capture the exact `dist/` artifact:

```bash
COCOSAIR_ENGINE_DIR=/path/to/cocosairjs npm run build
npm run capture
```

This writes fixed 1280x800 frames to `preview/`:

- `game.png` — gameplay distance, recipe lighting; scale gate.
- `close.png` — hero form and surface inspection; not gameplay evidence.
- `lighting-recipe.png` — three-point rig (key 65000, ambient skyIllum
  6000 ≈13% of key, fill 12000, rim 26000, staff point 90 lm, PCF 2,
  fixed-area shadow, contact blobs).
- `lighting-flat.png` — engine defaults only (one directional at 65000,
  ambient skyIllum 20000 untouched, hard PCF, CSM): the look that scored
  Light 3.5 in four polished eval rounds. Same camera as recipe.
- `bypass-shadow.png` — shadow map off; contact blobs remain (the named
  degradation fake), cast direction should collapse.
- `bypass-texture.png` — procedural textures off; surfaces flatten.
- `bypass-scale.png` — actors at 0.45x; form layers should merge.
- `bypass-depth.png` — fog off and background values restored; horizon
  separation should flatten.

The same switches work in the dev server, for example
`?view=close`, `?view=game&bypass=depth` or `?view=game&light=flat`.
Calibration overrides for the rig: `?key= ?sky= ?fill= ?rim= ?point=
?pcf= ?shadowmode=csm|fixed` (numbers, recipe mode only).

## What to inspect

- Hero silhouette: robe primary mass; hood/shoulders/arms/staff
  secondary forms; belt/trim/eyes/chest crystal detail.
- Scale: hero about 11-15% of frame height in `game.png`, collectibles
  4.5-7%, hazard 7-11%. Measure pixels; do not trust world units alone.
- Depth: dark foreground corners, readable midground arena, compressed
  background hills/pines/arch separated by fog and value.
- Lighting pair: in `lighting-flat.png` shadow sides wash to lit-side
  value and the hero merges into the pine backdrop by value; in
  `lighting-recipe.png` form modelling, rim separation and contact
  grounding read in greyscale at 50% size.
- Honest boundary: headless captures prove rendering, scale, depth and
  lighting separation. They do not prove real-GPU frame time.
