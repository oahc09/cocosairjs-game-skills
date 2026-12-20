---
name: cocosair-game-ui
description: "Build game HUD, menus and panels on the Canvas UI layer with press feedback, text fit and small-viewport budgets. Use for dead buttons, clutter or invisible UI."
license: MIT
compatibility: "Installed cocosair.js package or AIR source checkout. Browser rendering requires WebGL 2; tooling requires Node.js >=18. Use the host-provided tools and user-authorized workspace."
allowed-tools: Read Edit Write Bash
when_to_use:
  - lay out a HUD, menu, pause or result panel for a game
  - a button feels dead or gives no press feedback
  - labels overflow, shrink badly or overlap at some viewport
  - the target screen is tiny, e.g. a 364x384 back screen
  - UI is invisible or unclickable while world objects render fine
owns: [game-hud, menus-panels, press-feedback, text-fit, small-viewport-budget, ui-state-machine]
not_for:
  - Canvas, Widget and Label API mechanics -> cocosair-ui-2d
  - gameplay rules and game state -> cocosair-gameplay
  - screenshot proof and playtest gates -> cocosair-game-qa
  - native input devices and action mapping -> cocosair-input-action
layer: game-production
metadata:
  author: "oahc09@gmail.com"
  version: "0.3.11"
  last-updated: "2026-12-20"
  description_zh: "在 Canvas UI 层构建游戏 HUD、菜单与面板：按下反馈、文本适配、小视口元素预算与 UI 状态机。用于按钮无响应、界面拥挤或 UI 不可见。"
---

# Game UI on the Canvas layer

Stop once you can answer the task. Do not read another same-topic reference for the same question.

Scope: How a game's screens are structured, felt and budgeted. Layout shares and press-feedback numbers come from the StyleRecipe Composition/Interaction slots when one exists (`cocosair-game-graphics` style-recipe). Engine API mechanics live in cocosair-ui-2d; this skill decides what to build with them.

## Layer split

- World layer: gameplay scene, its own camera, world coordinates, draggable or scrolling content.
- UI layer: everything the player reads or taps. It always goes through `createUICanvas`, which assembles the Canvas plus its orthographic UI camera. Never hang HUD nodes under the world camera, and never fake HUD with DOM unless the design explicitly calls for an overlay.
- Build UI nodes in code with `spriteNode` / `labelNode`, attach a `Button` component, and listen with `node.on('click', ...)`. There is no editor, no `.scene`, no `.prefab` to fall back on: if it is not constructed in code, it does not exist.
- UI renders above the world and never moves with it. If a HUD element pans when the map drags, it is on the wrong layer.
- **3D world + HUD means two cameras, set up before any HUD content.** World camera `priority = 0`, `SOLID_COLOR`, visibility restricted to the world layer; then `createUICanvas`, and immediately override its camera: `priority = 1`, `clearFlags = Camera.ClearFlag.DEPTH_ONLY`. The `createUICanvas` defaults (priority 0, solid-color clear) are for UI-only scenes — left as-is beside a world camera, the HUD is silently invisible or the world is erased, with no error. Canonical recipe and invisible-HUD checklist: [world-hud-cameras](references/world-hud-cameras.md).

## Design resolution and safe area

- Pick one design resolution per target class and lay out against it; scale the Canvas to fit, letterboxing rather than stretching.
- Keep interactive elements inside a safe area inset from every edge (notch, rounded corners, thumb reach). Background art may bleed to the edge; buttons and text may not.
- Anchor with Widget alignment (corners and edges), not absolute positions computed once. Re-run layout on viewport change; a resize must never leave a panel half off-screen.
- Verify at the real target size, not only at a comfortable desktop window. A layout that works at 1280x720 proves nothing about 364x384.

## Press feedback contract

An action must never look unresponsive. Every tappable element gives feedback in the same frame as the press:

- Press down: squash (scale ~0.92) and/or a ripple or highlight, starting that frame, not after the action resolves.
- Release: bounce back with a short overshoot; the reward or result appears as floating text or an icon pop near the tap point.
- Invalid action (not enough resource, wrong state, locked): still respond — shake, dim flash, or a short reason toast — and consume nothing. A silent no-op reads as a bug.
- Feedback is cosmetic and immediate; game logic may resolve later, but the player must see acknowledgement now.

Details and timing: [press-feedback](references/press-feedback.md).

## Text fit

- Decide an overflow policy per label before shipping: shrink-to-fit for numbers and names, ellipsis for lists, wrap for prose. Never let a label silently clip or push siblings.
- Reserve width for the worst case (longest localized string, largest number, e.g. `1,000,000`), and test with that string, not the placeholder.
- Touch targets: at least ~44px equivalent in design units, even if the visible glyph is smaller; pad the hit area, not just the art.
- Keep a minimum readable font size at the smallest target viewport; if text must go smaller, the layout has too much content — cut content, not legibility.

## Small-viewport budget

For back-screen-class targets such as 364x384, budget elements like draw calls:

- Cap simultaneously interactive elements (roughly 6-9 on 364x384); everything else is reached through one tap of navigation.
- Prefer edge indicators over resident panels: show what lies off-screen in each direction at the map edge instead of a permanent minimap or list.
- Make individual positions clickable (each plot, each egg, each slot) rather than one whole-screen button that guesses intent.
- One primary action per screen. If two elements compete for the same thumb, one of them moves to another state.

Details: [small-viewport](references/small-viewport.md).

## UI state machine

Model screens as explicit states — `menu`, `playing`, `paused`, `result` — with one active state owning input:

- Entering a state shows its panel set and enables its inputs; leaving hides and disables them. No state leaves orphan buttons clickable underneath a panel.
- Gate input during transitions and during `paused`/`result`: world taps must not leak through a modal.
- The game simulation and the UI state are separate: pausing UI input is not the same as pausing the sim, and result screens usually keep the world visible but inert.
- First-run guidance is a state too: highlight the next control, follow the player into the opened panel, and advance only on the real action — guidance that can be completed by tapping elsewhere teaches nothing.

Structure and transitions: [hud-and-menus](references/hud-and-menus.md).

## Known pitfalls

- [HIGH] A `MeshRenderer` under the Canvas UI layer does not render; UI shows sprites and labels only. Move 3D content to the world layer.
- [HIGH] UI node layer and UI camera visibility must match, or nodes are invisible and unclickable with no error.
- [HIGH] A CSS-compressed canvas shifts click coordinates; convert pointer positions by the canvas's actual rendered size, not its attribute size.
- [MEDIUM] Stretching a shared `SpriteFrame` stretches every user of it; give each instance its own frame, or set `SizeMode.CUSTOM` before assigning the frame.

Symptoms, causes and fixes: [pitfalls](references/pitfalls.md).

## Reference map

- [How are screens structured?](references/hud-and-menus.md) - HUD, menus, panels, state machine, guidance
- [3D world + HUD: how do the two cameras compose?](references/world-hud-cameras.md) - Canonical two-camera recipe, invisible-HUD checklist
- [How should a press feel?](references/press-feedback.md) - Feedback timing and implementation
- [What fits on a tiny screen?](references/small-viewport.md) - Element budget and edge indicators
- [Why is UI broken?](references/pitfalls.md) - Known pitfalls, symptom to fix
