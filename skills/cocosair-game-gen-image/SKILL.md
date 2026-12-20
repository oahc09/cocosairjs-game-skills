---
name: cocosair-game-gen-image
description: "Generate and integrate 2D art for cocosairjs games. Use for concept, texture, icon and UI briefs, SpriteFrame/atlas routing, and Canvas fallbacks."
license: MIT
compatibility: "Installed cocosair.js package or cocosairjs source checkout. Browser rendering requires WebGL 2; tooling requires Node.js >=18. Use host-provided tools and the user-authorized workspace."
allowed-tools: Read Edit Write Bash
when_to_use:
  - generate concept art, textures, icons, UI art, or sky/background art
  - decide size, transparency, and slicing rules for a generated image
  - keep a set of generated images in one consistent style
  - route a generated image into SpriteFrame, atlas, or material use
  - keep building when no image provider credential or quota is available
owns: [gen-image-brief, image-use-classes, size-alpha-rules, style-consistency, gen-image-manifest, canvas-fallback]
not_for:
  - generated 3D models and GLB intake -> cocosair-game-gen-3d
  - generated SFX, music, ambience, voice -> cocosair-game-gen-audio
  - texture/atlas loading, caching, disposal -> cocosair-assets
  - Canvas UI layout, widgets, HUD structure -> cocosair-game-ui
  - Canvas host, layers, Label and widget APIs -> cocosair-ui-2d
  - scope tiers, phase order, done judgement -> cocosair-game-director
layer: game-production
metadata:
  author: "oahc09@gmail.com"
  version: "0.3.13"
  last-updated: "2026-12-20"
  description_zh: "cocosairjs 生成式图片资产：用途划分、尺寸与透明通道规范、风格一致性、SpriteFrame/atlas 集成路由、manifest 与 Canvas 程序化降级。"
---

# Cocosair generated image assets

Owns getting a generated image from brief to a checked texture, sprite, or background in a cocosairjs game —
or to a procedural Canvas stand-in when generation is unavailable. Loading and lifetime belong to
`cocosair-assets`; UI structure belongs to `cocosair-game-ui` / `cocosair-ui-2d`. This skill decides what to
generate, in what shape, and whether the result may enter.

## Use classes — the brief starts from the destination

| Use | Destination | Shape rules |
|---|---|---|
| Concept / mood | reference only, never shipped as-is | any size; record what it anchored |
| Tileable texture | material map | power-of-two, seamless edges, no baked lighting direction unless intended |
| Icon / sprite | `SpriteFrame` on a UI or 2D node | transparent background, even padding, readable at final pixel size |
| UI panel / button art | nine-slice `SpriteFrame` | flat stretchable center, corners that survive stretching |
| Sky / backdrop | full-screen quad or scene background | widest aspect the game targets, no focal detail behind HUD zones |

An image generated without a use class comes back the wrong size, wrong alpha, and wrong style. Pick the row
first; the brief inherits its constraints.

## Provider-agnostic workflow

`brief -> generate -> inspect -> convert -> integrate -> verify`, always in that order, whichever provider
sits behind it.

- The provider layer is an **adapter contract**: input is a brief (plus optional reference image and
  parameters), output is files plus metadata. Never invent a provider's endpoint, parameter names, or model
  names. Provider specifics follow that provider's official documentation and are `UNVERIFIED` until actually
  run.
- Probe before planning around a provider: `node scripts/probe-asset-credentials.mjs` prints only `SET` /
  `MISSING` per variable. For images the credential is the `GEMINI_API_KEY` environment variable. Credentials
  live only in the environment: never committed, never in browser code, never printed in logs — not even a
  prefix.
- Missing key, exhausted quota, or failed generation routes to [fallback](references/fallback.md), marks the
  stand-in for replacement, and never blocks the main line.

## Size and alpha rules

- **Power of two** for anything that tiles, mipmaps, or repeats (256/512/1024); wrap modes and mip generation
  assume it. Non-power-of-two is acceptable only for one-off clamped art (a backdrop), and even then prefer
  rounding up and cropping in UV space.
- **Alpha is a requirement, not a hope**: icons and sprites need a real transparent background. Check the
  alpha channel at intake — a checkerboard *painted into* the image is a failed generation, not transparency.
- **Bleed margin**: keep meaningful pixels a few pixels inside the edge, and pad atlas regions, so mip
  sampling and linear filtering do not pull in neighbour colours. Edge-to-edge detail fringes at minification.
- **Nine-slice headroom**: panel art keeps corners and borders in a fixed frame and a plain, stretchable
  center; record the inset values (`insetTop/Bottom/Left/Right` on `SpriteFrame`) in the manifest.
- Generate at or above final display size, downscale at conversion; never upscale a small generation and call
  it crisp.

## Style consistency

Sets drift unless anchored. Keep one reference image per set and pass it (or its brief) with every generation;
reuse the same brief template with only the subject slot changing; record seed/parameters when the provider
exposes them so a sibling asset can be regenerated in-family. Judge the set side by side in one screenshot at
final size — palette, outline weight, lighting direction, and detail density must read as one hand. One
off-style icon is regenerated, not shipped as variety.

## Intake gate and integration route

Run [integration-checklist](references/integration-checklist.md) before integration: dimensions, alpha, edge
bleed, legibility at final size, and a screenshot of the asset in its real slot. Surface textures additionally
pass the `cocosair-game-graphics` textures audit: named vocabulary class, feature scale in world units,
wrap/mip discipline, flat-colour residual check. Then route by destination:

- Single sprite/icon: load through `cocosair-assets` (`AssetBank` ownership, `Texture2D` / `ImageAsset`), wrap
  in a `SpriteFrame` (`SpriteFrame.createWithImage(...)` for an image source), assign to a `Sprite` on the
  Canvas UI layer assembled by `createUICanvas` — UI art under the wrong layer or camera simply does not
  render.
- Many small images: pack into an atlas and load with `loadAtlas(url, { bank, ... })`, taking frames from the
  atlas handle / `createAtlasSpriteFrame(...)`; region rects are top-left origin. Atlas lifetime and disposal
  stay with `cocosair-assets`.
- Texture for a 3D material: `Texture2D` via `cocosair-assets`; set wrap and filtering for tiling deliberately
  instead of accepting defaults.
- A shared `SpriteFrame` stretched across differently sized nodes distorts; clone it or use nine-slice insets
  where aspect matters.

## Asset manifest

Every generated or fallback asset gets a manifest entry: source provider (or `fallback`), the brief and
reference image used, seed/parameters when exposed, generation date, license terms as stated by the provider,
file path, target size/insets, and the intake-check result. No manifest entry, no ship — its provenance and
license are unknown. Fallback entries carry `replace: true`.

## Reference map

- [Brief template, use-class budgets, style anchoring](references/workflow.md)
- [Image intake checklist and SpriteFrame/atlas routing](references/integration-checklist.md)
- [Offline Canvas-drawn stand-ins and atlas slicing](references/fallback.md)
