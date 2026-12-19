# Procedural art: canvas to sprite, no asset pipeline

Default route when no art files exist or coherence matters more than
detail: draw each texture on an offscreen 2D canvas at load (or build)
time, then hand it to the engine. The look is code, so it is versioned,
seeded and reproducible in screenshots.

## The pipeline

```ts
// After createAirApp: the gfx device must exist before textures upload.
const canvas = document.createElement('canvas');
canvas.width = 256; canvas.height = 256;
const ctx = canvas.getContext('2d')!;
// ... draw with gradients, shapes, seeded noise ...
const texture = new Texture2D();
texture.image = new ImageAsset(canvas);   // ImageAsset: CPU pixels
const frame = new SpriteFrame();          // Texture2D: GPU sampler
frame.texture = texture;
```

`SpriteFrame.createWithImage(imageAssetOrCanvas)` is the one-call variant
for a whole-image frame. Ownership is manual: whoever creates a texture
destroys it; binding a frame to a `Sprite` does not take a reference, so
keep the frame and texture alive as long as any sprite shows them.
Loading, atlas handles and refcount rules: `cocosair-assets`.

## Atlas slicing

Draw many small images into one canvas, upload once, and give each cell
its own `SpriteFrame` sharing the texture:

```ts
function slice(texture: Texture2D, x: number, y: number, w: number, h: number) {
    const f = new SpriteFrame();
    f.texture = texture;
    f.rect = new Rect(x, y, w, h);        // cell inside the atlas
    f.originalSize = new Size(w, h);
    return f;
}
```

- One frame instance per cell, and per display size. A shared frame whose
  `rect` or size is mutated resizes every sprite using it — the classic
  "stretching one panel stretched them all" bug. Set the sprite's
  `SizeMode.CUSTOM` before assigning the frame when node size must win.
- Pad cells (2-4px of gutter, edge pixels extended into the gutter) or
  neighbouring cells bleed in at mip levels and fractional scales.
- Keep the atlas power-of-two-friendly and count it in the art budget:
  one 1024x1024 atlas beats forty 128x128 textures on draws and memory.

## Drawing recipes that hold up

- **Supersample**: draw at 2x final size, let sampling downscale. Edges,
  thin strokes and text-shaped marks survive far better than drawing at
  final size.
- **Seeded noise**: generate value noise / grain from a fixed seed so
  every load and screenshot matches. Unseeded `Math.random` in art makes
  the self-review loop compare different textures each round.
- **Value first**: paint the shape in greyscale values, check it reads,
  then tint. Procedural art fails most often as flat colour with a
  gradient on top; a baked top-light gradient, contact darkening at the
  base and one rim highlight sell volume cheaply.
- **Consistent stroke language**: pick one outline weight and corner
  radius family for icons and panels; mixing weights reads as clip-art
  collage faster than any palette mistake.
- **Palette from roles**: derive tints/shades from the dominant /
  supporting / accent roles in code, so a palette change re-skins every
  generated texture at once. Hard-coded hex per drawing defeats this.
- **Cache by key**: memoise generated textures by their parameter set
  (kind, size, palette version). Regenerating per node wastes memory and
  upload time; regenerating per frame is a bug.

## Colour and format notes

- Canvas pixels are sRGB-authored. If a texture is sampled as linear data
  (or the reverse) the result washes out or crushes; format and decode
  contract checks live in `cocosair-rendering`. When colours look wrong
  after upload, suspect the contract before repainting.
- Colour values in material properties: `Color` channels are 0-255 bytes
  converted at write time; `Vec4` is written verbatim as fractions.
  Passing byte values in a `Vec4` produces out-of-range colour silently.
- Mipmaps: generated levels help minified sprites; if a UI texture must
  stay pixel-crisp, that is a filter choice on the texture, made
  deliberately — see `cocosair-assets` for wrap/filter setters.

## When to stop generating

Procedural art is the default, not a religion. Switch to authored files
when a hero asset needs detail code cannot express economically, and keep
the same budget table either way: an authored 2048 texture costs exactly
what a generated one costs.
