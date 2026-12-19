# Known UI pitfalls: symptom, cause, fix

Each entry is a failure seen in real cocosairjs game work. Check these before inventing new explanations.

## MeshRenderer under Canvas renders nothing

- Symptom: a 3D object added under the UI Canvas (or under a UI panel node) never appears; no error, world objects render fine.
- Cause: the Canvas UI layer renders sprites and labels through its orthographic UI camera. `MeshRenderer` content belongs to the world layer and is not drawn by the UI pass.
- Fix: keep 3D content in the world scene. If a panel needs a 3D-looking preview, render the object in the world layer positioned behind/inside the panel area, or use a sprite. Do not debug materials or lighting for an object on the wrong layer.

## HUD invisible beside a 3D world (two-camera defaults)

- Symptom: 3D world renders, HUD completely absent, no error. Or the mirror image: HUD on a flat dark background, world gone.
- Cause: `createUICanvas` camera defaults (priority 0, `SOLID_COLOR` clear) are for UI-only scenes. Beside a world camera at the same priority, draw order is activation-order luck and the last camera's clear wins the screen.
- Fix: world camera `priority = 0` + `SOLID_COLOR` + world-layer visibility; UI camera `priority = 1` + `Camera.ClearFlag.DEPTH_ONLY`. Full recipe and checklist: [world-hud-cameras](world-hud-cameras.md).

## UI invisible and unclickable, no error

- Symptom: UI nodes exist, are active, have correct positions, yet nothing shows and taps do nothing.
- Cause: the UI nodes' layer does not match the UI camera's visibility mask. The camera simply never sees them; hit testing follows the same layering, so they are also unclickable.
- Fix: build the host with `createUICanvas` so Canvas, orthographic camera and layer/visibility are assembled consistently, and put every UI node on that UI layer. When adding nodes by hand, copy the layer from a known-working sibling instead of guessing.

## Clicks land offset from the button

- Symptom: buttons respond, but the effective tap point is shifted or scaled away from the visible button; the error grows toward the edges. Often appears when the page CSS sizes the canvas smaller than its backing store (responsive layout, device-pixel-ratio handling).
- Cause: pointer coordinates are converted using the canvas attribute size while the browser displays it at a different CSS size, so the mapping is off by that ratio.
- Fix: convert pointer positions by the canvas's actual rendered (CSS) size — e.g. scale by `canvas.width / rect.width` from `getBoundingClientRect()` — at the input boundary, once. Verify by tapping all four corners of a full-screen test layout. Note: a fix verified with mouse clicks still needs a real touch check on device before claiming touch is proven.

## Stretching one sprite stretches them all

- Symptom: resizing one panel or icon distorts every other element using the same image.
- Cause: the elements share one `SpriteFrame`, and the resize mutates the shared frame's size/rect instead of the instance.
- Fix: give each stretched instance its own frame instance, or set the sprite's `SizeMode.CUSTOM` before assigning its frame so size is per-node. Order matters: setting CUSTOM after assignment may already have applied the shared size.

## HUD moves when the world drags

- Symptom: HUD chips pan with the map, or a panel scrolls away.
- Cause: HUD nodes were parented under a world node (often the map root) instead of the Canvas.
- Fix: reparent to the `createUICanvas` host. World content and UI content have separate roots; nothing UI-side is a descendant of anything world-side.

## Taps leak through a modal panel

- Symptom: with pause/shop/result open, tapping the dimmed area still plants, buys, shoots or selects in the world behind.
- Cause: the panel is visual only; world input handlers are not gated by UI state, or the backdrop does not consume the tap.
- Fix: gate world handlers on the UI state machine (only `playing` with no modal open accepts world taps) and make the backdrop consume input. Test by tapping every corner outside the panel in each modal state.

## Button feels dead although the action works

- Symptom: the action happens, but players tap twice because nothing visibly responded.
- Cause: feedback bound to `click` (fires on release) or to action completion, so the press itself shows nothing.
- Fix: feedback on pointer-down, same frame: squash/ripple, bounce on release, floater on result. See press-feedback.md.

## Labels clip or shove siblings at real data

- Symptom: layout fine with placeholder text, broken with real names, large numbers or another language.
- Cause: no overflow policy; the label grows, clips, or pushes neighbors.
- Fix: per-label policy (shrink, ellipsis, wrap), reserve worst-case width, and test with the longest real string. See text-fit rules in SKILL.md.

## Layout breaks after resize or rotation

- Symptom: panels drift off-screen or overlap after the viewport changes.
- Cause: positions computed once from the initial size; Widget anchors not used or layout not re-run on resize.
- Fix: anchor with Widget alignment and re-run layout on viewport change; verify by resizing through the supported range, including the smallest target.

## Startup failure shows a blank page

- Symptom: on a real GPU the game shows white/black nothing, while headless checks passed.
- Cause: a new rendering pass throws or fails to compile on real hardware and startup dies before first frame; headless software rendering did not reproduce it.
- Fix: wrap optional passes so failure degrades to the base renderer, and put a visible on-page error surface for startup failures — never a silent blank page. Verification discipline for this lives in cocosair-game-qa.
