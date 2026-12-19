# Press feedback: timing and implementation

## The contract

A tap is acknowledged in the same frame it lands. The player should never wonder whether the game heard them. Feedback has three beats:

| Beat | When | What |
|---|---|---|
| Press | same frame as pointer down | squash to ~0.92 scale, highlight or ripple starts |
| Release | pointer up | bounce back with slight overshoot (~1.03, settle to 1.0) |
| Result | action resolves | floating reward text / icon pop at the tap point, HUD number animates |

If the action is instant, beats two and three may merge. Beat one never waits for logic, network, or animation queues.

## Implementation notes

- Drive feedback from the pointer-down event, not from `click`. `click` fires on release; feedback bound to it arrives a beat late and the button feels dead while held.
- Squash the visual node, not the hit area. Scaling the hit area shrinks the target under the player's finger and can drop the release outside the button.
- Keep durations short: press squash 60-90ms, release bounce 120-180ms, floating text 600-900ms rising and fading. Longer reads as lag, not polish.
- Optional haptics on supported devices: a short tick on press, a slightly stronger one on reward. Guard behind a capability check and a settings toggle; never let a missing vibrate API throw.
- Ripple/highlight must not obscure the label. Feedback decorates the button; it does not hide what the button says.
- Rapid repeated taps restart the feedback cleanly. Queueing five bounces for five taps makes the button lag behind the player; always animate from the current scale.

## Invalid actions

An action that cannot happen still gets a full response:

- Shake (small horizontal oscillation, ~200ms) or dim-flash the button, plus a short reason: toast, floating text ("Not enough coins"), or the missing resource icon pulsing in the HUD.
- Consume nothing: no currency, no item, no cooldown. Verify by attempting the invalid action and diffing state.
- Do not disable the button into silence as the only signal. A greyed button with no explanation forces the player to guess; if it is disabled, tapping it should still explain why, or the reason is printed on it.

## Floating reward text

- Spawn at the tap point or the affected object, rise ~40-60 design px, fade out. Color-code by type (gain vs spend vs warning) consistently across the game.
- Cap simultaneous floaters; merge rapid gains of the same resource into one updating number instead of a fountain of text.
- Floaters live on the UI layer above panels but below modals, and never intercept input.

## Per-element feedback, not whole-screen

- Where the design allows, each position is its own target: each plot plants its own crop, each egg is collected individually, each slot upgrades itself. The feedback then confirms exactly which thing was acted on.
- A whole-screen button that infers intent cannot give precise feedback and will eventually act on the wrong target. Prefer many small honest targets within the element budget (see small-viewport.md).

## Verification

- Tap every button once and watch: press beat visible before release, bounce on release, result floater or state change after.
- Hold a button: it stays in pressed state, does not flicker, and releasing outside it cancels cleanly without firing.
- Mash a button ten times fast: feedback keeps up, action applies the correct number of times (or is correctly rate-limited with visible feedback each tap).
- Attempt every invalid action: response visible, reason readable, resources unchanged.
