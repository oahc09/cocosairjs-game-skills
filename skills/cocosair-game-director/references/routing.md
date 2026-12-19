# Routing: game skills and engine skills

## The ten game-production skills

| Skill | Owns | Hand off when |
|---|---|---|
| `cocosair-game-director` | Scope tier, phase order, routing, evidence contract, continuity note, visual score loop | The question is "how much / in what order / is it done" |
| `cocosair-gameplay` | Core-loop contract, logic/node layering, fixed step, seeded RNG, state machine, game feel, physics selection, test hooks | The question is "what are the rules and how do they run" |
| `cocosair-game-graphics` | StyleRecipe visual spec, modeling, surface textures, shadows, scorecard, self-review loop, art budget, procedural art | The question is "does the frame look right, and what is the biggest gap" |
| `cocosair-game-vfx` | Effect choreography, particle/trail selection, shader VFX, degradation ladder | The question is "how does this effect play over time" |
| `cocosair-game-ui` | HUD, menus, panels, layout on target viewport, button feedback, text readability | The question is "what does the player see and tap" |
| `cocosair-game-debug` | Symptom routing, profiling order, headless evidence boundaries, repro and regression | The question is "it is broken or slow — where do I look first" |
| `cocosair-game-qa` | Deterministic tests via hooks, headless launch checks, screenshots, release evidence | The question is "prove it works" |
| `cocosair-game-gen-3d` | AI-generated models: brief, checks, GLB integration, primitive fallback | A hero model is worth generating and credentials may exist |
| `cocosair-game-gen-image` | AI-generated concepts/textures/icons/UI art, atlas integration, procedural fallback | Flat art is worth generating and credentials may exist |
| `cocosair-game-gen-audio` | AI-generated SFX/music/ambience, mixing baseline, synthesized fallback | Audio is worth generating and credentials may exist |

The three generator skills are an optional branch, not a phase: probe
credentials with `scripts/probe-asset-credentials.mjs` first, and treat
MISSING as "use the procedural fallback", never as a blocker. Debug is
cross-cutting: enter it from any phase on a symptom, exit back to that
phase with a named root cause.

One owner per step. A step that spans two skills (e.g. a new mechanic with
a new HUD element) is two steps: gameplay first, UI second, QA last.

## Engine subsystem skills

Engine APIs belong to the 22 subsystem skills shipped with cocosairjs,
routed by the `cocosair` router skill. Typical hand-offs from game work:

| Game need | Engine skill |
|---|---|
| App startup, canvas admission, scene replacement | `cocosair-application` |
| Node hierarchy, components, lifecycle, events | `cocosair-scene-graph` |
| Tweens, animation clips, step clock | `cocosair-animation-tween` |
| Keyboard / mouse / touch / action mapping | `cocosair-input-action` |
| Physics backends (box2d / cannon style) | `cocosair-physics` |
| Lighting, shadows, render targets, post-processing | `cocosair-rendering` |
| Materials, shader effects, uniforms | `cocosair-materials-effects` |
| Particles, billboards, motion streaks, tiled maps | `cocosair-2d-subsystems` |
| Camera projection, framing, screen/world conversion | `cocosair-camera` |
| Canvas, Widget, Label mechanics | `cocosair-ui-2d` |
| Textures, atlases, asset lifetime | `cocosair-assets` |
| glTF/GLB loading, decoders, model instancing | `cocosair-gltf` |
| Audio service, autoplay unlock, video | `cocosair-audio-video` |
| Draw calls, batching, instancing, pixel ratio | `cocosair-performance` |
| Live scene inspection, frame capture, pixel probes | `cocosair-agent-session` |
| DOM overlay geometry | `cocosair-graphics-and-dom` |

This table is a starting point, not the index. When unsure, load the
`cocosair` router and let it pick the owner and direct dependencies; do
not guess a subsystem skill's contents from its name.

## Locating engine skills

In priority order:

1. **Installed package**: `node_modules/cocosair.js/skills/` — each skill
   is a directory with `SKILL.md` and `references/`.
2. **Engine checkout**: `skills/` at the checkout root, same layout.
3. **Declarations only**: if no skills directory exists, read the
   `cocosair.js` `.d.ts` declarations for exact API shapes.

If none of these are reachable, disclose it in the reply and in
`GAME_NOTES.md`: "engine skills not found at <paths checked>; working from
declarations / unverified memory." Never fabricate a skill's contents, an
API signature, or a file path. A disclosed gap is recoverable; an invented
API costs a debugging cycle.

## Routing discipline

- Load the owning skill before writing code in its area; reuse skills
  already loaded in the session instead of re-reading them.
- Read a skill's `SKILL.md` first, then only the reference file the task
  needs. Reference maps exist so you do not read everything.
- Game skills never override engine contracts. If a gameplay pattern
  conflicts with an engine skill's stated contract, the engine contract
  wins and the pattern adapts.
- Creator knowledge does not route anywhere: there is no Creator API, no
  `.scene` / `.prefab`, no `cc` namespace in this engine. Translate the
  intent into code-first `Scene` / `Node` / `Camera` construction.

## Worked examples

- "做个小游戏，点屏幕收集星星" → director sets `prototype`, gameplay
  writes the loop, UI stays minimal, QA is launch + screenshot.
- "把水族游戏的界面做到发布级" → director sets `polished`, look phase
  with score loop, UI owns layout, QA owns the evidence package.
- "鱼游动时抖动" → gameplay owns the movement rule; if the cause is tween
  or clock misuse, hand the API question to `cocosair-animation-tween`.
- "按钮点了没反应" → check UI feedback first, then input wiring via
  `cocosair-input-action`; remember CSS-compressed canvases offset clicks.
- "画面太素，不像发布级" → `polished` tier, look phase: graphics writes the nine-slot StyleRecipe first, then scorecard
  names the largest gap; vfx only after the static frame reads well.
- "技能特效没有打击感" → vfx choreography first (beats and timing), then
  gameplay hitstop/shake; shader work routes to `cocosair-materials-effects`.
- "真机黑屏，headless 正常" → debug symptom routing; headless evidence does
  not cover real-GPU pass failures, preflight and degrade instead.
- "给主角生成一个模型" → gen-3d branch: probe credentials, brief and checks
  before integration via `cocosair-gltf`; no key means primitive fallback.
