# Symptom routing: cheapest discriminating check first

Each row: run the first check before reading code. It is chosen to split the hypothesis space in one step — "engine never started" vs "started but drew nothing", "input wrong" vs "rendering wrong", and so on. Route to the named engine skill for the fix; this file owns only the triage.

## Black screen / white screen

1. Console first: any `pageerror` or unhandled rejection? A startup throw usually leaves a blank page, not a rendered black frame.
2. Is anything drawn? Capture a frame and probe pixels (see `cocosair-agent-session` visual probes). Uniform clear colour means the loop runs but the scene contributes nothing; transparent/white often means no frame was ever presented.
3. If the loop runs: set an unmistakable clear colour. If it appears, rendering works — suspect camera (layer visibility, near/far, pointing away), an empty/replaced scene, or every renderer culled. Route `cocosair-camera`.
4. If the clear colour does not appear, disable post-process passes one at a time. A failing pass must degrade to plain rendering; if disabling it restores the image, the pass is the bug, and the missing degradation is a second bug. Route `cocosair-rendering`.
5. Check `renderMode`: mode 1 (CANVAS) is accepted by validation but starts no device — accepted-but-inert. Mode 3 (HEADLESS) produces no pixels by design. Neither is a rendering bug. Route `cocosair-application`.

## Startup failure

- Match `error.code`, never message text. `createAirApp` failures arrive as a rejected Promise, not a synchronous throw — an unhandled rejection with a blank page is this shape.
- `WEBGL2_REQUIRED`: no WebGL 2 context. There is no WebGL 1, Canvas, or WebGPU fallback to enable; the fix is surfacing a visible error to the player, not hunting for a flag. Keep the original failure on `error.cause` when reporting.
- `AIR_E_*` validation codes (canvas, container, design resolution, pixel ratio cap…) fire before engine work starts, so the previous runtime — if any — is untouched. The code names the option; fix the option.
- One runtime per document: a closed or failed runtime needs a page reload (`AIR_E_APP_CLOSED` / `AIR_E_APP_RELOAD_REQUIRED`). Retrying `createAirApp` in the same document cannot succeed.
- Import-order codes (`AIR_E_PIXEL_RATIO_IMPORT_ORDER`, `AIR_E_CANVAS_IMPORT_ORDER`) only bite the eager entry; the safe `cocosair.js` entry sets the globals first. Route `cocosair-application` for the full code table.

## Click / tap offset

- First check: canvas CSS size vs backing-store size. When CSS compresses the canvas (responsive layout, `max-width: 100%`), raw `offsetX/offsetY` are in CSS pixels while the game thinks in design/framebuffer pixels. Convert through `getBoundingClientRect()`: scale by `canvas.width / rect.width` (and height likewise).
- Offset that grows toward one corner = scale mismatch. Constant offset = origin mismatch (page scroll, container padding, safe-area inset not accounted).
- For world picking, `worldToScreen` / `screenToWorld` take framebuffer pixels with a left-bottom origin; do not divide by `devicePixelRatio` again, and prefer a pointer ray over unprojecting a guessed depth. Route `cocosair-camera` for conversion, `cocosair-input-action` for the event path.
- DOM input needs an explicit canvas; "works with native input, dead with DOM overlay" is that contract, not a coordinate bug.

## UI covered or invisible

- A `MeshRenderer` placed under a Canvas UI layer does not render. 3D content and UI need separate homes; this is the single most common "node exists, nothing shows" cause in code-first scenes.
- UI renderers need the full host: Canvas, its orthographic camera, and matching UI layer/visibility. `createUICanvas` assembles it; hand-rolled partial hosts fail silently. Route `cocosair-ui-2d`.
- Visible but under the 3D scene: camera draw order follows priority, not creation order, and each camera only sees its visible layers. Route `cocosair-camera`.
- Visible but wrong overlap among UI elements: 2D sorting (layer and priority), not sibling order alone. Route `cocosair-ui-2d` sorting reference.
- Sprite present but distorted: a shared `SpriteFrame` stretched across differently sized nodes. Set `SizeMode.CUSTOM` before assigning the frame where aspect matters.

## NaN / object vanished

1. Inspect the node live (`cocosair-agent-session`): world position, scale, `activeInHierarchy`, component enabled flags. NaN in world position with finite local position indicts a parent; finite position with zero scale indicts the scale writer.
2. Usual NaN sources: normalising a zero vector, dividing by a delta that can be 0, `acos`/`sqrt` of an out-of-range value, physics or tween writing into a destroyed node.
3. Vanished but finite: frustum culling from wrong bounds after a mesh swap, layer bit no camera sees, or the node was reparented under an inactive subtree.
4. Bisect the writers: disable movers (tween, physics, per-frame update) one at a time with a fixed seed until the value stays finite. The last disabled writer is the suspect; confirm by re-enabling only it.

## Low frame rate

Do not optimise from vibes. `profiler.showStats()` splits frame time into logic / physics / render / present and reports draw calls, instances, triangles, texture and buffer memory. The split decides the route — see [profiling](profiling.md). Route technique choice to `cocosair-performance`.

## Memory keeps growing

- Watch the profiler's texture/buffer memory counters across repeated scene restarts or level reloads. Growth that steps up per restart and never returns is a leak; growth within one scene is allocation churn.
- Suspects in order: textures/materials created per spawn without release, listeners and timers registered per scene without session cleanup, retained references to replaced scenes.
- Scene replacement has an ownership contract: register cleanup with the session scope and await `releaseScene()` before running the next scene when cleanup is owned. Route `cocosair-application` for lifecycle, `cocosair-performance` for counters.

## Mobile-only breakage

- Pixel ratio: `pixelRatioCap` defaults to 2; a high-DPR phone renders up to 4x the fragments of DPR 1 at the same layout. Lowering the cap cuts fragment work without changing layout. Route `cocosair-performance`.
- Touch is not mouse: hover-dependent UI, `click` latency assumptions, and multi-touch all diverge. Test the actual touch path, and clear held actions on blur/page-hide so keys and touches do not stick. Route `cocosair-input-action`.
- Safe area: notches and gesture bars eat screen edges; `sys.getSafeAreaRect()` / the `SafeArea` component exist for this. UI glued to the raw viewport edge will clip on real devices while looking fine in desktop emulation.
- Real viewport: browser chrome resizing, orientation change, and tiny targets (e.g. a 364x384 back screen) break fixed layouts. Screenshot evidence must be at the target viewport, not desktop size.

## Effect renders black / invisible

- Materials must be created after app/device initialisation; creating one earlier is a readiness bug (`AIR_E_MATERIAL_NOT_READY` family), not a shader bug.
- `USE_TEXTURE` must match the sampling path: setting a texture property without the map macro (or the macro without a texture) yields black or flat output with no error. Enable the correct map macro before setting textures.
- `setProperty` changing nothing usually means the property name or value type does not match the effect's declared uniform. Route `cocosair-materials-effects` for property types and defines.
- Black additive effect: check blend/depth state and empty uniform blocks before rewriting GLSL. Route `cocosair-materials-effects` custom-GLSL traps.
- Swap test: replace the material with a plain unlit flat colour. If the object appears, geometry/camera/culling are innocent and the material is guilty; if it stays invisible, leave materials alone and go back to the vanished-object row.
