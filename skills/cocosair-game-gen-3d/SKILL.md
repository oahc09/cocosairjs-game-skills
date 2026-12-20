---
name: cocosair-game-gen-3d
description: "Generate and integrate GLB hero models for cocosairjs games. Use for provider-agnostic 3D briefs, GLB checks, decoder routing, and primitive fallbacks."
license: MIT
compatibility: "Installed cocosair.js package or cocosairjs source checkout. Browser rendering requires WebGL 2; tooling requires Node.js >=18. Use host-provided tools and the user-authorized workspace."
allowed-tools: Read Edit Write Bash
when_to_use:
  - decide whether an object is worth generating as a 3D model
  - write a brief for a generated GLB hero object, character, or prop
  - check a generated GLB before it enters the game
  - calibrate scale, pivot, and facing of an imported model
  - keep building when no 3D provider credential or quota is available
owns: [gen-3d-brief, hero-vs-primitive-call, glb-intake-checks, scale-facing-calibration, gen-3d-manifest, primitive-fallback]
not_for:
  - generated 2D art, textures, icons, sky art -> cocosair-game-gen-image
  - generated SFX, music, ambience, voice -> cocosair-game-gen-audio
  - GLB loading, decoder injection, extension support -> cocosair-gltf
  - primitive geometry and Mesh construction -> cocosair-primitives-mesh
  - skeleton bind poses and morph weights -> cocosair-skinning-morph
  - scope tiers, phase order, done judgement -> cocosair-game-director
layer: game-production
metadata:
  author: "oahc09@gmail.com"
  version: "0.3.13"
  last-updated: "2026-12-20"
  description_zh: "cocosairjs 生成式 3D 资产：判断 hero 物体是否值得生成、写 provider 无关 brief、GLB 入库检查、缩放朝向校准、manifest 与图元降级。"
---

# Cocosair generated 3D assets

Owns getting a generated model from an idea to a checked, calibrated GLB in a cocosairjs game — or to an
honest primitive stand-in when generation is not available or not worth it. Engine loading itself belongs to
`cocosair-gltf`; this skill decides what to generate, verifies what came back, and hands over a file the
loader can actually consume.

## Generate or build? Decide before spending

Generation is for **hero objects**: the player character, a boss, a signature vehicle or prop the camera
lingers on — shapes whose silhouette and surface detail carry the scene and would take hours to sculpt from
primitives.

Do **not** generate background filler: crates, rocks, fences, distant buildings, repeated scatter. Those are
cheaper, lighter, and more consistent as `primitives` assemblies or low-poly placeholders with a good
material. Generating filler burns quota, inflates download size, and imports a foreign art style one prop at a
time. Rule of thumb: if the player cannot describe the object after closing the game, build it; if it is on
the poster, generate it. Budget table: [workflow](references/workflow.md).

## Provider-agnostic workflow

`brief -> generate -> inspect -> convert -> integrate -> verify`, always in that order, whichever provider
sits behind it.

- The provider layer is an **adapter contract**, not an API this skill describes: input is a brief (plus
  optional reference image and parameters), output is files plus metadata. Never invent a provider's endpoint,
  parameter names, or model names. Anything provider-specific follows that provider's official documentation
  and is `UNVERIFIED` until actually run.
- Probe before planning around a provider: `node scripts/probe-asset-credentials.mjs` prints only `SET` /
  `MISSING` per variable. For 3D the credential is the `TRIPO_API_KEY` environment variable. Credentials live
  only in the environment: never committed, never in browser code, never printed in logs — not even a prefix.
- A missing key, exhausted quota, or failed generation is a routing signal, not a blocker: take the fallback
  in [fallback](references/fallback.md), mark the stand-in for replacement, and keep the main line moving.

## Brief essentials

One brief per object, written before generation: subject and silhouette, target triangle budget, texture size
ceiling, whether bones/animation are required, real-world size in game units, facing convention (which way is
"forward"), pivot expectation (feet at origin for characters), style anchors (palette, material finish,
reference image if any), and what must *not* appear. A brief that omits size and facing guarantees a
calibration fight later.

## Intake gate — no unchecked GLB enters the game

Run the full checklist in [integration-checklist](references/integration-checklist.md) before integration:
triangle count against budget, texture dimensions, bone count and clip list when animated, extensions used
versus what `cocosair-gltf` supports, file size, and a rendered screenshot from at least two angles next to a
known reference object. A model that fails the gate is regenerated, converted down, or replaced by the
fallback — never integrated "to see how it looks" in the shipping scene. Screenshot evidence, not the
provider's preview thumbnail, is the verdict. Generated models also pass the
`cocosair-game-graphics` modeling checks before integration: silhouette names its role in a greyscale crop,
form hierarchy survives at gameplay distance, density within budget, shadow casting/receiving set deliberately.

## Integration route

Hand the checked GLB to `cocosair-gltf`: `GLTFLoader.loadAsync(url)` for a URL, `parseAsync(data, baseUrl?)`
for bytes already in memory, then `asset.instantiate()` for a scene instance (`root` node, `animations`,
`setAnimationLoop(loop, clipName?)`, `dispose()`). Compression is opt-in deployment, not magic: Draco,
meshopt, and KTX2/Basis decoders are **not** in the bundle and must be deployed and injected via
`setDRACODecoder` / `setMeshoptDecoder` / `setKTX2Transcoder` before loading; a required compression extension
without its decoder rejects the whole asset (`GLTF_DECODER_MISSING`). Check `getExtensionSupport()` against
the file's extensions first — `decoder-required` and `device-dependent` are not `supported`. Prefer
uncompressed or meshopt output unless the deployment cost is already paid. Details stay with `cocosair-gltf`;
do not re-derive them here.

## Calibration

Generated models arrive at arbitrary scale and facing. Normalize once, at integration: wrap the instance root
in a game-owned node, set that wrapper's scale so the model matches its brief size against a reference
primitive, rotate so forward matches the game's convention, and offset so the pivot sits where gameplay
expects (ground contact, grip point, center of mass). Record the wrapper transform in the manifest so a
regenerated model reuses it. Never bake calibration into scattered per-use-site tweaks.

## Asset manifest

Every generated or fallback asset gets a manifest entry: source provider (or `fallback`), the brief,
seed/parameters when the provider exposes them, generation date, license terms as stated by the provider, file
path, and the intake-check result. An asset without a manifest entry does not ship — its provenance and
license are unknown. Fallback entries carry `replace: true`.

## Reference map

- [Brief template, budgets, adapter contract](references/workflow.md)
- [GLB intake checklist and calibration procedure](references/integration-checklist.md)
- [Primitive stand-ins when generation is unavailable](references/fallback.md)
