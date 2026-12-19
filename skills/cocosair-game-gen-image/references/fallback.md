# Image fallback: procedural Canvas art that keeps the game moving

Trigger conditions: `GEMINI_API_KEY` probes `MISSING`, quota exhausted,
provider down, generation keeps failing intake. Route here without blocking:
draw the stand-in offline, mark it `replace: true`, keep building.

## Offline Canvas drawing -> Texture2D

Draw with a 2D canvas at build/tool time (or first run, cached), then hand the
canvas to the engine as an image source: `ImageAsset.reset(data)` accepts an
`HTMLCanvasElement`, and `SpriteFrame.createWithImage(...)` accepts an image
source or `ImageAsset` directly. Texture ownership stays with
`cocosair-assets`.

Recipes that read well at game sizes:

- **Icons**: bold silhouette shapes (circle/rounded-rect body + one glyph
  shape), 2–3 flat colours from the game palette, thick darker outline.
  Legibility beats detail — if it fails at 48 px, simplify the silhouette.
- **Panels/buttons**: rounded rect, vertical gradient, 2 px inner highlight,
  plain center so nine-slice insets work exactly as they will for generated
  art. Record the same insets in the manifest.
- **Tileable texture**: base fill + scattered low-contrast shapes drawn with
  wrap-around copies at edges (draw each motif at ±width/±height offsets) so
  the tile is seamless by construction; power-of-two canvas.
- **Backdrop/sky**: layered gradients + silhouette bands (hills, skyline,
  stars) with HUD zones kept low-contrast. Parallax layers are separate
  canvases, same as generated art would be.
- **Sprite/character**: flat-shape character from ellipses/rounded rects with
  a consistent outline; animate by node transform (bob, squash) rather than
  frame art.

One shared palette and outline weight across all fallback art: a coherent
flat style reads as direction, mixed clip-art reads as broken.

## Atlas slicing fallback

When many small stand-ins are needed, draw them onto one power-of-two canvas
in a grid with padding, then slice regions into individual `SpriteFrame`s by
rect (top-left origin, matching atlas convention) or emit a libGDX-style
atlas text file and load it through the normal `loadAtlas` route. Either way
the game code consumes frames, not drawing code — replacement art later
repacks the same regions and no call site changes.

Keep region names identical to the manifest ids so generated replacements map
1:1 onto fallback slots.

## Marking and replacement

- Manifest entry: `"provider": "fallback"`, `"replace": true`, the original
  brief, canvas recipe notes, target size/insets.
- Asset ids keep their final names (no `temp-` prefix in code); the manifest,
  not the filename, carries the placeholder status — renaming on replacement
  is how references break.
- Before a `polished`/release claim, list `replace: true` entries: generate,
  deliberately keep as flat procedural art (update manifest), or disclose.
- Replacement runs the full pipeline — brief, intake in-slot screenshot, style
  check against siblings — before `replace` flips to `false`.

## Honesty rule

Screenshots and reports label fallback art as procedural stand-ins pending
generation. A clean flat icon is a fine prototype asset; claiming it as final
generated art is not.
