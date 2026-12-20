# Modeling: from primitive assembly to readable forms

Primitive assembly reads as toys when every actor is one unmodified
generator shape in one flat colour. The fix is rarely a better model
file; it is form hierarchy, silhouette discipline, contact shadow, and
surface texture ([textures](textures.md)). This reference owns the form
decisions; geometry mechanics route to `cocosair-primitives-mesh`,
batching to `cocosair-performance`, generated models to
`cocosair-game-gen-3d` (which must still pass the checks here).

## Silhouette first

Judge form in a greyscale crop at gameplay distance before any material
work. A model passes when:

- Its outline alone names its role (player / collectible / hazard /
  scenery) without colour or HUD help. If two roles share an outline,
  change proportions, not paint.
- The outline has one dominant mass and one clear asymmetry or
  protrusion the eye can lock onto while it moves.
- Negative space inside the outline (gaps between limbs, handles,
  arches) survives at the smallest target viewport.

Write the silhouette verdict into the StyleRecipe Material slot
("hazard reads spiky in greyscale crop at 364px") so review can refute
it. A form that only reads in a close-up beauty shot fails at gameplay
distance, which is the only distance that matters. Projected-size
bands, merge thresholds and the 50%-size greyscale test live in
[scale-and-depth](scale-and-depth.md); below those bands, enlarge the
subject or move the camera before adding form detail.

## Three-layer form hierarchy

Every hero form is built in three layers. Skipping layers is the toy
look:

| Layer | Job | Typical construction |
|---|---|---|
| Primary mass | Role + volume; 60-80% of the silhouette | One generator shape, non-uniformly scaled, or a lathe/extrude profile |
| Secondary forms | Structure: limbs, lid, fins, base, collar | 2-5 smaller shapes intersecting the primary, each with a reason |
| Detail pieces | Scale cues and craft: rivets, trim rings, eyes, seams | Small shapes or texture detail; budgeted, never load-bearing for the read |

Rules that keep the hierarchy honest:

- **Non-uniform scale is modelling.** A sphere scaled (1, 0.72, 1.15)
  is a body; a unit sphere is a placeholder. Every primary mass states
  its three axis scales in the recipe.
- **Intersect, do not butt-joint.** Secondary forms sink 10-30% into
  the primary. Tangent contact lines read as glued-on parts; buried
  intersections read as one cast object.
- **Vary the rhythm.** Repeated detail (spikes, teeth, planks) varies
  in size or spacing by a seeded 10-25%. Perfect repetition is the
  loudest procedural tell.
- **One bevel fake per hero.** Sharp CG edges catch no light. Fake the
  bevel: a slightly larger, darker under-shape, a torus/cylinder trim (flat ground rings: a torus laid flat half-buries in its disc and reads as a banana crescent — use stacked flat annulus discs instead, coastal-TD pads)
  ring at the rim, or a lighter edge stripe in the texture. Pick one
  mechanism per material class and reuse it.
- **Ground the form.** A base, skirt, contact disc or real shadow
  (below) — something must explain where the object meets the world.
  Floating is a modelling defect before it is a lighting defect.

## Generator inventory and contract traps

`primitives` exposes nine generators returning `IGeometry` (not `Mesh`):
`box(options?)`, `sphere(radius?, opts?)`,
`cylinder(radiusTop?, radiusBottom?, height?, opts?)`,
`cone(radius?, height?, opts?)`, `plane(options?)`, `quad(options?)`,
`torus(radius?, tube?, opts?)`,
`capsule(radiusTop?, radiusBottom?, height?, opts?)`,
`circle(options?)`. Convert with `utils.createMesh(geometry)` before
assigning `renderer.mesh`. Mechanics: `cocosair-primitives-mesh`.

Traps that have cost eval rounds — write them into the project record
instead of rediscovering them:

- **Positional signatures.** Only `box`/`plane` take an options object.
  `primitives.cone({ radius: 0.5 })` compiles the object into NaN
  positions and renders nothing, silently.
- **`capsule` option names are `sides` / `heightSegments` / `arc`**
  (not `radialSegments` — that is cylinder/cone). Two eval runs hit
  this: first a type error, then a runtime throw despite the `.d.ts`.
  Keep `height > radiusTop + radiusBottom` with margin, and
  `heightSegments` large enough that top/torso/bottom each get at
  least one segment; near-degenerate parameters are where it breaks.
  When in doubt, fake the capsule: cylinder torso + two sphere caps,
  merged or parented — same silhouette, no contract risk.
- **`createPrimitiveGeometry` descriptor accepts only
  box/sphere/cylinder/cone.** Capsule/torus/plane/quad/circle exist
  only on `primitives.*`; the descriptor throws
  `AIR_E_PRIMITIVE_DESCRIPTOR` for the rest.
- **`circle` has no normals and always 64 segments**; a lit circle
  renders black until normals are supplied. Use `quad`/`plane` or a
  flattened cylinder for discs that must take light.
- **`includeNormal`/`includeUV` are ignored** by most generators;
  delete the channel from the `IGeometry` if it must go.

## Custom geometry: lathe and profile forms

When no generator holds the silhouette (vases, crystals with a waist,
trees, lamps, characters with a belly), build a lathe: rotate a 2D
profile `(radius, y)` around Y and emit positions/normals/uvs/indices
as one `IGeometry`. Verified against the engine `.d.ts` (compiles in
the scaffold typecheck):

```ts
export function latheMesh(profile: Array<[number, number]>, segments = 24) {
    const positions: number[] = [];
    const normals: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    for (let i = 0; i < profile.length; i++) {
        const [r, y] = profile[i];
        const [rPrev, yPrev] = profile[Math.max(0, i - 1)];
        const [rNext, yNext] = profile[Math.min(profile.length - 1, i + 1)];
        const dr = rNext - rPrev;
        const dy = yNext - yPrev;
        const len = Math.hypot(dr, dy) || 1;
        for (let s = 0; s <= segments; s++) {
            const a = (s / segments) * Math.PI * 2;
            const sin = Math.sin(a);
            const cos = Math.cos(a);
            positions.push(r * sin, y, r * cos);
            normals.push((dy / len) * sin, -dr / len, (dy / len) * cos);
            uvs.push(s / segments, i / (profile.length - 1));
        }
    }
    const ring = segments + 1;
    for (let i = 0; i < profile.length - 1; i++) {
        for (let s = 0; s < segments; s++) {
            const a = i * ring + s;
            const b = a + ring;
            indices.push(a, b, a + 1, b, b + 1, a + 1);
        }
    }
    return utils.createMesh({ positions, normals, uvs, indices });
}
```

Profile discipline: 5-9 points per hero form, radius changes carry the
design (waist, shoulder, flare), `segments` 16-32 by screen size —
silhouette smoothness is bought with segments, surface detail is not.
Extrusion (a 2D outline swept along a path) follows the same
`IGeometry` contract; write it the same way, with caps when the ends
are visible. Winding order decides facing: if the form renders
inside-out, flip index order before touching materials.

## Density budget

Form detail is spent where the camera looks. Starting allocations,
negotiated against [art-budget](art-budget.md) totals:

| Class | Triangles | Nodes | Notes |
|---|---|---|---|
| Hero actor | 2k-8k | <= 12 | Three layers, detail pieces included |
| Collectible / hazard | 500-3k | <= 8 | Silhouette over surface |
| Scenery prop | 200-2k | <= 6 | Texture carries the detail |
| Repeated filler | <= 500 | 1-2 | Instance or merge (below) |

Segment counts are the usual leak: a default sphere is 32 segments
(~2k triangles) whether it fills the screen or 20 pixels. Set segments
from screen share: under 5% of frame width, 12-16 segments is plenty.

## Merge, instance, or keep nodes

- **Keep nodes** when parts move independently or need per-part
  material/visibility. Draws equal visible renderers; count them.
- **Merge static** (`BatchingUtility.batchStaticModel`, or
  `Mesh.merge`) when a prop's parts never move relative to each other:
  one draw for the whole prop. Merging refuses incompatible
  meshes/materials — same material class per prop is a modelling
  decision, made early.
- **Instance** repeated identical forms via a shared material with
  `defines: { USE_INSTANCING: true }` (standard and unlit both declare
  it). Per-node material instances disable it; verify with draw calls,
  not hope. Mechanics and caps: `cocosair-performance`.
- Shared mesh + shared material on N nodes is **not** batching; it is
  N draws with good cache behaviour. Say which route each repeated
  form uses in the recipe Performance slot.

## Shadows: the Light slot made real

Contact grounding is half the Light score. The engine has a real
shadow-map path; "no shadow map" must be a budgeted decision, not a
default. All switches are required and every missing one is silent:

```ts
scene.globals.shadows.enabled = true;
scene.globals.shadows.type = 1; // ShadowMap; 0 = Planar. Enum is not a top-level export.
sun.shadowEnabled = true;       // main DirectionalLight only
caster.shadowCastingMode = MeshRenderer.ShadowCastingMode.ON;
ground.receiveShadow = MeshRenderer.ShadowReceivingMode.ON;
```

- Support matrix: main directional ShadowMap is the evidenced path;
  spot shadow is collected but not separately evidenced; point/sphere
  lights cast nothing. A second directional is not a fill and casts
  nothing. Mechanics: `cocosair-rendering` shadow-matrix.
- Budget rows for the recipe: shadow map size (512 mobile / 1024
  desktop starting points), caster count, PCF softness. Shadow cost is
  casters x their triangles, paid every frame the light or casters
  move.
- Degradation ladder: shrink map -> fewer casters (hero + hazards
  only) -> planar/contact-disc fake -> off. Each step keeps grounding
  readable; jumping straight to off is how actors start floating.
- Contact-disc fake (when the map is off): a radial-gradient dark disc
  under each actor, scaled by height. It is a fake — label it in the
  recipe, and bypass-check it (discs off = actors float?).
- Headless frames prove shadows render; they do not prove shadow cost
  on a real GPU. Frame-time claims stay UNVERIFIED without hardware.

## Toy-look diagnosis

| Symptom | Cause | Fix |
|---|---|---|
| Plastic toy | Single generator, uniform scale, flat colour | Three layers + non-uniform scale + texture |
| Glued-on parts | Tangent joints, no intersection | Sink secondary forms 10-30% |
| Floating actors | No shadow, no contact disc, no base | Shadow switches or contact fake |
| CG sharpness | Zero bevel language | Trim ring / under-shape / edge stripe |
| Procedural tell | Perfect repetition, identical sizes | Seeded 10-25% variation |
| Mush at distance | Detail spent below screen resolution | Silhouette + value contrast first |
| Black form | Missing normals (`circle`), wrong macro | Supply normals; check `USE_ALBEDO_MAP` |

## Check / bypass for modelling mechanisms

- Check: greyscale crop role-naming (silhouette), caster count and
  shadow presence in the preview frame, triangle/node counts against
  the density table.
- Bypass: shadows off (grounding collapses?), detail layer hidden
  (read survives?), texture off (form still names its role?). A layer
  whose bypass changes nothing is cut and its budget reclaimed.

## Island / board silhouette (measured 2026-12-20, coastal TD)

A rectangular board reads as a cake tray no matter how good the top
texture is. Measured fix: superellipse outline + seeded coast noise
(headland, point, two bays) extruded as three meshes — grass top,
beach ring, cliff skirt — with the foam line on the OUTER edge of the
beach ring (v-flip puts it inland on first try; check the frame, not
the UV math). Far islets: seeded multi-peak ridge mesh with ridge-line
wander and flat shading replaces cones/pyramids; two value tones plus
a gradient-alpha fog band give depth (a hard-edged fog plane reads as
a rectangle artifact). Actor scale is part of form: towers x1.3 and
enemies +30% moved readability more than any texture round; check
plinth-vs-pad footprint after scaling.
