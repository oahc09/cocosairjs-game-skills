# Canonical recipe: 3D world + Canvas HUD (two cameras)

Any game with a 3D world and a HUD runs two cameras over one scene.
Getting the pair wrong fails silently — the classic symptom is a HUD
that is completely invisible while the world renders fine, with no
error anywhere. Set the pair up exactly like this, before building HUD
content:

```ts
import { Scene, Node, Camera, Color, Layers, Vec3, createUICanvas, labelNode } from 'cocosair.js';

const scene = new Scene('Main');

// 1. World camera: draws first, clears color+depth, sees world layer only.
const worldCamNode = new Node('WorldCamera');
scene.addChild(worldCamNode);
worldCamNode.setPosition(0, 14, 18);
worldCamNode.lookAt(new Vec3(0, 0, 0)); // field center
const worldCam = worldCamNode.addComponent(Camera);
worldCam.priority = 0;
worldCam.clearFlags = Camera.ClearFlag.SOLID_COLOR;
worldCam.clearColor = new Color(16, 20, 32, 255);
worldCam.visibility = Layers.makeMaskInclude([Layers.Enum.DEFAULT]);
// World nodes keep the default layer (Layers.Enum.DEFAULT).

// 2. UI canvas: createUICanvas assembles Canvas + Widget + ortho UI camera,
//    but its camera defaults are for a UI-only scene: priority 0 and
//    SOLID_COLOR clear. Both must be overridden when a world camera exists.
const uiRoot = createUICanvas(scene, 'UICanvas', { designWidth: 1280, designHeight: 720 });
const uiCam = uiRoot.getChildByName('UICanvas/Camera')!.getComponent(Camera)!;
uiCam.priority = 1;                                  // draw AFTER the world
uiCam.clearFlags = Camera.ClearFlag.DEPTH_ONLY;      // keep world color, clear depth only
// uiCam.visibility already equals the UI layer (Layers.Enum.UI_2D);
// spriteNode/labelNode default to that layer, so HUD nodes need no layer work.

labelNode(uiRoot, 'Score 0', 'Score', { fontSize: 30, position: [-520, 320], color: Color.WHITE });
```

## Why each line is load-bearing

- **Distinct priorities.** Cameras draw in ascending `priority` order,
  re-sorted every frame. Both cameras default to `0`; at equal priority
  the order falls back to activation order, which is not a contract —
  the world may draw after the HUD and paint over it. World `0`, UI `1`
  makes the order deterministic.
- **UI camera must not clear color.** `createUICanvas` sets its camera
  to `SOLID_COLOR` with a dark clear color (right for a UI-only game).
  Left as-is in a two-camera scene, whichever camera draws last wins
  the whole screen: UI last erases the world to a dark backdrop, world
  last erases the HUD. `DEPTH_ONLY` composites the HUD over the world.
- **Visibility partitions content.** The world camera sees only
  `Layers.Enum.DEFAULT`; the UI camera sees only the UI layer
  (`Layers.Enum.UI_2D` by default). If the world camera also sees the
  UI layer (the engine default mask does), HUD nodes can be drawn twice
  or depth-fought; restrict it explicitly as above.
- **HUD nodes live under the canvas root**, built with
  `spriteNode`/`labelNode` (both default to the UI layer). A
  `MeshRenderer` under the Canvas does not render in the UI pass —
  3D content belongs to the world layer, always.

## HUD invisible? Discriminating checklist

Cheapest first; stop when one explains it:

1. Screenshot shows world, no HUD at all → check `uiCam.priority`
   is greater than the world camera's, and `uiCam.clearFlags` is
   `DEPTH_ONLY`. This pair is the usual cause.
2. Screenshot shows HUD on a flat dark background, no world → the UI
   camera still clears `SOLID_COLOR`, or the world camera's
   `visibility` excludes the world nodes' layer.
3. HUD visible but doubled/ghosted → world camera `visibility` still
   includes the UI layer; restrict it to `DEFAULT`.
4. HUD visible, buttons unclickable → node layer vs UI camera
   `visibility` mismatch, or a modal panel is gating input; see
   [pitfalls](pitfalls.md).
5. HUD scales/moves with the world → HUD nodes were parented to a
   world node instead of the canvas root.

Engine mechanics behind this recipe (priority sort chain, clear-flag
values, layer bits) are owned by `cocosair-camera` and
`cocosair-ui-2d`; this page is the game-level assembly order.
