# HUD, menus, panels and the UI state machine

## Screen inventory

List every screen before building any of them. A typical small game needs:

| State | Shows | Input owner | World visible? |
|---|---|---|---|
| `menu` | title, start, settings entry | menu panel | optional, inert |
| `playing` | HUD only: resources, timer, primary actions | HUD + world | yes, live |
| `paused` | resume, restart, quit | pause panel (modal) | yes, frozen or dimmed |
| `result` | score, rewards, retry / next | result panel (modal) | yes, inert |

Add states only when a screen truly owns input differently. A shop opened from `playing` is either a sub-state of `playing` with its own input gate, or a full state — decide once and be consistent; half-modal panels are where leaked taps come from.

## HUD rules

- HUD is read-mostly: resources, progress, warnings. Anything that needs a decision belongs in a panel, not squeezed into the HUD.
- Pin HUD groups to corners with Widget anchors: status top-left, currency top-right, primary actions bottom. The center of the screen belongs to the game.
- HUD updates are event-driven (resource changed, timer tick), not rebuilt every frame. Rebuilding labels per frame wastes the frame and can flicker.
- A HUD number that changes should animate toward its new value (count up/down, pop) so the player notices without staring at it.

## Panel rules

- One panel, one job. A panel that sells, upgrades and explains will do all three badly at small sizes.
- Every panel has an obvious exit (close button in a consistent corner, plus tapping the dimmed backdrop where safe) and the exit is reachable without scrolling.
- Modal panels dim or blur the world behind them and block world input completely. If a tap can reach the world through a panel, the panel is not modal — fix the gate, do not shrink the panel.
- Panels remember nothing across opens unless designed to: reopening a shop shows current state, not the scroll position and selection from three minutes ago, unless that is the explicit design.

## State machine implementation

Keep one source of truth, in code:

```ts
type UiState = 'menu' | 'playing' | 'paused' | 'result';

function setUiState(next: UiState) {
  // 1. exit current: hide its panels, disable its inputs
  // 2. enter next: show its panels, enable its inputs
  // 3. set the input gate the world handler checks first
}
```

Rules that prevent the classic bugs:

- Transitions are functions, not scattered `panel.active = true` calls. If two places can show the pause panel, one of them will forget to gate input.
- Input handlers check the gate before acting: world tap handlers return immediately unless state is `playing` (and no modal sub-state is open).
- During a transition animation, input is gated. A double-tap on "start" must not start twice, and a tap mid-slide must not land on the panel sliding away.
- Simulation pause and UI state are separate switches. `paused` usually sets both; `result` gates input but may let ambient animation continue; `menu` may run an attract-mode world. Decide per state and write it down in the table above.
- Back/escape behavior is defined per state: `paused` resumes, panel closes to its parent state, `playing` opens pause. Never let back exit the game from a panel by accident.

## First-run guidance

Guidance earned from shipping a raising/management game: a highlighted path beats a tutorial text wall.

- Highlight exactly one control at a time (pulse ring, dim everything else, a "tap here" pointer that follows the control).
- When the highlighted tap opens a panel, the highlight moves inside the panel to the next control; guidance follows the player, it does not abandon them at the doorway.
- Advance only on the real action (bought the seed, sold the fish), never on any tap. Verify the whole path by playing a fresh save pressing only the highlighted control, start to first reward.
- Every guidance step states where things go: buying shows where the item landed (bag, plot, tank), selling shows the currency change. A purchase whose result is invisible feels like lost money.
- Guidance is skippable and never reappears after completion; store completion in the save.

## Layout checklist per screen

1. Design resolution and safe-area insets applied; anchors, not absolute one-off positions.
2. Worst-case strings and numbers fitted (see text-fit rules in SKILL.md).
3. Every tappable element meets the minimum touch target and has press feedback.
4. Input gate verified: taps outside the active panel/state do nothing, visibly nothing harmful.
5. Screenshot taken at the real target viewport for review (see cocosair-game-qa).

## Crop review set (absorbed 2026-12-20)

Full-frame review cannot see icon edges, text contrast, or stroke
hierarchy. Every UI polish round captures 2-4x crops of HUD corners,
buttons, icons, and floating numbers alongside the full frame. The
reviewer reports each defect with a confidence level and whether it is
visible full-frame, crop-only, or both; fix in confidence order.
Pixel-diff before/after crops first to prove the change exists in the
frame, not only in code. A passing crop review never replaces the main
agent looking at the exact frame.
