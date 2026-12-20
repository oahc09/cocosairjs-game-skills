# External idea research — 2026-12-20

Scope: GitHub/X search for agent game-skills packs and visual-polish
methods, per user instruction. Structure/mechanisms only; no text or code
copied. X direct search returned nothing usable and social search does
not cover X, so X items are second-hand reports and labelled as such.

## Landscape

| Source | Signal |
|---|---|
| majidmanzarpour/threejs-game-skills (★3881, MIT) | 2026-11-27 update: 10th skill (AAA VFX builder), Antigravity support, per-stage selective context loading, improved routing |
| gamedev-skills/awesome-gamedev-agent-skills (★16663, Apache-2.0) | Router loads only 2–3 matching skills; Game Loop playtest iteration; router blind-test claim is README self-report, unverified |
| Donchitos/Claude-Code-Game-Studios (★42.5k, MIT) | Player-visible changes do not close until the game is launched, seen, and screenshot evidence is filed |
| MengTo/Skills (MIT) | Video-reference VFX, same-encounter replay frame comparison; no playable link, picture evidence is not game evidence |
| op7418/guizang-game-skill (★611, AGPL-3.0) | Failure is usually "nobody looked at the picture"; deterministic step hooks, numeric conclusions first |
| ersingvn/ludra (★23, MIT) | Machine-readable fix suggestions, asset metadata cards, taste review |

## Absorbed (true gaps)

| Mechanism | Source | Landing |
|---|---|---|
| Fixed shot list + single-axis unlabelled A/B promotion gate + round cap; reviewer sees rubric+screenshots only | Render Critic (brenbuilds1) | multi-candidate.md winner-polish protocol; this round's paired review |
| Standard evidence pack: pedestal gallery / title / busy-play peak frame / filmstrip | Opengames Critic (daphne-capital) | scorecard.md evidence-pack section |
| 2–4× local crops for UI review + confidence + full/crop visibility tag; pixel-diff proves the change exists | screenshot-review skill | game-ui hud-and-menus.md crop set |
| Same-encounter replay + reverse camera + defect-severity order; no hero-screenshot sign-off | MengTo aaa-realism-persistence | multi-candidate.md close-out gate |
| Leverage order value/colour hierarchy → light → form → ground/sky distance → contact → surface → motion → screen FX; squint/greyscale test | game-graphics skill | lighting.md value-hierarchy gate; this round's backdrop + lighting rounds |
| Per-stage selective loading + director routing | threejs-game-skills 2026-11-27, awesome router | director stage-routing table |
| Router blind test + engine-version pinning | awesome-gamedev (self-reported numbers) | Backlog: eval router test; version already pinned per skill |
| Deterministic step hooks + numeric-first conclusions + three-way disclosure | guizang-game-skill | Already largely present (test hooks); disclosure format adopted in reports |
| Gate failures carry a concrete fix path | ludra | Backlog for quality-gates output |

## Not absorbed

| Item | Reason |
|---|---|
| 49-role studio hierarchy / 82-skill multi-engine breadth | Governance/breadth cost vs single-engine production-layer positioning |
| Generated art as default per surface; paid generation pipelines as default | Conflicts with no-key runnable, procedural-asset route; kept as optional |
| Blender/Unreal shipping pipeline | Engine stack mismatch; only the gauntlet review mechanism taken |
| Music generation, Antigravity support itself | Distribution surface, not the visual floor |
| Star counts / "AAA" labels as quality evidence | Self-report and heat are not quality proof |
