# Gameplay architecture

## Two layers, one direction of truth

```text
input devices ──> commands ──> logic layer ──> snapshot ──> node sync ──> Nodes
                                  ^                                        |
                                  └──────────── events (score, hit) ───────┘
```

- **Logic layer** owns entities, rules, RNG, timers, and scoring. It
  imports nothing from the engine and runs in plain Node. If a rule cannot
  be tested without a canvas, it is in the wrong layer.
- **Node sync layer** reads logic state each frame and mirrors it onto
  `Node`s: position, rotation, scale, visibility, sprite/material swaps,
  label text. It may add presentation-only motion (bobbing, squash) but
  must never feed values back into rules.
- **Events** flow logic → presentation ("collected", "damaged", "won") so
  effects, sound, and floating text react without polling rule internals.

## Fixed-step simulation

```ts
const STEP = 1 / 60;
let accumulator = 0;
function frame(dt: number) {
    accumulator += Math.min(dt, 0.25); // clamp tab-switch spikes
    while (accumulator >= STEP) {
        logic.step(STEP);
        accumulator -= STEP;
    }
    syncNodes(logic.snapshot());
}
```

- Rules use `STEP`, never raw frame `dt`. A 120 Hz display and a 30 Hz
  phone must produce the same game.
- Clamp accumulated time so returning to a backgrounded tab does not
  fast-forward the world or spiral.
- Deterministic tests call `logic.step(STEP)` directly `n` times — no
  renderer, no real clock. One clock only: never run a real pacer and a
  step clock against the same state.

## Seeded RNG

One generator, seeded at `reset(seed)`, owned by the logic layer:

```ts
function mulberry32(seed: number) {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
```

- Every random decision (spawn position, loot, AI jitter) draws from it.
  `Math.random()` anywhere in logic breaks reproducibility.
- Presentation randomness (particle spread) may use its own generator so
  visual noise never perturbs the logic stream.
- Same seed + same commands = same snapshot. That equality is the test.

## Object pools

Pool anything spawned repeatedly: projectiles, pickups, particles,
floating text, enemies.

- Pool entries carry both the logic entity and its node; acquire resets
  state fully (position, velocity, timers, material, opacity).
- A reset that forgets a field produces ghosts: invisible colliders,
  leftover tint, stale timers. Write reset next to acquire, test reuse.
- Cap pool growth; when exhausted, recycle the oldest or drop the spawn —
  decide per game, never allocate unboundedly per frame.

## Explicit state machine

```text
menu ──start──> playing ──pause──> paused ──resume──> playing
                  │  ▲
            win   │  │ restart
                  ▼  │
                 won ─┘        playing ──fail──> over ──restart──> playing
```

- States: `menu / playing / paused / won / over` (extend only when the
  design truly adds one). Transitions are named functions with guards;
  illegal transitions are ignored or throw in dev, never half-apply.
- Input commands check state first: gameplay commands in `menu` do
  nothing, pause freezes logic stepping but not UI feedback.
- The current state name is part of `snapshot()` and the test hooks, so QA
  asserts state, not pixels.

## Commands as the only input

Keyboard, touch, mouse, gamepad, AI, and test scripts all produce the
same command objects. Logic exposes `applyCommand(cmd)` and nothing
device-shaped. This gives replays, scripted QA, and accessibility remaps
for free, and makes "works with keyboard, broken with touch" a wiring bug
in one place instead of a rules bug in two.

## Save data

- Serialize logic state (seed, score, entities, progression), never node
  transforms or engine objects.
- Version the save shape; loading an older version migrates or resets
  cleanly — never crashes startup.
- A failed load degrades to a fresh game with a notice, not a white
  screen.
