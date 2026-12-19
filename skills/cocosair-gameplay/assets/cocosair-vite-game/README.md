# cocosair-vite-game scaffold

A minimal, complete 2D game ("Star Catcher": catch falling stars, dodge
meteors, reach 200 points to win, lose at 0 lives) built the way the
cocosair-gameplay skill prescribes:

- `src/game/logic.ts` — pure rules, zero engine imports, fixed timestep,
  seeded RNG, pooled entities, explicit state machine.
- `src/main.ts` — view layer: generated textures, Canvas HUD, buttons with
  press feedback, keyboard + pointer input, deterministic test hooks.
- `tests/smoke.spec.ts` — Playwright checks: clean boot, non-blank canvas,
  same-seed determinism, keyboard input actually moves the player.

Copy this folder to start a new game, then replace the logic and view.

Dev/preview port defaults to 5188 and is env-configurable for parallel
runs: `PORT=5191 npm run dev`, `PORT=5191 npx playwright test`
(`COCOSAIR_GAME_PORT` also works; vite and Playwright read the same
variables). The port is strict — a collision fails loudly instead of
serving another run's game to your tests.

## Getting the engine: cocosair.js is not on npm yet

There is no published `cocosair.js` package on the npm registry. Pick one of
the two supported paths:

### Path A — local SDK tarball (the distribution path)

In an engine checkout:

```bash
npm run build:all
npm pack            # produces cocosair.js-1.0.0.tgz
```

Copy the `.tgz` into this folder (next to `package.json`), then:

```bash
npm install         # resolves cocosair.js from file:./cocosair.js-1.0.0.tgz
npm run typecheck
npm run dev
```

`package.json` lists the tarball under `optionalDependencies` so that Path B
installs cleanly without the file present; once the tarball is in place it
installs like a normal dependency. Move it to `dependencies` if you want a
missing tarball to be a hard install error.

### Path B — engine checkout alias (engine development)

If you have an engine checkout with `build/cocosair.module.js` already built:

```bash
npm install
COCOSAIR_ENGINE_DIR=/path/to/cocosairjs npm run dev
COCOSAIR_ENGINE_DIR=/path/to/cocosairjs npm run build
```

Vite aliases the `cocosair.js` import to the checkout's bundle. For
typechecking in this mode, edit the `paths` entry in `tsconfig.local.json`
to point at the checkout's `build/cocosair.module.d.ts`, then:

```bash
npm run typecheck:local
```

## Test hooks

The running game exposes:

```ts
window.__COCOSAIR_GAME_TEST_HOOKS__ = {
    ready,          // true once the scene is built and synced
    reset(seed),    // fresh run; same seed => same item sequence
    step(n),        // advance n fixed 1/60 steps synchronously
    snapshot(),     // JSON-serializable logic state
    state,          // 'menu' | 'playing' | 'paused' | 'won' | 'over'
};
```

Keep this contract when you replace the game: it is what the
cocosair-game-qa skill's bot playtests and evidence captures drive.

## Honest limits

- Headless browser checks prove boot, rendering presence and logic
  determinism. They do not prove real-GPU frame time or touch feel on a
  physical device; measure those on hardware before claiming performance.
- The bundle is large because the engine ships as one module; see the
  engine's bundle-size guide before optimizing.
