# Scope tiers and phase gates

## Reading the tier from the user's words

The tier is a contract about how much process the work deserves. Take it
from what the user actually said, not from how interesting the idea is.

### prototype

Signals: "小游戏", "试一下", "快速验证", "demo", "玩玩", a single mechanic
named without levels, saving, or audience.

- One page, one mechanic, placeholder shapes welcome.
- No save system, no settings screen, no menu flow beyond start/restart.
- Evidence: it launches, the mechanic responds, one screenshot.
- Skipping polish here is correct behaviour, not laziness. Adding a full
  pipeline to a throwaway prototype wastes the user's time and buries the
  question the prototype exists to answer: is this fun / does this work?

### playable

Signals: a named game, levels or progression, win/lose, "给朋友玩",
a session someone is expected to finish.

- Full loop with restart, scoring, and an ending or fail state.
- Interface complete enough that a first-time player needs no explanation
  from the developer standing next to them.
- Save/progress only when the design or the user calls for it.
- Deterministic test hooks exposed (see `cocosair-gameplay`).
- Light StyleRecipe before look work: at least Color-Grade / Light /
  Composition / Motion slots (see `cocosair-game-graphics` style-recipe).
- Evidence: typecheck, build, headless launch, screenshot, scripted
  interaction path.

### polished

Signals: "精致", "发布级", "上架", "收费", portfolio piece, comparison
against a named commercial reference.

- Everything in playable, plus reference extraction (≤3 mechanism
  references, pixel-sampled, keep/change — graphics `reference-driven`)
  and a full nine-slot StyleRecipe derived from it, written before
  visual code (the recipe gate), and the visual self-score loop
  run to the bar on every rubric dimension. Screenshots verify recipe
  fulfilment first, then score.
- Real-device or real-GPU checks where the target demands them; headless
  numbers labelled as headless.
- Onboarding path walked start to finish as a new player.
- Evidence package complete, with every gap labelled `BLOCKED` /
  `UNVERIFIED` rather than smoothed over.

### Tier changes

Tiers move when the user moves them ("这个要做精致一点" upgrades;
"先随便玩玩" downgrades). Record the change in `GAME_NOTES.md` with the
date and the user's words. Do not drift tiers silently mid-task: a
prototype that quietly grows menus, saves, and a settings page has broken
its contract just as surely as a polished game shipped without evidence.

When ambiguous, pick the lower tier, say so in one line, and let the user
upgrade. Upgrading later is cheap; un-spending effort is not.

## Phase gates in detail

Phases run `loop -> look -> interface -> qa`. A phase may be revisited,
but its exit condition must have been met once before the next phase
claims its budget.

### loop

Exit when all of these are true in the running build, placeholder art
allowed:

- The goal can be achieved and the fail condition can trigger.
- Restart returns to a clean run without reloading the page.
- Score / win / lose are judged by the logic layer, not by UI text.
- A full session fits the intended length.

Not exit evidence: a design doc, a mock screenshot, "the code is written".

### look

Owner: `cocosair-game-graphics` (reference extraction and StyleRecipe spec, subject scale and backdrop depth gates,
lighting rig — ambient cap, fill/rim, shadow quality; Light stalled at 3.5 for four polished
rounds on one directional plus default ambient, see graphics `references/lighting.md` —
modeling form hierarchy, surface textures, scorecard and self-review loop), with
`cocosair-game-vfx` for signature effects once the static frame reads well.
Entry gate: the tier's StyleRecipe exists (polished: reference
extraction plus nine slots; playable: light four slots, extraction
optional; prototype: explicit skip declared).
Exit when a screenshot of the real build has been checked against the
reference mechanisms and the recipe, scored against the
scorecard and the largest-gap dimension has been worked at least once.
For `polished`, every dimension must clear the agreed bar, or the
shortfall is reported as a named bottleneck.

Rubric dimensions to adapt per game: composition and focal point, subject
scale relative to frame, foreground/midground/background depth, colour
temperature and contrast, light direction and shadow plausibility, text
readability, UI occlusion share, clutter. Set numeric targets where the
reference allows (e.g. collector player 9–14% of frame height,
collectible 4.5–7%, background flat region under 35%, UI occludes under
~12%) — "looks better" is not a score. A polished look phase does not
exit while actors are below their scale band or the background is an
undesigned flat plane, however good the materials are.

### interface

Exit when:

- Every gameplay action is reachable by the input methods the target
  device actually has (touch targets sized for fingers, not cursors).
- No two interactive elements overlap; nothing important hides under a
  panel.
- Every button acknowledges a press immediately (squash / ripple / flash)
  and confirms the result (floating text, state change, sound). An action
  that looks unresponsive reads as broken even when it worked.
- On small viewports such as a 364×384 back screen, the element budget is
  respected: count visible interactive elements, merge or page the rest.

### qa

Exit when the evidence contract is satisfied for the tier, or each missing
item is labelled with its blocker. QA also re-walks the new-player path:
fresh state, follow only what the game itself highlights, confirm the
first success is reachable without outside knowledge.

## Anti-patterns

- Polishing art before the loop is playable; the loop then changes and the
  art is redone.
- Declaring `polished` because the code is large.
- Treating a correction from the user as a restart. Update
  `GAME_NOTES.md`, adjust, continue.
- Running all four phases at full weight on a `prototype` ask.
- Entering the asset-generation branch before the loop is playable, or
  letting a missing API key stall the main line instead of falling back.
- Debugging by guesswork in-phase instead of routing the symptom through
  `cocosair-game-debug` for the cheapest discriminating experiment.
