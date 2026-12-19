# The verification ladder in detail

Run rungs in order, on the exact artifact that will be delivered. If the deliverable is a single self-contained HTML file, every rung from 3 up runs against that file — including opening it the way the player will (`file://` if double-click is the promise, which also proves zero network dependence).

## Rung 1: typecheck

```bash
npx tsc --noEmit
```

Proves: the code type-checks. Does not prove: anything executes. A green typecheck with a crashing startup is a normal Tuesday; do not report it as "verified".

## Rung 2: build

```bash
npm run build        # or the project's documented build command
ls -la dist/         # record artifact name and size
```

Proves: a bundle exists and its size is known. Record the size in the evidence manifest; a sudden size jump is often the first sign of a duplicated asset or a debug build. Does not prove: the bundle boots.

## Rung 3: headless startup, zero pageerror

Load the artifact in a headless browser, wait for the test hooks' `ready` flag (not a fixed sleep), and fail on any `pageerror` or console error:

```js
const page = await browser.newPage();
const errors = [];
page.on('pageerror', e => errors.push(String(e)));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto(artifactUrl);
await page.waitForFunction(() => window.__COCOSAIR_GAME_TEST_HOOKS__?.ready === true);
if (errors.length) throw new Error(errors.join('\n'));
```

Proves: this file boots in this browser engine. Does not prove: pixels, interaction, or real-GPU behavior. Software rendering happily runs shaders that a real driver rejects, and vice versa — rung 3 green plus a blank page on the player's machine is a known failure mode, which is why optional rendering passes must degrade gracefully and startup errors must be visible on-page.

## Rung 4: canvas pixels non-empty

Read back canvas pixels (screenshot buffer or `readPixels` via the hooks) and assert: not all one color, alpha present where expected, and ideally a few known regions differ (background vs HUD vs play field).

Proves: something drew. Does not prove: the right thing drew. That is what rung 5, screenshots and human eyes are for. Beware a canvas that draws only the clear color: "non-empty" must mean variance, not just non-zero bytes.

## Rung 5: main interaction path

Drive real input (synthetic pointer events at real coordinates) through the golden path: menu -> start -> playing -> perform the core action -> reach result. Assert state transitions via `hooks.state` and `hooks.snapshot()` after each step, not via pixel guessing.

Also walk the fresh-save guidance path: clear storage, then press only the highlighted control until the first reward. If guidance can be completed by tapping elsewhere, or stalls waiting for an action it never highlighted, that is a failure at this rung.

Proves: a player can get through the game. Does not prove: edge paths (invalid actions, pause/resume, resize mid-game) — add those as named checks, each with its own assertion, rather than assuming the golden path covers them.

## Rung 6: deterministic bot playtest

Seeded, stepped, asserted runs through the test hooks. See bot-playtest.md. Proves: rules reproduce and both outcomes are reachable. Does not prove: feel, readability or performance on hardware.

## Reporting a ladder run

Report per rung, with the denominator intact:

```text
rung1 typecheck PASS
rung2 build PASS (single-file 5.95 MB)
rung3 headless startup PASS (0 pageerror, file://, zero network requests)
rung4 pixels PASS (variance check, 4 regions)
rung5 main path PASS (menu->playing->result; fresh-save guidance 21/21)
rung6 bot PASS (seeds 1..20, win 14 / lose 6, snapshots asserted)
BLOCKED: real-GPU frame time (no device), Safari (no device)
```

SKIP is never folded into PASS, and BLOCKED items stay listed until the environment exists. Shrinking the list of checks to make the report green is falsifying evidence.
