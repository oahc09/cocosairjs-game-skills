---
name: cocosair-game-director
description: "Route cocosairjs game work by scope and phase; enforce evidence before claiming done. Use to start, scope, or resume a code-first Web game."
license: MIT
compatibility: "Installed cocosair.js package or cocosairjs source checkout. Browser rendering requires WebGL 2; tooling requires Node.js >=18. Use host-provided tools and the user-authorized workspace."
allowed-tools: Read Edit Write Bash
when_to_use:
  - start a new cocosairjs game or pick up an existing one
  - decide how much process a game request deserves
  - choose which game or engine skill owns the next step
  - judge whether a game is actually done
owns: [scope-tier, phase-gates, skill-routing, evidence-contract, continuity-note, visual-score-loop]
not_for:
  - core loop, rules and game feel -> cocosair-gameplay
  - visual scorecard, lighting and material polish -> cocosair-game-graphics
  - effect choreography, particles and shader VFX -> cocosair-game-vfx
  - HUD, menus and touch UI layout -> cocosair-game-ui
  - symptom diagnosis and performance profiling -> cocosair-game-debug
  - deterministic tests and release checks -> cocosair-game-qa
  - AI-generated 3D / image / audio assets -> cocosair-game-gen-3d / cocosair-game-gen-image / cocosair-game-gen-audio
  - engine subsystem APIs -> cocosair
layer: game-production
metadata:
  author: "oahc09@gmail.com"
  version: "0.3.11"
  last-updated: "2026-12-20"
  description_zh: "cocosairjs 游戏生产入口：按 scope 分档、阶段门推进、路由到 game 与引擎 skill，并以证据契约判定完成。用于开局、定档、续作与验收。"
---

# Cocosair game director

Entry point for building a game on cocosairjs: a code-first, agent-first TypeScript Web engine. Scenes are built in code with `createAirApp` plus `Scene` / `Node` / `Camera`. There is no Cocos Creator, no Editor, and no `.scene` / `.prefab` files. Default renderer is WebGL2.

Read this first, pick a scope tier, then hand the work to the owning skill. Do not run the full pipeline on a small ask.

## Scope tiers — the user's words set the tier

| Tier | Signals in the request | Process |
|---|---|---|
| `prototype` | "小游戏", "试一下", "demo", throwaway, one mechanic | Loop only. One page, no save system, no polish pass. |
| `playable` | A named game, levels, win/lose, someone will play it | Loop + interface + basic QA. Save only if asked. |
| `polished` | "精致", "发布级", release, portfolio, paying users | All phases, visual score loop, full evidence. |

When the tier is ambiguous, state the tier you chose and why in one line, then proceed. Never silently upgrade a small game into the full pipeline, and never ship `polished` claims on `prototype` evidence. Details: [scope-and-phases](references/scope-and-phases.md).

## Phase gates

Work moves `loop -> look -> interface -> qa`. Do not polish pixels before the loop is playable, and do not call QA done on an unplayed build.

- **loop** exit: goal, fail condition, restart path, and scoring are playable end to end, even with placeholder shapes. Owner: `cocosair-gameplay`.
- **look** entry (polished): reference extraction exists (≤3 mechanism references, pixel-sampled — graphics `reference-driven`), then the nine-slot StyleRecipe derived from it. When budget allows, look runs multi-candidate: 2-3 complete builds in pre-assigned divergent directions, independently screened (graphics `multi-candidate`), only the winner polished; candidate ceiling and single-draw baseline are reported as different statistics. **look** exit: screenshot checked for reference-mechanism fulfilment and scored on the `cocosair-game-graphics` scorecard; the largest gap dimension has been addressed at least once (see score loop below). Signature effects are choreographed by `cocosair-game-vfx` inside this phase, after the static frame reads well.
- **interface** exit: every action reachable by keyboard and touch where relevant; no overlapping UI; every button gives immediate feedback. Owner: `cocosair-game-ui`.
- **qa** exit: evidence contract below is satisfied or gaps are labelled. Owner: `cocosair-game-qa`.

Two lanes sit outside the phase order. **Asset generation** (`cocosair-game-gen-3d` / `-gen-image` / `-gen-audio`) is an optional branch: enter it only when procedural or primitive assets cannot carry the tier, probe credentials first, and never let a missing key block the main line — fall back and mark the asset for replacement. **Debug** (`cocosair-game-debug`) is cross-cutting: any phase that hits a symptom (black screen, dead clicks, frame drops) routes there first, then returns to its phase.

## Routing

| Need | Owner |
|---|---|
| Scope, phase order, done-or-not judgement | this skill |
| Core loop, rules, entities, game feel, test hooks | `cocosair-gameplay` |
| Visual scorecard, lighting/material polish, art budget | `cocosair-game-graphics` |
| Effect choreography, particles, shader VFX, degradation | `cocosair-game-vfx` |
| HUD, menus, panels, layout, button feedback | `cocosair-game-ui` |
| Symptom diagnosis, profiling, evidence boundaries | `cocosair-game-debug` |
| Deterministic tests, screenshots, release checks | `cocosair-game-qa` |
| AI-generated models / images / audio (optional branch) | `cocosair-game-gen-3d` / `cocosair-game-gen-image` / `cocosair-game-gen-audio` |
| Engine APIs (scene graph, tween, input, physics, materials…) | engine subsystem skills via the `cocosair` router |

Locate engine skills in `node_modules/cocosair.js/skills/` for an installed package, or `skills/` in an engine checkout. If neither exists, say so plainly and work from the package `.d.ts` declarations — disclose the missing skills, never invent their contents. Full table: [routing](references/routing.md).

## Selective loading by stage (absorbed 2026-12-20)

Load only the skills the current stage needs; full-pack loading costs
tokens and cross-talk. Composition round: graphics scorecard +
scale-and-depth + evidence pack. Lighting round: graphics lighting +
reference extraction. UI round: game-ui + crop review set. QA round:
game-qa gates + evidence contract. VFX is its own lane after the static
frame reads well, not folded into material/motion rounds.

## Evidence contract

Before claiming anything is done, produce: typecheck pass, build pass, headless launch with zero `pageerror`, a screenshot of the actual build, evidence of the main interaction path (deterministic hooks or a scripted playthrough), and a quality-gates pass on the evidence screenshots (`cocosair-game-qa` scripts/quality-gates.mjs: overexposure, edge/safe-area, draw budget — FAIL fixed or explicitly waived with reason). Missing an item means labelling it `BLOCKED` or `UNVERIFIED` with the reason — not omitting it. Headless software-rendering frame times never stand in for real-GPU performance; say so when reporting timings. Checklist: [evidence-contract](references/evidence-contract.md).

## Continuity note

Keep `GAME_NOTES.md` at the project root: scope tier, decisions already made, open TODOs, and paths to evidence. On resume, read it before touching code. When the user corrects course, update the note and continue — a correction is not a restart.

## Anti-hallucination discipline

- Never use Creator APIs, `.scene` / `.prefab` assets, or a `cc` namespace. None of them exist here.
- Before writing engine code, check the `cocosair.js` `.d.ts` declarations and the matching engine skill. Memory of Cocos Creator is not evidence.
- Code that does not compile is not done, however plausible it reads.
- An exported API existing is not proof it renders or responds in a browser. Only browser evidence proves that.

## Visual self-score loop

For `look` work, `cocosair-game-graphics` owns the rubric and the loop. Polished tier starts from measured
references (mechanism extraction before the recipe, never composition or assets copied); then screenshot the
real build at a fixed camera/viewport/seed, check reference-mechanism fulfilment, score each dimension, fix
only the single largest-gap dimension, re-shoot from the same setup, re-score. Repeat until every dimension clears the bar or two rounds bring no gain. If it stalls below the bar, report the bottleneck honestly instead of claiming the standard is met. This loop, run on real screenshots, is what separates "looks fine in code" from "looks right on screen".

## Known traps worth checking early

- `MeshRenderer` under a Canvas UI layer does not render; 3D content and UI layers need separate homes.
- A shared `SpriteFrame` stretched across differently sized nodes distorts; clone or use nine-slice style sizing where aspect matters.
- CSS-compressed canvases offset click coordinates; convert pointer positions through the canvas bounding rect, not raw offsets.
- A failing post-process pass must degrade to plain rendering, never a white or black screen.
- Tiny viewports (e.g. a 364×384 back screen) have a hard element budget: count on-screen elements before adding more.

## Reference map

- [Scope tiers and phase gates](references/scope-and-phases.md)
- [Full routing table and engine-skill location](references/routing.md)
- [Evidence checklist and labelling discipline](references/evidence-contract.md)
