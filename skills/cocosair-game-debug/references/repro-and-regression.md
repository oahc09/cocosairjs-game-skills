# Minimal repro, isolation, and regression after the fix

A bug you can reproduce on demand is half fixed; a fix without a regression check is a loan. This file is the method. Deterministic hooks and bot playtests are owned by `cocosair-game-qa`; use them here as instruments.

## Pin the reproduction first

Record the exact conditions before touching code: build/file, seed, viewport and pixel ratio, input sequence, scene state, device or headless. "Sometimes the fish disappears" becomes debuggable only as "seed 42, step 300, node X world position NaN".

- Prefer the deterministic hooks: `reset(seed)` reseeds every random source, `step(n)` advances fixed simulation steps without wall-clock dependence, `snapshot()` returns JSON state to assert on. Same seed plus same inputs must reproduce the same snapshot — if it does not, nondeterminism is itself the first bug (unseeded `Math.random`, `Date.now` in logic, iteration over unordered structures).
- If the bug needs real input timing, script the input sequence; a human wiggling the mouse is not a repro.
- Keep the repro as a runnable artifact (script, test, or hook sequence), not a paragraph. It becomes the regression test after the fix.

## Shrink: bisection in every dimension

Cut the failing case in half along one dimension at a time; whichever half still fails contains the cause.

- Scene bisection: disable half the nodes/subtrees. Still fails → cause is in the enabled half or in shared systems. Stops failing → swap halves to confirm it follows the content, not the count.
- Pass bisection: disable post-process passes one at a time (never all at once — that only proves the sum). A symptom that follows one pass belongs to that pass or its inputs.
- Material swap: replace the suspect material with a plain unlit flat colour. Object appears → material/shader guilty, geometry and culling innocent. Still invisible → stop touching materials.
- System bisection: disable movers in turn — tween, physics, per-frame update, AI — with the seed pinned. The writer whose removal keeps values finite (or the object alive) is the suspect; re-enable only it to confirm.
- Time bisection: step the simulation and snapshot each step; binary-search the step where state first goes wrong. The transition step names the event that broke it.
- History bisection: if it worked before, bisect commits or recent changes the same way. One variable per step applies to history too.

Stop shrinking when removing anything else makes the bug vanish for uninteresting reasons. That minimal case is what you fix against and what you keep.

## One variable at a time

- Each experiment changes exactly one thing and has a predicted outcome written down before running it. "If the macro is the cause, enabling `USE_TEXTURE` before `setProperty` makes the texture appear" — then run it.
- A result that contradicts the prediction is information, not failure; update the hypothesis instead of stacking another change on top.
- Resist the shotgun fix (three tweaks, symptom gone, ship it). When it regresses — and ununderstood bugs regress — nobody knows which tweak mattered.

## Fix the mechanism, not the symptom

- Clamping a NaN to 0 at render time hides the division by zero that produced it; the next consumer of that value breaks elsewhere. Fix where the invalid value is born.
- Adding a retry around a startup failure that requires a page reload (`AIR_E_APP_CLOSED` family) cannot work; surface the error instead.
- If the true mechanism is out of reach (engine bug, driver quirk), a workaround is legitimate — labelled as a workaround, with the evidence for the boundary and the condition that would let it be removed.

## Regression requirements after the fix

1. Original path re-run: same seed, viewport, input sequence, and artifact that reproduced the bug now passes. Not a similar path — the same one.
2. Assertion, not eyeball: hook `snapshot()` assertions for state bugs; before/after screenshots at the target viewport for pixel bugs; counter readings for performance bugs.
3. Neighbouring states spot-checked: the fix for one scene/state must not break menu, pause, result, or restart. Scene-restart leaks and stuck held-input are classic fix-introduced regressions.
4. The repro stays in the suite. Deleting it after the fix guarantees rediscovering the bug from a player report.
5. Evidence bundle to `cocosair-game-qa`: repro, fix description, root-cause sentence, before/after evidence, and honest labels for anything still BLOCKED or UNVERIFIED (real device, Safari, GPU frame time).

## Root-cause report shape

One paragraph, four facts: symptom, mechanism, fix, proof. Example shape: "Taps landed ~40px left on phones (symptom) because pointer offsets were read in CSS pixels while the canvas backing store was 1.5x larger (mechanism); conversion now goes through the bounding rect (fix); seed-pinned tap script at 390x844 hits all 12 targets, previously 3 (proof)." If the mechanism sentence cannot be written, the bug is not understood yet — say so plainly instead of declaring victory.
