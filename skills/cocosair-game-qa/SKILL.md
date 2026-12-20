---
name: cocosair-game-qa
description: "Verify a cocosairjs game end to end: ladder from typecheck to deterministic bot playtest, test hooks, screenshot evidence and honest BLOCKED labels."
license: MIT
compatibility: "Installed cocosair.js package or AIR source checkout. Browser rendering requires WebGL 2; tooling requires Node.js >=18. Use the host-provided tools and user-authorized workspace."
allowed-tools: Read Edit Write Bash
when_to_use:
  - prove a game build actually starts and plays
  - add deterministic test hooks for bot playtesting
  - collect screenshot evidence for visual review
  - decide whether a build is ready to ship
  - a check passed headless but failed on a real device
owns: [verification-ladder, test-hooks, bot-playtest, screenshot-evidence, quality-gates, performance-snapshot, release-checklist]
not_for:
  - engine gate catalog and fingerprints -> cocosair-verification
  - HUD layout and press feedback design -> cocosair-game-ui
  - gameplay rules and balance -> cocosair-gameplay
  - draw-call optimization techniques -> cocosair-performance
layer: game-production
metadata:
  author: "oahc09@gmail.com"
  version: "0.3.13"
  last-updated: "2026-12-20"
  description_zh: "端到端验证 cocosairjs 游戏：从类型检查到确定性 bot 试玩的验证阶梯、测试钩子、截图证据与如实的 BLOCKED 标注。"
---

# Game QA: prove it plays

Stop once you can answer the task. Do not read another same-topic reference for the same question.

Scope: Evidence that a specific build of a game starts, renders, responds and can be played to an outcome — and honest labels for what was not proven.

## Verification ladder

Climb in order; a higher rung never excuses a failed lower one, and each rung proves only its own claim:

| # | Rung | Proves | Does not prove |
|---|---|---|---|
| 1 | typecheck | types line up | anything runs |
| 2 | build | a bundle is produced | the bundle starts |
| 3 | headless startup, zero `pageerror` | the exact delivered file boots | it renders, or works on a real GPU |
| 4 | canvas pixels non-empty | something was drawn | it is the right thing, or interactive |
| 5 | main interaction path | menu -> playing -> result is reachable by real input | edge paths, balance, fun |
| 6 | deterministic bot playtest | seeded runs reproduce; win/lose paths complete | human feel, real-device performance |
| 7 | quality gates on evidence screenshots | no blown-out light pool, no HUD clipped at the frame edge, draw count inside the recipe budget | overall look quality (that is the scorecard), real-GPU frame time |

Always verify the exact file the player will open (the single-file build if that is what ships), not a sibling dev build. Details and commands: [verification-ladder](references/verification-ladder.md).

## Resolving a headless browser

Rungs 3-6 need a launchable browser binary; "Playwright is installed" does not provide one. Resolve explicitly, in order, and record which step won in the evidence manifest: (1) `$CHROME_PATH` override (set-but-missing is a config error, fail fast), (2) Playwright browser cache (`~/.cache/ms-playwright` etc.), (3) a host-provisioned headless shell (e.g. `~/workspace/.verify/chrome-headless-shell-linux64/chrome-headless-shell` on agent VMs), (4) system Chrome/Chromium paths — note some sandboxes policy-block launching the system browser, which is a failed step, not a retry loop, (5) a self-contained browser package such as `@sparticuz/chromium` (devDependency only), (6) `npx playwright install chromium` when network/approval actually allow it. The scaffold's `playwright.config.ts` implements steps 1-5 with a readable tried-paths report. If nothing resolves, rungs 3-6 are BLOCKED in writing with every step's failure named — never silently skipped, never folded into PASS. Full procedure: [browser-resolution](references/browser-resolution.md).

## Test-hook contract

Every game exposes one deterministic control surface for bots and evidence runs:

```ts
window.__COCOSAIR_GAME_TEST_HOOKS__ = {
  ready: boolean,              // true once first frame + input are live
  reset(seed: number): void,   // fresh run; same seed -> same run
  step(n: number): void,       // advance n fixed simulation steps
  snapshot(): object,          // JSON-serializable game state
  state: string,               // current UI/game state, e.g. 'menu' | 'playing' | 'paused' | 'result'
};
```

- `reset(seed)` reseeds every random source the game uses; same seed plus same inputs must reproduce the same `snapshot()`.
- `step(n)` advances fixed-timestep simulation without depending on wall-clock frame rate, so a bot run is reproducible on any machine.
- `snapshot()` returns plain JSON data (no nodes, no functions, no cycles): resources, entities, timers, outcome flags — enough to assert rules without reading pixels.
- Hooks are inert in normal play: installing them must not change gameplay, and shipping with them present is acceptable if they expose no cheat beyond what a console already allows.
- `snapshot()` also carries the quality-gate contract: `uiRects` (`[{id,x,y,w,h}]` CSS pixels, origin top-left, every HUD panel/button), `viewport` (`{w,h}`), and `drawCount` (renderable-node proxy — the engine's `device.numDrawCalls` is not a public export). Without these, the edge and budget gates fall back to pixel heuristics or SKIP, both weaker than the contract.

Bot usage: [bot-playtest](references/bot-playtest.md). Real-keyboard checks must click/focus the canvas first and assert state change, not key dispatch — see "Real keyboard input needs canvas focus first" there. Parallel test runs set a distinct `PORT` per run; the scaffold's vite/Playwright configs read the same variable.

## Screenshot evidence

- Capture the state checklist at the target viewport(s): `menu`, `playing`, `paused`, `result`, plus any state the change touched. A desktop-size shot does not evidence a 364x384 target.
- Every evidence run writes a manifest (run id, time, build fingerprint, per-shot state/viewport, assertion results) so a screenshot can be tied to the exact build that produced it. Format: [evidence-manifest](references/evidence-manifest.md).
- Visual self-calibration loop for art/layout work: score each screenshot against written yardsticks (proportions, occlusion, readability), fix only the dimension with the largest gap, re-shoot, re-score. Changing everything at once makes the next score meaningless.
- Lead delivery with the screenshots themselves; a claim of "looks right" without the image is not evidence.

## Quality gates (rung 7, hard)

Visual self-review repeatedly missed three execution slips — a point light blowing out a white pool, a HUD panel clipped at the frame edge, draw count drifting over the recipe budget — so they are automatic gates on the evidence screenshots, not judgement calls:

```bash
node <qa-skill>/scripts/quality-gates.mjs evidence/playing.png \
  --snapshot evidence/snapshot.json --budget-draw 190
```

- **Overexposure:** near-white share ≤ 1.0% and largest connected near-white blob ≤ 0.5% of frame (calibrated: blowout frame 4.68%/4.26%, nearest good frame 0.64%/0.37%).
- **Edge/safe area:** `uiRects` inside an 8px margin (exact), plus pixel detection of vertical HUD borders inside the outer 10px columns (fallback; caught HUD edge contact in three consecutive polished eval rounds).
- **Budget:** snapshot `drawCount` against the StyleRecipe Performance budget; budget set but unmeasured is FAIL, no budget configured is a printed SKIP.

A FAIL blocks the done claim: fix it, or waive explicitly with a design reason recorded in the manifest (`--waive gate:reason`). Waivers print; silent skips are failed gates. Criteria, calibration table, false-positive boundaries: [quality-gates](references/quality-gates.md). `--lighting-report` adds luminance distribution metrics as report-only drift evidence (calibration showed they cannot gate Light quality; see graphics lighting reference).

## Performance snapshot

- Record draw calls per frame and frame time alongside the evidence manifest, at a named state and viewport.
- Headless software-rendering frame times are not credible: they measure the CPU rasterizer, not the player's GPU. Report them as such, or omit them.
- Real-GPU frame time must be measured on real hardware (the target device or a comparable GPU) before any performance claim ships. Until then the claim is UNVERIFIED, however green the headless run is.

## Failure honesty

- SKIP is not PASS. A skipped check is listed as skipped, with the reason, and never counted in the pass numerator.
- Missing environment (no device, no GPU, no account) is listed separately as BLOCKED/UNVERIFIED — never silently dropped, and never fixed by shrinking the denominator of what was supposed to be checked.
- A headless pass does not override a real-device failure. Lesson learned the hard way: a new rendering pass passed every headless check and still failed at startup on a real GPU. Optional passes must degrade to the base renderer on failure, and startup failure must show a visible error, never a blank page.
- Report the denominator: "20/20 checks, 2 BLOCKED (real GPU, Safari)" is honest; "all checks pass" with two quietly omitted is not.

## Release checklist

1. Ladder rungs 1-6 green on the exact shipping artifact, or gaps labeled BLOCKED/UNVERIFIED with reasons.
2. Screenshot checklist captured at target viewport(s), manifest written, build fingerprint matches the shipped file.
3. Bot playtest covers a win path and a lose path from fixed seeds; snapshots asserted, not eyeballed.
4. Performance snapshot recorded; real-GPU numbers present or explicitly UNVERIFIED.
5. Fresh-save first-run path walked by only following the guidance highlights, start to first reward.
6. Startup failure surface verified: forcing a pass failure degrades or shows an error, never a blank page.
7. Known issues listed with severity; nothing known is left only in chat history.

## Reference map

- [What does each rung prove?](references/verification-ladder.md) - Ladder detail and command examples
- [Where does the headless browser come from?](references/browser-resolution.md) - Resolution order, sandbox failure signals, BLOCKED report format
- [How is evidence recorded?](references/evidence-manifest.md) - Manifest format, example JSON, validation
- [How does the bot play?](references/bot-playtest.md) - Seeds, stepping, path coverage, pool reconciliation
- [What are the quality gates?](references/quality-gates.md) - Overexposure/edge/budget criteria, calibration data, waiver discipline
