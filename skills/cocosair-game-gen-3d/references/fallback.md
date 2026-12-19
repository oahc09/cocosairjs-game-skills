# 3D fallback: primitive stand-ins that keep the game moving

Trigger conditions: `TRIPO_API_KEY` probes `MISSING`, quota exhausted,
provider down, generation failed twice, or the object was never worth
generating. All of these route here without blocking the main line. The game
stays playable and screenshot-able; the stand-in is marked for replacement.

## Build the stand-in from primitives

Use the `primitives` namespace via `cocosair-primitives-mesh`: `box`,
`sphere`, `cylinder`, `cone`, `capsule`, `torus`, `plane`, `quad` generators
return geometry; convert with `utils.createMesh` before assigning to a
`MeshRenderer` with a material. Geometry alone renders nothing.

Compose for silhouette, not detail:

- **Character**: capsule torso, sphere head, capsule limbs; a cone or box
  accessory (hat, pack, weapon) carries identity at gameplay distance.
- **Vehicle / machine**: beveled-feel box body (stacked boxes), cylinder
  wheels/barrels, sphere or capsule canopy.
- **Prop / pickup**: one hero primitive plus one accent primitive, strong
  material colour, slow idle rotation or bob so it reads as interactive.
- **Building / structure**: boxes with a contrasting roof prism (rotated box
  or cylinder segment look via cone with few segments), emissive window quads.

Match the brief's size, pivot, and facing exactly — the stand-in occupies the
same wrapper node and calibration the generated model will later use, so
replacement is a swap inside the wrapper, not a scene edit.

## Make it look intentional

- One flat-shaded palette shared across all stand-ins; a consistent placeholder
  style reads as art direction, a random grey box reads as broken.
- Keep segment counts low (`segments` options on sphere/cylinder/cone);
  stand-ins must never cost more than the real asset would.
- Add the cheap signals: contact shadow blob (dark quad), emissive accent,
  idle motion. Silhouette + colour + motion carries a prototype.

## Marking and replacement

- Manifest entry with `"provider": "fallback"`, `"replace": true`, the
  original brief, and the stand-in's composition notes.
- Name nodes/assets with a `placeholder-` prefix so a scene audit finds them
  without the manifest.
- Before any `polished` or release claim, list remaining `replace: true`
  entries; each is either generated, deliberately kept as primitive art
  (update the manifest to say so), or disclosed as a gap.
- When generation becomes available, run the normal pipeline — brief, intake
  checklist, calibration reuse — and flip `replace` to `false` only after the
  screenshot verification passes.

## What fallback is not

Not a reason to stop designing the object: the brief, budgets, and wrapper
contract are written now, while the design intent is fresh. Not a silent
downgrade: screenshots and reports say "primitive stand-in, generation
pending" wherever the asset appears. Honest placeholder beats blocked project
and beats fake-finished claims.
