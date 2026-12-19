# Image intake checklist and integration routing

Every generated image passes this gate in its real slot before it ships.
Previewing the raw file full-screen is not intake.

## Pixels

- [ ] Dimensions match the brief: power-of-two where tiling/mips/repeat are
      involved; shipped size is a downscale of the generation, never an
      upscale.
- [ ] Alpha channel is real where required: transparent background, clean
      silhouette edge, no painted checkerboard, no white/black matte fringe.
- [ ] Bleed margin respected: meaningful pixels sit inside the edge; atlas
      regions padded so linear filtering and mips cannot pull neighbour
      colours in.
- [ ] No unbriefed text, watermark, border frame, or baked drop shadow.
- [ ] Tileable textures tile: inspect a 2×2 repeat for seams and obvious
      repetition landmarks.
- [ ] Nine-slice panels: corners/borders fixed, center plain and stretchable;
      inset values measured and recorded.

## In-slot legibility

- [ ] Screenshot in the actual UI/scene slot at final size, on the real
      background it will sit on (light art on light panels disappears).
- [ ] Icon readable at smallest shipped size — squint test at 32–64 px.
- [ ] Set members screenshotted together; style drift fails the outlier.
- [ ] Backdrop leaves HUD zones quiet; focal detail is not behind panels.

## Routing by destination

- **Single sprite/icon**: load through `cocosair-assets` (AssetBank ownership;
  `Texture2D` is the GPU object, `ImageAsset` the CPU pixel source), wrap as
  `SpriteFrame` (`SpriteFrame.createWithImage(imageSourceOrImageAsset)`),
  assign to a `Sprite` under the Canvas assembled by `createUICanvas`
  (`cocosair-ui-2d`). Wrong layer/camera = invisible, not an error.
- **Many small images**: pack an atlas (libGDX-style text + page image) and
  load with `loadAtlas(url, { bank, signal?, baseURL?, pageExt? })`; take
  frames via the atlas handle or `createAtlasSpriteFrame(document,
  pageTextures, region)`. Region rects use top-left origin. A suffix-less
  page file needs an explicit `pageExt`. Ownership/disposal: `cocosair-assets`
  — detach users before disposing, refcounts are not automatic.
- **Material texture**: `Texture2D` via `cocosair-assets`; set wrap
  (`setWrapMode`) and filtering (`setFilters` / `setMipFilter`) deliberately
  for tiling; defaults are not a decision.
- **Nine-slice**: set `insetTop/Bottom/Left/Right` on the `SpriteFrame` from
  the manifest values; verify at the smallest and largest panel sizes.
- **Shared frame trap**: one `SpriteFrame` stretched across differently sized
  nodes distorts; clone per size class or use insets.

## Fail handling

Fixable at conversion (crop, alpha cleanup, downscale, padding): fix once and
re-check. Wrong subject/style/alpha baked in: regenerate with a corrected
brief. Provider unavailable: Canvas fallback marked `replace: true`. Never
ship a failing image because the slot "needs something" — the fallback exists
precisely for that slot.
