# Evidence boundaries: what a check actually proves

Most debugging waste comes from trusting evidence past its boundary: a green headless run treated as "works on phones", a screenshot of the wrong build, a frame time from a CPU rasterizer quoted as GPU performance. This file draws the lines. Release gating itself belongs to `cocosair-game-qa`; engine gate selection belongs to `cocosair-verification`.

## Headless vs real GPU

Headless Chromium renders WebGL through a software rasterizer unless a real GPU is explicitly available. Consequences:

- Frame times measure CPU rasterisation. They are not slow-GPU numbers, not worst-case numbers, and not comparable to any device. Report them as software-rendering timings or omit them; never present them as performance.
- Shader compile success headless does not prove compile success on a mobile driver. Precision qualifiers, extension availability, and uniform limits differ by vendor.
- A pass can pass every headless check and still fail at startup on a real GPU — this has happened with a depth-of-field pass: green automation, blank/errored launch for the player, and a suspicious 0.0 ms frame time as the only clue. Treat "headless green, device broken" as a known shape, not a paradox.

What headless does prove: the exact file boots, zero `pageerror`, logic and deterministic state transitions, non-empty pixels, interaction paths. That is a lot — claim exactly that much.

## Optional passes: preflight and degrade

Any rendering pass beyond the base renderer (depth of field, bloom, custom post) is optional by definition: the game must remain playable without it.

1. Preflight: check the capabilities the pass needs (extensions, render-target formats, texture sizes) before enabling it, on the actual device at runtime — not from a feature table.
2. Degrade: if preflight or first use fails, fall back to plain rendering automatically and log the degradation. A white or black screen is never an acceptable failure mode for an optional effect.
3. Verify the degradation path itself: force the failure (flag or stub) and confirm the game still starts and plays. An untested fallback is a hope.
4. Surface startup failure visibly. If the base renderer itself cannot start (`WEBGL2_REQUIRED`), show the player an error message; a blank page gives neither player nor developer anything to act on.

## Screenshots and captures

- Capture the exact artifact the player opens — the single-file build if that is what ships — not a sibling dev build. Fingerprint or timestamp the capture so it can be tied to that build.
- A frame capture must be a new frame: assert the frame index advanced and pixels changed across a known-visible change. A stale frame standing in for current state is fabricated evidence, however unintentional.
- Pixel origin discipline: screenshot bytes are top-left origin; raw framebuffer reads are bottom-left. A probe reading the wrong origin reports the mirrored scene and sends debugging in the wrong direction. Route `cocosair-agent-session` for probe mechanics.
- Viewport is part of the claim. A desktop-size screenshot evidences nothing about a 364x384 back screen or a notched phone.

## Numbers and their conditions

Every reported number carries its conditions or it is an anecdote: device/GPU, viewport, pixel ratio cap, scene state, seed, warm-up, build fingerprint. When comparing before/after, all conditions except the one variable under test stay fixed.

- Draw calls and counter splits from the profiler overlay are engine facts at that state; they still do not extrapolate to other states.
- FPS averaged over a window that includes loading or shader compilation is a loading metric wearing a performance costume.
- Memory counters show GPU-side texture/buffer totals; JS heap growth needs the browser's own tooling. Do not claim "no leak" from one of the two alone.

## Labelling discipline

- `PASS` only for what was actually exercised, on the artifact and conditions named.
- `BLOCKED` when the environment is missing (no device, no GPU, no account) — listed separately, never dropped, never fixed by shrinking the denominator.
- `UNVERIFIED` when the check exists but has not run on representative conditions (real-GPU frame time is the usual resident).
- SKIP is not PASS and never enters the pass numerator.
- A real-device failure outranks a headless pass. When they disagree, the device is right and the headless setup has a coverage hole worth naming.

Report shape: "20/20 checks pass headless; real-GPU frame time UNVERIFIED (no device); Safari BLOCKED." That sentence is worth more than "all checks pass".
