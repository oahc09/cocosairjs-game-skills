# Multi-candidate selection — generate variants, screen, then polish one

One generation is a draw from a distribution, not a design decision. When the
visual bar is high, quality comes from a candidate set plus a screening
standard fixed in advance — not from iterating a single frame harder. This
protocol sits after [reference-driven](reference-driven.md) (references anchor
judgement) and before the self-review loop (which polishes the winner).

## When to use it

| Tier | Default |
|---|---|
| polished | Recommended whenever budget allows ≥2 full candidates; mandatory to consider when a dimension has stalled at the same score for two single-candidate rounds |
| playable | Optional; only when look is the stated differentiator |
| prototype | Never — spend the budget on the loop |

Multi-candidate is not a substitute for the recipe or the hard gates. Every
candidate is a complete, playable build that passes the same QA ladder; a
pretty shell with no loop is not a candidate, it is a screenshot.

## Candidate count vs budget

- **2 candidates**: minimum for a real choice; use when time is tight.
- **3 candidates**: default. Three directions can span the main divergence
  axes without the screening cost exploding.
- **4+**: only with an explicit budget line; screening and verification cost
  grows linearly, gain does not.
- Budget accounting is part of the deliverable: record per-candidate wall
  time, fix rounds, and verification cost. If one candidate would consume the
  whole budget, the tier is wrong, not the protocol — drop to playable or cut
  scope, do not ship one polished candidate and call it screened.

## Divergence axes — candidates must actually differ

Candidates that share a recipe and differ by seed are one candidate sampled
three times. Pre-assign each candidate a direction that differs on **at least
two** of these axes, written into its StyleRecipe before code:

1. **Time-of-day / light colour** — dusk warm key, deep-night cool field,
   dawn warm/cool counterpoint, overcast neutral.
2. **Palette temperature and accent assignment** — which hue carries the
   accent share, warm field vs cool field, saturated accent on subject vs on
   hazard vs on collectible.
3. **Framing** — camera height and pitch, horizon anchor in frame vs top-down
   readable field, depth layers visible vs compressed. (Framing is a scored
   decision, not a default: a candidate that lets the brightest depth layer
   fall out of frame has failed its direction, however good its palette.)
4. **Subject memory point** — silhouette, emissive signature, or material
   story that makes the hero recognisable in a thumbnail.

Same prompt, same references, same gameplay contract for all candidates; only
the art direction assignment differs. Reference mechanisms are re-derived per
direction, not copied between candidates.

## Screening rubric — fixed before generation

Screen with the six-dimension [scorecard](scorecard.md) plus veto items.
Fix the rubric before seeing any candidate frame.

**Veto (any one eliminates, regardless of dimension scores):**
- Hard-gate FAIL without an explicit, recorded waiver (overexposure pool,
  safe-area clip, draw budget).
- Incomplete loop: any of menu / playing / paused / win / lose / restart
  missing or unreachable headlessly.
- Determinism broken: same seed, different snapshot.
- Reference mechanism claimed in the recipe but absent in the frame
  (measured, e.g. accent share or value-gradient step outside its derived
  band with no recorded refusal).

**Ranking:** dimension scores first, lowest dimension as the headline (never
average a weak dimension away), then reference-fulfilment checks, then cost
(fix rounds) as tie-breaker only. A candidate that wins on mean but loses on
the lowest dimension to another candidate is a judgement call the reviewer
must state explicitly, not a silent sort.

## Selection discipline

- **Independent reviewer.** The screener does not read executor self-scores
  before scoring; self-scores are compared afterwards to calibrate bias.
- **Same evidence per candidate**: same states, same seed class, same
  screenshot framing rules, hard-gate output attached. Unequal evidence
  invalidates the comparison.
- **Losers stay on record.** Keep every candidate's frames, scores, and
  elimination reason. The failure denominator is what calibrates the next
  rubric; deleting losers converts screening into cherry-picking.
- **Report the ceiling honestly**: best candidate vs the single-candidate
  baseline, and the spread. If the ceiling does not beat the baseline, say
  so — that is evidence the bottleneck is not sampling variance.

## After selection — polish the winner, do not stitch

- Only the winner enters the self-review loop. Losers are reference material,
  not parts bins: transplanting a loser's palette into the winner's framing
  creates an untested fourth candidate that must re-enter screening.
- One exception: a discrete, mechanism-level fix (a measured accent share, a
  camera height) may be borrowed if it is re-verified on the winner's exact
  frame and recorded as a recipe change.
- Polishing budget is separate from generation budget and decided after
  selection, with the winner's lowest dimension named as the target.

### Winner-polish rounds (calibrated on run7 winner B, 2026-12-15)

Four bounded rounds on the screened winner (composition edges, backdrop
placement, off-field surface, practical symmetry) were first self-scored
4.08→4.25; independent review voided that reading. The only
same-reviewer paired blind reading was 3.42/3.0 → 3.83/3.5, with
material and motion left as the floor. Lessons that generalise:

- **Count the tied floor before budgeting.** If k dimensions tie at the
  lowest score, a polish budget under k targeted rounds cannot move the
  lowest dimension, however well each round lands. State that arithmetic
  when the budget is set; report mean gain and lowest-dimension gain as
  separate statistics.
- **Frame-edge audit before scoring composition.** Walk all four edges of
  the exact frame: backdrop tips cropped by the top edge, foreground
  intrusions merging with corner props, side props half-cut, dead strip
  under the hint line. Each is a placement defect with a named fix, not a
  taste note. (Scorecard Composition anchor 1 already names accidental
  edge contact; the audit is how it gets caught.)
- **Project before placing backdrop.** At a raised camera the top ray may
  still point below horizontal, making tall/far backdrop and any sky
  anchor (moon, sun disc) geometrically out of frame no matter the
  placement. Compute screen y for backdrop base/tip from camera pos,
  look-at and fov before iterating screenshots; if the anchor cannot
  enter the frame, remove it and amend the recipe — a declared anchor
  that never appears is spec/build drift.
- **Off-field is a surface, not a void.** Flat surround darkness is fixed
  by texture + a value gradient pooling around the playfield (clearing
  disc / apron texture), measured by p50 staying inside the recipe band —
  not by raising ambient, which flattens the playfield too.
- **One mechanism per round, before frame backed up, gates every round,
  stop at budget.** A partial round (edges fixed, top still cropped) is
  recorded as partial with the closing check named (projection math),
  not silently absorbed into the next round.

- **Paired review for polish deltas.** Absolute scores varied by about
  0.5 across reviewers on the same frame. A polish gain claim needs the
  same reviewer scoring before and after blind to prior scores and round
  logs; executor self-scores and cross-reviewer deltas are not evidence.
- **Audit the recipe against code before polishing.** A Motion slot that
  names lean/sway/vignette while the view layer implements none of them is
  spec/build drift, not a low motion score to average away. Grep or
  otherwise trace every named mechanism to code and to a visible frame or
  sequence; implement it or amend the recipe before scoring.

## Anti-patterns

- **Seed variants dressed as directions** — same recipe, three rolls.
- **Screening by thumbnail vibe** — no dimension scores, no gate output.
- **Executor screens own work** — self-score bias measured at +0.17–0.34 in
  this pack's evals; independent review is the correction.
- **Stitching the winner** from loser parts without re-screening.
- **Hiding the denominator** — reporting only the winner's score as if it
  were a single-candidate result. Candidate ceiling and single-draw baseline
  are different statistics; label which one you are quoting.

### Close-out: replay, reverse camera, no hero screenshot (absorbed 2026-12-20)

- Replay the same seeded encounter segment (30-60 s) after polish and
  compare extracted frames; fix defects in severity order (occlusion of
  the subject before waterfall sparkle).
- One reverse-angle frame checks camera/light/weather claims that the
  hero angle cannot falsify.
- Invalid sign-off evidence, named in advance: build succeeded, timer
  expired, one pretty still, lines of code, executor self-score.
