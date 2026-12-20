# Textures: surface vocabulary instead of flat colour

Material score dies on flat colour: every surface the same smooth
plastic, distinguished only by hue. The cure is a surface vocabulary —
each material class gets a procedural texture with a mechanism (grain,
weave, scale, brush), a roughness behaviour, and a gloss word. This
reference owns the look decisions; texture mechanics route to
`cocosair-assets`, material properties and defines to
`cocosair-materials-effects`, generated images to
`cocosair-game-gen-image` (which must still pass the audit here).

## The pipeline (verified snippet)

Draw on an offscreen canvas, wrap as `ImageAsset` -> `Texture2D`, bind
to a `builtin-standard` material. The macro is `USE_ALBEDO_MAP` on
standard (`USE_TEXTURE` is the unlit one); the wrong macro renders flat
colour with no error. Verified against the engine `.d.ts` (compiles in
the scaffold typecheck):

```ts
export function makeSurfaceMaterial(
    draw: (ctx: CanvasRenderingContext2D, size: number) => void,
): Material {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    draw(ctx, size);
    const texture = new Texture2D();
    texture.image = new ImageAsset(canvas);
    texture.setWrapMode(Texture2D.WrapMode.REPEAT, Texture2D.WrapMode.REPEAT);
    texture.setMipFilter(Texture2D.Filter.LINEAR);
    texture.setAnisotropy(4);
    const material = new Material();
    material.initialize({ effectName: 'builtin-standard', defines: { USE_ALBEDO_MAP: true } });
    material.setProperty('mainTexture', texture);
    material.setProperty('tilingOffset', new Vec4(4, 4, 0, 0)); // x/y tiling, z/w offset
    return material;
}
```

Contracts that bite:

- Bind a `Texture2D`, never an `ImageAsset` or `SpriteFrame`:
  sampler properties silently no-op on the wrong type and the write
  still counts as success.
- One `Material` per look. The shared builtin materials are single
  objects; writing through them recolours every consumer.
- Property names are effect-declared and case-sensitive. On
  `builtin-standard`: `mainColor`, `mainTexture` (alias `albedoMap`),
  `tilingOffset`, `roughness` (default 0.8), `metallic` (0.6),
  `specularIntensity` (0.5), `occlusion` (1), `emissive`,
  `emissiveScale` (**`Vec3`, not scalar/`Vec4`** — wrong type throws
  `AIR_E_MATERIAL_TYPE` at first material write and kills boot before
  test hooks register; seen twice in fresh runs), `normalMap` + `normalStrength` (`USE_NORMAL_MAP`),
  `pbrMap`, `occlusionMap`, `emissiveMap` — each map behind its own
  `USE_*_MAP` define. Full table: `cocosair-materials-effects`.
- `Color` channels are 0-255 bytes converted at write; `Vec4` is
  verbatim fractions. Byte values in a `Vec4` blow out silently.
- Textures upload after `createAirApp()` (device must exist); whoever
  creates a texture owns destroying it.

## Surface vocabulary

Name the mechanism, then generate it. Each class states: pattern
mechanism, scale (features per texture tile), value range, roughness,
gloss word. Starting vocabulary — extend it in the recipe, do not
improvise per object:

| Class | Mechanism | Generation notes | Roughness | Gloss |
|---|---|---|---|---|
| Wood | Grain lines along one axis + knots | Sine-warped stripes, seeded knot centres, value ±12% | 0.65-0.8 | Broad sheen |
| Stone / concrete | Value-noise blotches + speckle | 2-3 noise octaves, sparse dark pits, no direction | 0.85-0.95 | Matte |
| Brushed metal | Fine parallel streaks | 1px lines, slight value jitter, one direction | 0.3-0.45, metallic 0.8+ | Narrow highlight |
| Fabric / felt | Cross weave | Two perpendicular stripe sets at low contrast | 0.9-1.0 | Matte, rim only |
| Scales / tiles | Overlapping rows | Offset row arcs, darker seam line, per-scale tint jitter | 0.4-0.6 | Specular sparkle |
| Moss / organic | Clustered blobs, two greens | Seeded blob clusters, soft edges, darker base | 0.9-1.0 | Matte |
| Crystal / gem | Facet value steps | Flat polygon cells, hard value jumps, emissive trim | 0.1-0.25 | Sharp glints |
| Checker / arena floor | Grid + wear | Cells with edge darkening, noise wear inside cells | 0.6-0.8 | Broad sheen |
| Skin / soft body | Subtle mottling | Very low contrast noise, warmer creases | 0.55-0.7 | Soft sheen |

Generation discipline:

- **Seeded everything.** Same seed, same texture, every load — or the
  self-review loop compares different surfaces each round.
- **Tileable or clamped, decided.** Repeating surfaces draw wrap-safe
  patterns (features crossing edges continue) and set `REPEAT`;
  one-off faces clamp. A visible seam grid is a texture bug, not a
  style.
- **Value range is the design.** Pattern contrast ±8-15% around the
  base colour reads as substance; ±40% reads as camouflage and fights
  gameplay readability. State the range in the recipe.
- **Scale in world units.** "Grain period ~0.15 m" via `tilingOffset`,
  checked in frame — texture features that land at 2px or 200px both
  disappear.
- **Supersample**: draw at 2x, let mips downscale.

## Roughness and gloss words

Flat colour plus default roughness 0.8 / metallic 0.6 is the plastic
default. Every material class states its gloss behaviour in words the
screenshot can refute:

- **Narrow-lobe highlight**: low roughness (0.15-0.35), highlight
  stays a small bright patch that moves with the camera — crystal,
  polished metal, wet surfaces.
- **Broad sheen**: roughness 0.5-0.7, wide soft gradient across the
  form — wood, arena floor, painted metal.
- **Matte**: roughness 0.85+, form reads from value and texture only —
  stone, fabric, moss. Matte classes need stronger texture contrast
  because they get no specular help.
- **Fresnel rim**: edge brightening at grazing angles sells glass,
  energy and soft bodies; on standard material it comes from low
  roughness + environment/ambient terms, or a custom effect
  (`cocosair-materials-effects` custom GLSL) when the recipe budgets
  it. Name which route; do not claim rim from a colour change.
- **Emissive is a budget**: emissive surfaces are accents with a pixel
  share cap (Color-Grade slot), not a material class for whole props.

Metallic above ~0.5 without an environment term goes dark and muddy;
if the scene has no sky/env contribution, keep metallic low and let
roughness + texture carry the metal read.

## Normal detail without a normal-map pipeline

There is no tangent-space authoring pipeline in the code-first route,
but `USE_NORMAL_MAP` + `normalMap` + `normalStrength` exist on
`builtin-standard`. Procedural option: derive a height canvas from the
same pattern function, convert height gradient to a tangent-space
normal canvas (RGB = tangent/bitangent/normal), bind both. Keep
`normalStrength` modest (0.5-1.0); overcooked normals shimmer in
motion. Box geometry ships tangents; sphere/cylinder/cone/capsule do
not declare them in their generator output — verify the frame before
claiming normal detail on those forms, and fall back to albedo
contrast + roughness variation where tangents are absent.

## Triplanar / world-space projection: fake with a price

Generator UVs stretch on scaled forms (a stretched sphere smears its
texture). Options in order of cost:

1. **Fix scale first**: keep primary-mass axis scales within ~1.5x of
   each other, or accept stretch as part of the form language.
2. **Per-face tiling**: boxes already give each face full UVs;
   `tilingOffset` per material class keeps feature scale honest.
3. **Custom triplanar shader**: world-space projection in a custom
   effect — real cost (three samples, blend weights, custom GLSL
   maintenance, shader-preflight gate). Budget it in the recipe as a
   mechanism with check/bypass, or do not claim it. There is no
   builtin triplanar switch; writing "triplanar" in a slot without
   the custom effect is fiction.

## UV, wrap, mip, colour-space discipline

- Wrap defaults are `REPEAT` in source (some docs say clamp — trust
  the frame). Set wrap explicitly per texture; never inherit by luck.
- Mip filter defaults to `NONE`: minified textures shimmer until
  `setMipFilter(Filter.LINEAR)` is set. Ground planes and floors also
  want `setAnisotropy(4-8)` or they smear at grazing angles.
- Canvas pixels are sRGB-authored; `mainColor`/`emissive` are declared
  `linear: true` and converted at write. Washed-out or crushed colour
  after upload is a colour-contract bug first, a repaint last
  (`cocosair-rendering` color-contract).
- Atlas generated surfaces into one texture when many small classes
  share a scene; pad cells 2-4px against mip bleed. One 1024 atlas
  beats forty 128 textures on draws and memory.

## Texture memory budget

Planning math: width x height x 4 bytes, plus ~1/3 for the mip chain.
256x256 RGBA ≈ 0.35MB with mips; 512 ≈ 1.4MB; 1024 ≈ 5.3MB. A polished
scene with 6-10 procedural surfaces at 256-512 sits under 10MB —
texture memory is rarely the binding constraint; draw calls and
transparent coverage are. Rows live in [art-budget](art-budget.md);
state per-class size in the recipe Performance slot.

## Flat-colour residual audit

Before scoring Material, walk the frame model by model:

- [ ] Every hero/collectible/hazard surface has a named vocabulary
      class (not "blue plastic").
- [ ] No surface at default roughness/metallic by accident; each class
      states both numbers.
- [ ] Texture feature scale checked in frame (not 2px, not 200px).
- [ ] No seam grid, no smeared stretch on scaled forms, no shimmer
      (mip filter set).
- [ ] Ground/floor has texture + anisotropy; it is the largest surface
      in frame and the easiest to leave flat.
- [ ] Emissive pixel share within the Color-Grade cap.
- [ ] Bypass frame with textures off: if the read barely changes, the
      textures are too subtle to earn their budget — raise contrast or
      cut them.

A Material score above 4 with any box unchecked is a scoring error,
not a style choice.

### Material-floor round

When Material is the tied floor, do not start by repainting the hero.
Make a model-class table from the exact frame (floor, walls/props,
vegetation, rock, cloth, skin/soft body, hazard, collectible, metal,
emissive) and mark each as textured/gloss-named, intentionally flat
silhouette, or residual flat colour. One round may replace the residual
class vocabulary as a single mechanism, but it must preserve palette
roles and accent shares, state texture count/memory, and show a
same-camera before/after plus gates. Shared textures tinted per class
are preferred over one new texture per prop. If the after frame only
looks noisier at gameplay distance, roll back or reduce contrast:
material detail that cannot be named in a crop has not raised the floor.

### Tiling-break and canopy vocabulary (measured 2026-12-20)

Checkerboard floors and cone trees are the two fastest "generic" reads.
Measured fixes that kept draw budget:

- **Floor:** irregular slab grid (unequal splits, per-slab tone with no
  checker parity, wavy seams, local bevels, larger slabs via lower
  tiling) plus ONE non-tiled wear overlay (large-scale mottling, worn
  path, edge falloff). The overlay breaks repetition at a scale the
  tile cannot; two tiled layers still read as a pattern.
- **Trees:** one layered branch-disc canopy mesh (5 drooping skirts,
  per-segment radius modulation, flat shading, per-tree asymmetry /
  lean / tone) replaces stacked cones and can *save* draws (measured
  -13). Needle texture painted in matching horizontal bands (dark skirt
  base, fan needles, frost tips) so texture and geometry agree.
- **Ground medallion/ring:** a hard glowing ellipse reads as a sticker.
  Broken arcs + rune ticks + wear erasure + inner gradient integrate it
  into the floor material instead of floating above it.

### Whole-surface non-tiled ground (measured 2026-12-20, coastal TD)

When the play surface is one bounded island/board, skip tiling
entirely: paint ONE non-tiled texture for the whole surface — large
soft value patches, wind-direction streaks, worn band along the route,
edge darkening. Tiled noise grass reads as TV static at gameplay
distance; the single-texture version removed the noise read at zero
extra draws. Streak contrast must survive the gameplay-distance frame,
not the texture preview — verify in-frame and raise contrast once if
it vanishes.
