# Generated 3D workflow: brief, budgets, adapter contract

## The pipeline

`brief -> generate -> inspect -> convert -> integrate -> verify`

1. **Brief** — one object, written down, with budgets (below). No brief, no
   generation; "make a cool robot" is not a brief.
2. **Generate** — through the provider adapter. Record everything returned:
   files, seed/parameters if exposed, date, license terms.
3. **Inspect** — intake checklist against the brief's budgets, plus rendered
   screenshots. Provider preview thumbnails are marketing, not evidence.
4. **Convert** — downscale textures, decimate or re-export if over budget,
   strip unused clips/materials. Conversion output is what gets integrated;
   keep the raw generation archived with the manifest.
5. **Integrate** — `cocosair-gltf` loading route, calibration wrapper,
   manifest entry.
6. **Verify** — in the real scene, at gameplay camera distance, next to the
   objects it will live beside. Screenshot is the record.

Skipping inspect/convert because the preview "looked fine" is how a 2M-triangle
prop with 4K textures ships in a Web game.

## Adapter contract

The provider layer is deliberately thin and replaceable:

- **Input**: the brief text, an optional reference image, and parameters the
  brief declares (budgets, animation requirement, output format preference).
- **Output**: model files (GLB preferred; convert anything else before
  intake), plus metadata — provider name, generation date, seed/parameters if
  exposed, license terms.
- **Not specified here**: endpoints, parameter names, model names, pricing,
  queue behaviour. Those belong to the provider's official documentation.
  Anything written from memory about a provider's API is `UNVERIFIED` until a
  real run proves it; label it that way in notes and manifests.

Swapping providers must change only the adapter step. Briefs, budgets, intake,
calibration, and manifests stay identical — that is the point of the contract.

## Credentials

- Environment variable: `TRIPO_API_KEY`.
- Probe with `node scripts/probe-asset-credentials.mjs` (repo root); it prints
  `TRIPO_API_KEY=SET` or `=MISSING` and nothing else. Branch on that output.
- The value never enters the repository, browser code, build output, or logs.
  Generation runs offline/tool-side; the game ships only the resulting GLB.
- `MISSING` is a normal state, not an error: take the fallback route and mark
  stand-ins `replace: true` in the manifest.

## Brief template

```text
Object:        <subject, silhouette, distinguishing features>
Role:          hero / signature prop / character (filler does not generate)
Size:          <height/length in game units; what it stands next to>
Facing:        forward = <game convention>; pivot = <feet / center / grip>
Triangle cap:  <budget from table below>
Textures:      max <512/1024/2048> per map; maps needed: <color / normal / …>
Rig/animation: none / bones + clips <idle, walk, …> / static pose only
Style anchors: <palette, material finish, reference image path>
Exclusions:    <text, logos, extra limbs/props, ground plane, backdrop>
```

Exclusions matter: generated models love adding a display stand, a ground
disc, or baked-in text. Say so up front, check at intake.

## Budgets (starting points, tighten per project)

| Role | Triangles | Texture ceiling | Notes |
|---|---|---|---|
| Hero character / boss | 30k–80k | 2048 | bones + clips justify the cost |
| Signature prop / vehicle | 10k–40k | 1024–2048 | camera lingers; silhouette first |
| Interactive object | 3k–15k | 512–1024 | read at gameplay distance |
| Background filler | do not generate | — | primitives / low-poly placeholder |

Total scene budget beats per-object budget: ten "cheap" 15k props are a 150k
scene. Set the scene ceiling in `GAME_NOTES.md` and spend it on heroes first.

## Manifest entry

```json
{
  "id": "boss-golem",
  "kind": "gen-3d",
  "provider": "<provider name or fallback>",
  "brief": "<brief text or path>",
  "seedParams": "<as exposed by provider, or null>",
  "generated": "2026-12-12",
  "license": "<terms as stated by provider>",
  "file": "assets/models/boss-golem.glb",
  "check": "pass: 42k tris, 1024 textures, 3 clips, screenshots <paths>",
  "calibration": { "scale": 1.0, "yawDeg": 0, "pivotOffset": [0, 0, 0] },
  "replace": false
}
```

No entry, no ship. `replace: true` marks fallback stand-ins awaiting a real
generation; review the manifest for those before any release claim.
