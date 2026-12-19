# Generated image workflow: brief, budgets, adapter contract

## The pipeline

`brief -> generate -> inspect -> convert -> integrate -> verify`

1. **Brief** — use class first, then subject, size, alpha, style anchors.
2. **Generate** — through the provider adapter; record files, seed/parameters
   if exposed, date, license terms.
3. **Inspect** — intake checklist plus the image in its real slot at final
   size, screenshotted. A full-screen preview hides every legibility problem.
4. **Convert** — crop, downscale to target, fix alpha, pad for atlas/bleed,
   quantize/compress within budget. Shipping file ≠ raw generation; archive
   the raw with the manifest.
5. **Integrate** — `SpriteFrame` / atlas / material route per use class.
6. **Verify** — screenshot in scene, including minified/distant views where
   mip fringe and muddy detail show up.

## Adapter contract

- **Input**: brief text, optional reference image, declared parameters
  (target size, alpha requirement, use class).
- **Output**: image files plus metadata — provider, date, seed/parameters if
  exposed, license terms.
- **Not specified here**: endpoints, parameter names, model names, pricing.
  Those follow the provider's official documentation; anything recalled from
  memory is `UNVERIFIED` until a real run proves it.

Swapping providers changes only the generate step. Briefs, size/alpha rules,
intake, and manifests stay identical.

## Credentials

- Environment variable: `GEMINI_API_KEY`.
- Probe with `node scripts/probe-asset-credentials.mjs` (repo root); it prints
  `GEMINI_API_KEY=SET` or `=MISSING` and nothing else.
- The value never enters the repository, browser code, build output, or logs.
  Generation is tool-side; the game ships only image files.
- `MISSING` is normal, not an error: Canvas fallback, `replace: true`.

## Brief template

```text
Use class:     concept / tileable texture / icon-sprite / UI panel / backdrop
Subject:       <what, pose/orientation, distinguishing features>
Target size:   <final px in game>  Generate at: <>= final, power-of-two if tiling>
Alpha:         transparent background required / opaque full-bleed
Style anchors: <reference image path, palette, outline, lighting, detail level>
Composition:   <centered, padding %, facing, no text unless specified>
Exclusions:    <text, watermark, border frame, drop shadow, extra objects>
Set:           <set name; siblings this must match>
```

"Exclusions" earns its place: generated icons arrive with baked drop shadows,
rounded-corner frames, and gibberish text unless told not to — and intake
rejects them when they do.

## Budgets (starting points)

| Use class | Generate | Ship | Notes |
|---|---|---|---|
| Icon / sprite | 512–1024 | 128–256 | legible at ship size is the test |
| Tileable texture | 1024 | 512–1024 POT | seamless check at 2×2 tiling |
| UI panel (nine-slice) | 512 | 256–512 | corners crisp, center plain |
| Backdrop / sky | widest aspect, ≥1920 wide | ≤2048 wide | keep HUD zones quiet |
| Concept | any | not shipped | anchors style; manifest only |

Set a total image byte budget per scene/screen; atlases make the sum visible.

## Style consistency protocol

- One **anchor reference** per set: the first approved image (or a supplied
  reference) travels with every later brief in the set.
- Same brief template, only the subject slot changes; palette and outline
  wording copied verbatim, not paraphrased per asset.
- Record seed/parameters when exposed; regenerate siblings from the anchor's
  settings before trying new wording.
- Judge as a set: one contact-sheet screenshot at final sizes. Drift in
  palette, outline weight, light direction, or detail density fails the
  outlier, not the set.

## Manifest entry

```json
{
  "id": "icon-potion-red",
  "kind": "gen-image",
  "provider": "<provider name or fallback>",
  "brief": "<brief text or path>",
  "reference": "assets/concept/style-anchor.png",
  "seedParams": "<as exposed by provider, or null>",
  "generated": "2026-12-12",
  "license": "<terms as stated by provider>",
  "file": "assets/ui/icon-potion-red.png",
  "target": { "size": [256, 256], "alpha": true, "insets": null },
  "check": "pass: alpha clean, legible at 64px, screenshot <path>",
  "replace": false
}
```

No entry, no ship. Review `replace: true` entries before any release claim.
