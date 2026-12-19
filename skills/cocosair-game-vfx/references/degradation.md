# Effect budget and degradation ladder

Effects fail in two ways: too expensive for the device, or broken on it.
Both are handled by deciding the ladder before shipping, not by catching
a blank screen in production.

## Budget table (per effect and total)

```text
Effect: <name>   Class: micro/standard/skill/ambient   Carrier: <kind>
Concurrent instances (worst case):  target <= N   actual N
Particle capacity per instance:     target <= N   actual N
Trails:                             target <= N   actual N
Transparent screen coverage at peak: target <= %  actual ~% (frame inspection)
Extra passes (post/fullscreen):     target <= N   actual N
Textures owned:                     size x count, MB with mips
```

Totals matter more than per-effect numbers: ten standard hits overlapping
in a boss fight is the real load. Set a global cap (concurrent effects,
total particle capacity) and a policy for hitting it — oldest ambient
effect dies first, contact beats are never culled, new micro effects are
dropped before standard ones. Measure draws/triangles with the profiler
overlay in the busiest state; headless frame times are software-rendering
numbers and prove nothing about a real GPU.

## The ladder

| Level | What changes | What must survive |
|---|---|---|
| L0 full | Everything as authored | — |
| L1 reduced | Particle counts and post resolution/levels lowered; ambient density cut | Silhouette, contact beat, timing |
| L2 lean | Trails off, secondary layers (accent/ambient) off, advanced fakes off | Core shape + contact flash |
| L3 minimal | Core sprite/quad only, no particles, no extra passes | Event still readable, timing unchanged |
| L4 off | No effect rendering | Gameplay feedback: numbers, state change, sound, press response |

Timing never degrades: beats and duration are identical at every level,
so gameplay synchronised to contact stays synchronised. Only density,
coverage and passes shrink.

## Triggers

- **Creation failure**: post handle or pass construction throws (for
  example unsupported HDR float attachments — the HDR chain has no silent
  LDR fallback, so the caller catches and continues direct).
- **Compile failure**: shader program fails on this GPU/driver, whatever
  preflight or headless said.
- **Unsupported mode**: GPU particles requested on a device or with
  modules they reject; the throw is the signal, there is no auto-fallback.
- **Budget pressure**: measured cost over target on a real device, or
  global caps reached in the worst-case state.
- **Blank-frame check**: after enabling an optional pass, the frame is
  verified non-blank (screenshot or pixel probe). A pass that produces
  white/black/empty output is disabled, not debugged in production.

## Latching rules

- Degrade once, latch for the session, log the level and reason. Never
  retry a failed pass every frame, and never oscillate levels per frame
  on a noisy timer.
- Disabling is clean: `setEnabled(false)` or `dispose()` on the handle
  restores the camera's previous target; verify direct rendering after
  the fallback with the same non-blank check.
- Degradation is visible in reporting: state the level a screenshot or
  measurement was taken at. An L0 desktop shot does not evidence the L2
  mobile experience.
- The fallback path is tested, not theorised: force each level (flag or
  simulated failure) and screenshot peak contact at every level before
  claiming the ladder works.

## What never degrades away

The event's information: that it happened, where, and its result. If L4
still communicates through numbers, icon pop, sound and state change, the
game is playable on any GPU that can draw the scene at all. That is the
floor the ladder exists to guarantee — plain rendering is shippable, a
white or black screen is not.
