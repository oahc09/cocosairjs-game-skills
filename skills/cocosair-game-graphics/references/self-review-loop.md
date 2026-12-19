# Self-review loop: same shot, one dimension, honest stall

The loop exists because "looks better in code" is not evidence. It is a
measurement procedure, and its value comes entirely from comparability.

## Fix the shot before round one

Record and reuse for every round:

- Build identity (commit, or file name plus timestamp for a single-file build).
- Viewport size and DPR; include the smallest real target, not only desktop.
- Camera position/framing, game state, seed, and time of day. Reach the
  state deterministically (test hooks, fixed step, seeded RNG) rather than
  playing to approximately the same moment.
- Shot list: at minimum menu or idle, core gameplay at peak activity, and
  each alternate mood (night, boss, result). Score the worst frame, not
  the prettiest.

If the state cannot be reproduced, fixing that comes first — see the
deterministic hooks discipline in `cocosair-gameplay` and the evidence
rules in `cocosair-game-qa`. Unreproducible screenshots cannot close a gap.

## One round

1. Check recipe conformance first when a StyleRecipe exists: does this
   frame fulfil the slots (tokens, ratios, subject share, preview version)?
   Drift is fixed in the spec or the build before any dimension is scored —
   see [style-recipe](style-recipe.md). No spec at polished tier means
   writing one is round zero, not an optional extra.
2. Capture the shot list from the real build. Headless captures are fine
   for composition, colour and hierarchy; they do not prove real-GPU
   behaviour, frame time, or that a post pass compiles on user hardware.
3. Walk the frame edges at largest and smallest viewports: any HUD
   element or subject clipped by the edge or inside the declared
   safe-area margin is a conformance failure fixed before scoring.
   Then score all six dimensions with evidence sentences (scorecard.md).
4. Pick the largest gap. If two tie, pick the one blocking readability.
5. Make one change aimed at that dimension. State the expected visible
   effect before rebuilding ("ground receives shadow, hero stops floating").
   Truly coupled changes (light colour plus exposure) count as one change
   only when logged together with one expectation.
6. Re-capture the identical shot list. Re-score all dimensions — a fix
   that lifts light while breaking colour is a trade, and the record must
   show it.
7. Keep before/after as a pair at identical size and framing, side by side
   when reporting. Never crop, rescale or re-time one side to flatter it.

## What counts as improvement

- The targeted dimension's score rises, and no other dimension drops.
- Or: the score holds but a named sub-gap closes and a new, smaller gap is
  named. Two such rounds in a row on one dimension is still progress;
  three without a score change is a stall.

Pixel-diff counts, changed-file counts and parameter deltas are not
improvement. A round that changes many things and improves the frame
slightly has spent the budget without learning which change worked.

## Stall and bottleneck report

Two rounds without improvement on the same dimension: stop iterating and
report, in this shape:

```text
Dimension: Material, stuck at 3.5 (bar 4.5)
Tried: roughness maps on hero set; emissive trim; darker albedo pass
Observed: surfaces separate in stills, merge under night lighting
Blocker: single directional + ambient cannot model the reference's
  wrap light; or: budget table has no room for another texture set
Would unblock: local fill lights in hero area (costed in art-budget),
  or accepting 3.5 and re-scoping the claim to playable tier
```

Naming the blocker and its price is a deliverable. Claiming the bar is met
when the record says 3.5 is not. The user decides whether to pay, re-scope,
or accept; the loop's job is to make that decision informed.

## Anti-patterns

- Scoring from memory of the last session instead of a fresh capture.
- Changing camera, state or viewport between rounds and comparing anyway.
- Fixing three dimensions at once, then being unable to revert the one
  that hurt.
- Raising scores because effort was spent. Effort is not a dimension.
- Declaring victory on the desktop shot while the small-viewport or night
  shot was never re-taken.
