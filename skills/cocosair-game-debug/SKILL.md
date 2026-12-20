---
name: cocosair-game-debug
description: "Diagnose cocosairjs game bugs by symptom: black screen, click offset, invisible UI, NaN, low FPS, memory growth. Route to engine skills, prove root cause."
license: MIT
compatibility: "Installed cocosair.js package or cocosairjs source checkout. Browser rendering requires WebGL 2; tooling requires Node.js >=18. Use host-provided tools and the user-authorized workspace."
allowed-tools: Read Edit Write Bash
when_to_use:
  - the game shows a black or white screen, or fails to start
  - clicks land offset from where the player tapped
  - UI is covered, missing, or an object vanished
  - frame rate is low or memory keeps growing
  - it works headless or on desktop but breaks on a phone or real GPU
owns: [symptom-routing, repro-isolation, profiling-order, evidence-boundaries, regression-after-fix]
not_for:
  - release evidence and bot playtests -> cocosair-game-qa
  - visual quality scoring -> cocosair-game-graphics
  - engine gate catalog and fingerprints -> cocosair-verification
  - batching and instancing techniques -> cocosair-performance
layer: game-production
metadata:
  author: "oahc09@gmail.com"
  version: "0.3.13"
  last-updated: "2026-12-20"
  description_zh: "按症状调试 cocosairjs 游戏：黑屏、点击偏移、UI 不可见、NaN、帧率低、内存涨；先做最便宜的判别实验，再路由引擎 skill，修后证明根因。"
---

# Game debug: symptom first, root cause last

Stop once you can answer the task. Do not read another same-topic reference for the same question.

Scope: Turning a reported symptom into a discriminating experiment, routing the fix to the owning engine skill, and proving the fix addressed the cause. This skill owns the diagnostic method, not the subsystem APIs.

## Ground rules

- Reproduce before fixing. A fix for a symptom you cannot reproduce is a guess; label it as one.
- Run the cheapest experiment that splits the hypothesis space first — console, one counter, one disabled pass — before reading code broadly.
- Change one variable at a time. Two simultaneous changes that "fix it" teach you nothing and often hide the real cause.
- "Symptom gone" is not "root cause found". State the mechanism that produced the symptom, or say it is still unknown.

## Symptom routing

| Symptom | Cheapest discriminating check first | Route to |
|---|---|---|
| Black / white screen | Console `pageerror` + is anything drawn at all (pixel probe, clear colour)? Then disable post passes | `cocosair-application`, then `cocosair-camera` / `cocosair-rendering` |
| Startup failure | Read `error.code`, not message text; `WEBGL2_REQUIRED` has no WebGL1/Canvas fallback | `cocosair-application` |
| Click offset | Compare canvas CSS size vs backing-store size; convert through the bounding rect | `cocosair-input-action`, `cocosair-camera` |
| UI covered / invisible | Is a `MeshRenderer` sitting under the Canvas layer? Does the UI camera see the UI layer? | `cocosair-ui-2d`, `cocosair-camera` |
| NaN / object vanished | Inspect world position and scale live; bisect by disabling recent movers | `cocosair-agent-session`, then owning logic skill |
| Low frame rate | `profiler.showStats()`: split logic vs render vs present, read draw calls | `cocosair-performance` |
| Memory grows | Watch texture/buffer memory counters across scene restarts; check session cleanup | `cocosair-performance`, `cocosair-application` |
| Mobile-only breakage | Pixel ratio cap, touch vs mouse path, safe area, real viewport size | `cocosair-application`, `cocosair-input-action`, `cocosair-ui-2d` |
| Effect renders black | Material created after device init? `USE_TEXTURE` macro matches the sampling path? | `cocosair-materials-effects` |

Full table with second checks and traps: [symptom-routing](references/symptom-routing.md). Locate engine skills in `node_modules/cocosair.js/skills/` (installed package) or `skills/` (engine checkout); if neither exists, say so and work from the `.d.ts` — never invent a skill's contents.

## Inspecting the live game

Use `cocosair-agent-session` for devtools-side observation; do not copy its protocol here, read it there. What matters for debugging:

- Scene inspection answers "what actually exists" (node/component/camera/renderer counts, per-node transform and visual state) before you theorise about code. A read-only session must inspect first to obtain its own node ids before addressing anything.
- Frame capture waits for a committed draw (AFTER_DRAW). Assert `frameIndex` advanced and pixels differ across a known-visible change, so a stale frame never passes as evidence.
- Pixel probes: screenshot bytes are top-left origin, raw `gl.readPixels` bytes are bottom-left. Mixing origins manufactures phantom bugs.
- Runtime diagnostics (`app.diagnostics`) and the devtools error ring buffer (`session.getRuntimeErrors()`) are separate channels with different method names; check the one your side of the fence owns.
- Sessions are devtools-only with explicit writable scope: keep session imports out of shipped code, and never blindly retry a write with the same requestId.

## Profiling order

Measure before optimising, in this order: frame-time split (logic / physics / render / present) → draw calls and batches → texture count and memory → pixel ratio → post-process passes one by one. Each step either indicts a subsystem or clears it; only then route to `cocosair-performance` for the technique (static merge, instancing, dynamic atlas). Details: [profiling](references/profiling.md).

Evidence boundary, non-negotiable: headless software rendering measures a CPU rasterizer, not the player's GPU. It can prove startup and logic; it cannot prove frame rate, and a pass that passes headless can still fail on a real GPU. Optional passes (depth of field and friends) must be preflight-checked and degrade to plain rendering on failure — never a blank screen. See [evidence-boundaries](references/evidence-boundaries.md).

## Isolate, then fix

- Shrink to a minimal repro: bisect the scene (half the nodes off), disable passes, swap in a flat-colour material, pin the random seed. The smallest failing case is the fastest teacher.
- Fixed-seed reproduction via the deterministic test hooks (`reset(seed)` / `step(n)` / `snapshot()`, owned by `cocosair-game-qa`) turns "sometimes" bugs into assertable ones.
- Keep the repro runnable after the fix; it becomes the regression test.

Method detail: [repro-and-regression](references/repro-and-regression.md).

## After the fix

1. Re-run the exact original symptom path — same seed, viewport, and input sequence that failed.
2. Assert through deterministic hooks where state is checkable; screenshot before/after at the target viewport where pixels are the claim.
3. Hand the evidence bundle to `cocosair-game-qa` for the release ladder; a debug session is not release evidence.
4. Report root cause in one sentence: the mechanism, not the symptom's disappearance. If the mechanism is unproven, say `UNVERIFIED` and name the experiment that would prove it.

## Reference map

- [Which check first?](references/symptom-routing.md) - Full symptom table, second checks, known traps
- [Where does the frame time go?](references/profiling.md) - Counters, check order, what each number can indict
- [What does this evidence prove?](references/evidence-boundaries.md) - Headless vs real GPU, pass preflight and degradation
- [How do I shrink and lock it down?](references/repro-and-regression.md) - Bisection, seeds, regression requirements
