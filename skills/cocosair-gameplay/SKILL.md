---
name: cocosair-gameplay
description: "Design the core loop and deterministic logic layer for cocosairjs games. Use for gameplay rules, state machines, game feel, and test hooks."
license: MIT
compatibility: "Installed cocosair.js package or cocosairjs source checkout. Browser rendering requires WebGL 2; tooling requires Node.js >=18. Use host-provided tools and the user-authorized workspace."
allowed-tools: Read Edit Write Bash
when_to_use:
  - design or implement a core loop, win/lose rules, or scoring
  - structure game logic so it is deterministic and testable
  - add game feel: hitstop, screen shake, easing, feedback timing
  - choose between hand-written collision and a physics backend
  - expose deterministic test hooks for QA
owns: [core-loop, logic-layer, fixed-step, seeded-rng, state-machine, game-feel, test-hooks]
not_for:
  - scope tiers, phase order, done judgement -> cocosair-game-director
  - HUD, menus and panel layout -> cocosair-game-ui
  - test execution and release evidence -> cocosair-game-qa
  - tween and clip API details -> cocosair-animation-tween
  - physics backend setup -> cocosair-physics
layer: game-production
metadata:
  author: "oahc09@gmail.com"
  version: "0.3.10"
  last-updated: "2026-12-20"
  description_zh: "cocosairjs 玩法层：核心循环契约、纯逻辑与节点同步分层、固定步长与种子 RNG、状态机、game feel、物理选型与确定性测试钩子。"
---

# Cocosair gameplay

Owns what the game *is*: rules, entities, timing, and feel. The director skill decides scope and phase order; this skill builds the loop inside it. Scenes are code (`createAirApp`, `Scene` / `Node` / `Camera`), WebGL2 by default, no Creator/Editor assets.

## Core-loop contract — write it before code

One page, before any implementation:

- **Goal**: what the player is trying to do, in one sentence.
- **Fail condition**: what ends a run badly, or "none" if it cannot fail.
- **Restart path**: how a run resets, and what survives the reset.
- **Scoring and win/lose**: numbers, thresholds, and when they are judged.
- **Session shape**: expected run length and the first 30 seconds.

If any line is blank, the loop is not designed yet. Placeholder art is fine; placeholder rules are not.

## Architecture pattern

- **Pure logic layer**: entities, rules, RNG, and scoring with zero engine imports. It must run headless in Node for tests.
- **Node sync layer**: mirrors logic state onto `Node`s — position, rotation, scale, visibility, material swaps. Presentation only; it never decides rules.
- **Fixed-step logic**: advance simulation in fixed increments (e.g. 1/60 s) with an accumulator; rendering interpolates or just displays the latest state. Frame-rate-dependent rules are bugs.
- **Seeded RNG**: all randomness flows from one seeded generator so a run is reproducible from its seed.
- **Object pools**: reuse nodes/entities for bullets, particles, pickups, and floating text; spawning per frame causes GC hitches.
- **Explicit state machine**: `menu / playing / paused / won / over` as named states with guarded transitions, not scattered booleans.

Details: [architecture](references/architecture.md). Genre starting points: [genre-recipes](references/genre-recipes.md).

## Input and camera

- Keyboard, mouse, and touch feed **one command entry point** (e.g. `applyCommand({type:'move', dx, dy})`). Logic never reads devices directly, which keeps tests and replays honest. Device wiring details belong to `cocosair-input-action`.
- Camera follow with a dead zone and lookahead beats rigid locking; clamp the camera to world bounds so edges never show void unless intended.
- On a map larger than the screen, show edge indicators for what lies in each direction, and keep individual positions clickable (plant this plot, collect this egg) instead of bulk-only actions.
- Tiny viewports (e.g. 364×384 back screens) have a hard element budget: few, large, well-separated targets; no overlapping UI.

## Game feel

Feel is timing, not decoration: hitstop on impact, short screen shake scaled to event weight, eased motion instead of linear slides, and feedback that starts the same frame as the input. Buttons squash, ripple, or flash on press and bounce on release, with floating reward text where value changes — an action must never look unresponsive. Implement motion with the engine tween system; API details route to `cocosair-animation-tween`. Budgets: [game-feel](references/game-feel.md).

## Physics selection

Default to hand-written distance/shape tests (circle, AABB, grid) in the logic layer: deterministic, testable, and enough for most 2D and light 3D games. Reach for a box2d/cannon-style backend only when stacking, joints, or realistic rigid-body response *is* the gameplay — then follow `cocosair-physics` for backend setup, and keep the backend behind the same command/snapshot boundary so tests still work.

## Deterministic test hooks

Every playable-tier-or-above game exposes, on the page global:

```ts
window.__COCOSAIR_GAME_TEST_HOOKS__ = {
    ready,          // boolean: first frame rendered, input accepted
    reset(seed),    // restart logic from a seed, synchronously
    step(n),        // advance n fixed logic steps without real time
    snapshot(),     // plain-object copy of logic state for assertions
    state,          // current state-machine state name
};
```

Hooks drive the logic layer, not the renderer, so `reset(seed)` + `step(n)` + `snapshot()` is reproducible anywhere. The Vite scaffold that wires this up lives in `assets/cocosair-vite-game/` in this skill package; start from it instead of hand-rolling page setup. QA consumes the hooks — see `cocosair-game-qa`.

## Known traps

- `MeshRenderer` under a Canvas UI layer does not render.
- A shared `SpriteFrame` stretched to different sizes distorts; clone it.
- CSS-compressed canvases offset clicks; map pointers via the bounding rect before hit-testing.
- A failing post-process pass must degrade to plain rendering, not a white screen.
- Headless software-rendering frame times say nothing about real-GPU performance; never quote them as such.

## Reference map

- [Layering, fixed step, seeded RNG, pools, state machine](references/architecture.md)
- [Genre recipes: arcade collector, management sim, tower defence](references/genre-recipes.md)
- [Feedback timing, hitstop, shake, button response budgets](references/game-feel.md)
