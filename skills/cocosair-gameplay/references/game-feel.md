# Game feel: feedback timing budgets

Feel is mostly latency and proportion. The player judges responsiveness in
the first frame after input and weight in the first 100 ms after impact.
Budgets below are starting points; tune against screenshots and play, and
record changes in `GAME_NOTES.md`.

## The non-negotiable rule

Every player action produces visible feedback in the same frame it is
accepted — or visible rejection feedback if it is refused. An action that
looks unresponsive reads as broken even when the logic worked. This was
learned the hard way on button-heavy small-screen games: squash, ripple,
flash, floating text — something must move immediately.

## Button feedback

| Moment | Budget | Treatment |
|---|---|---|
| Press | same frame | Scale to ~0.92 (squash), ripple or highlight starts |
| Hold | continuous | Held state stays visibly distinct |
| Release | 80–150 ms | Bounce back with slight overshoot easing |
| Result | same frame as release/accept | Floating reward text, counter tick, state change |
| Refused (can't afford, locked) | same frame | Shake or red flash + reason text; never silence, never charge the player |

Implement with engine tweens; API details route to
`cocosair-animation-tween`. Keep feedback on the presentation layer so
logic timing stays deterministic.

## Impact feedback

- **Hitstop**: freeze logic-visible motion for 30–80 ms on solid hits,
  scaled by event weight (kill > hit > graze). Implement as a logic-layer
  timer that skips stepping entities but not UI; tests step through it
  deterministically.
- **Screen shake**: amplitude proportional to weight, decay over
  100–250 ms, direction biased by impact vector. Cap amplitude on small
  viewports — on 364×384, a few pixels is already a lot. Never shake
  during precision input (aiming, placement).
- **Flash and pop**: hit target flashes or scales up 1.1–1.25× and settles
  in 80–120 ms. Deaths pop larger, then particles.
- **Floating text**: rises and fades over 600–900 ms, pooled, stacked with
  slight horizontal jitter so simultaneous rewards stay readable.

## Motion easing

- UI panels: ease-out entering (fast start, soft land), ease-in leaving,
  150–250 ms. Linear slides feel cheap; reserve linear for progress bars.
- Pickups magnetising to the player: accelerate (ease-in) so arrival feels
  earned.
- Camera follow: critically damped smoothing, dead zone around the
  player, small lookahead in movement direction. Rigid locking amplifies
  every jitter; over-smoothing makes control feel drunk.
- Idle life: gentle bob/breath on characters and crops (2–4 px, 1.5–2.5 s
  period) so a static scene never looks frozen. Presentation layer only.

## Sound timing (when audio exists)

- Feedback sounds start with the visual, not after it; >50 ms offset is
  perceptible.
- Pitch-ladder repeated rewards (combo collects) instead of identical
  repeats.
- Refusal gets its own short sound; silence on refusal reads as a bug.

## Feel anti-patterns

- Feedback delayed until an animation "should" finish.
- Shake/hitstop on every event at full strength; weight contrast is the
  signal.
- Particles and flashes hiding the next decision (overlapping UI, covered
  targets) — especially under a small-viewport element budget.
- Feel implemented inside logic rules, breaking deterministic snapshots.
  Logic emits events; presentation spends the timing budget.
- Judging feel from code or headless frame times. Judge from playing the
  build and from screenshots of peak moments; headless software rendering
  says nothing about real-GPU smoothness.
