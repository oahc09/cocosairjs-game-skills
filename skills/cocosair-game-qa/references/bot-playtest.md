# Deterministic bot playtest through the test hooks

The bot plays through `window.__COCOSAIR_GAME_TEST_HOOKS__` (contract in SKILL.md): `reset(seed)` for a reproducible start, `step(n)` for fixed-timestep advancement, `snapshot()` for assertions, `state` for screen flow. No pixel reading, no wall-clock dependence, no flaky sleeps.

## Basic run shape

```js
const hooks = window.__COCOSAIR_GAME_TEST_HOOKS__;
await waitFor(() => hooks.ready);

hooks.reset(42);
assert(hooks.state === 'menu');

startGame();                 // real input or the game's own action API
hooks.step(600);             // 10 seconds at a 60 Hz fixed step
const snap = hooks.snapshot();
assert(snap.resources.coins >= 0);
assert(snap.entities.length > 0);
```

Rules:

- One seed, one run, one verdict. A failing seed is reproduced by rerunning that seed alone, never by rerunning the suite and hoping.
- `step` advances simulation only; rendering may be skipped or throttled in bot runs, but state transitions and timers must behave exactly as in real play.
- Assert on `snapshot()` data (resources, entity counts, outcome flags), not on internal node trees. If a rule cannot be asserted from the snapshot, extend the snapshot — that is what it is for.

## Real keyboard input needs canvas focus first

Hook-driven bots bypass the browser input path, so at least one check must
prove real keys reach the game. The common failure is focus: key events go
to the focused element, and a freshly loaded page may focus `body` while
the game listens on the canvas (or vice versa). Symptoms: the game boots,
hooks work, but `page.keyboard.press('ArrowRight')` changes nothing.

- Click the canvas (or the game's start button) before sending keys; if the
  game listens on the canvas element, give it `tabindex="0"` and call
  `canvas.focus()` on pointer down / game start.
- Prefer `keyboard.down()` + `step(n)` + `keyboard.up()` over `press()` for
  held movement: `press` is a near-instant tap that a fixed-step loop may
  legitimately sample as zero movement.
- Assert on state change (player position, score, state), never on "the key
  event was dispatched". A dispatched event that changed nothing is a
  failed input check, not a pass.
- Do not send opposing keys in one sequence and assert net movement
  (left then right cancels — the check proves nothing and reads as
  PARTIAL at best). Test one direction per assertion, resetting between.
- If keys still do nothing after focus, check in order: listener target
  (window vs canvas), `preventDefault` swallowing, game state gate
  (keys ignored in menu/pause by design), then engine input routing
  (cocosair-input-action).

## Determinism check

Before trusting any bot result, prove reproducibility:

1. `reset(42)`, apply a fixed input script, `step(1800)`, take `snapshot()` A.
2. `reset(42)` again, same script, same steps, take `snapshot()` B.
3. A and B must be deep-equal (excluding explicitly volatile fields such as wall-clock timestamps, which should not be in the snapshot at all).

If they differ, some random source or time source escaped the seed (an unseeded `Math.random`, a `Date.now` in game logic, iteration order over a hash map). Fix that first; a non-deterministic bot produces noise, not evidence.

## Path coverage

Cover outcomes, not just activity:

- Win path: a scripted or greedy-policy bot reaches the win/result state from at least one seed; assert the reward was applied exactly once.
- Lose path: a passive or deliberately bad bot reaches the lose state; assert no soft-lock (the game always terminates or offers retry).
- Invalid actions: attempt purchases without funds, actions in the wrong state, double-taps on one-shot buttons; assert state is unchanged and nothing was consumed.
- Pause/resume: `step` while paused must not advance timers or entities; resume continues from the same snapshot.
- Long-run stability: one seed stepped far beyond a normal session (e.g. 10x session length) with no NaN, no negative resources, no unbounded entity growth.

A simple policy bot (always take the cheapest affordable action, always harvest when ripe) usually reaches further than a random bot and fails more reproducibly. Random bots are for fuzzing invariants across many seeds; policy bots are for proving paths.

## Invariants to assert every run

- Resources never negative, never NaN; currency changes match the sum of transactions.
- Entity counts within design caps; timers within their ranges.
- `state` is always one of the declared states; transitions follow the declared graph.
- Save/load round-trip: snapshot, save, `reset(otherSeed)`, load, snapshot again — equal where the design says it must be.

## Object-pool reconciliation

Games that pool entities (fish, crops, particles, projectiles) leak silently: an entity returned twice, or never returned, shows up hours later as a missing spawn or a ghost. Reconcile in bot runs:

- Snapshot exposes pool counters per type: `active`, `pooled`, `created`.
- Invariant at any quiescent point: `active + pooled === created`, and `created` never exceeds the pool cap.
- After `reset(seed)`, pools return to their initial counters; a reset that leaks pooled entities makes the next run non-deterministic.
- Long-run bot: churn spawn/despawn heavily and assert `created` plateaus instead of growing without bound.

## Reporting

```text
bot: seeds 1..20, policy=greedy, steps/run=3600
win 14, lose 6, soft-lock 0, invariant violations 0
determinism: seed 42 A/B snapshots deep-equal
pool: fish active+pooled=created (cap 120, peak created 96)
BLOCKED: none
```

A bot pass proves rules and reachability. It does not prove the game is readable, fun, or fast on hardware — those need screenshots, human play, and a real GPU respectively, and stay labeled as such until done.
