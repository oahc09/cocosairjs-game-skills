# Evidence manifest format

Every screenshot/assertion run writes one `manifest.json` next to its images. The manifest ties evidence to the exact build that produced it, so a screenshot from last week's build can never quietly stand in for today's.

## Format

```json
{
  "runId": "2026-12-12T22-40-05_aquarium-m4",
  "startedAt": "2026-12-12T22:40:05+08:00",
  "build": {
    "artifact": "dist/game-single.html",
    "bytes": 6241280,
    "sha256": "9f2c…(full hex digest of the artifact file)",
    "gitCommit": "abc1234",
    "variant": "single-file"
  },
  "environment": {
    "browser": "chromium headless (software rendering)",
    "gpu": "none — frame times not credible",
    "networkRequests": 0
  },
  "screenshots": [
    {
      "file": "menu-364x384.png",
      "state": "menu",
      "viewport": { "width": 364, "height": 384 },
      "seed": 42,
      "assertions": [
        { "name": "canvas-variance", "result": "PASS" },
        { "name": "hud-within-safe-area", "result": "PASS" }
      ]
    },
    {
      "file": "playing-364x384.png",
      "state": "playing",
      "viewport": { "width": 364, "height": 384 },
      "seed": 42,
      "assertions": [
        { "name": "draw-calls", "result": "PASS", "value": 44, "budget": 80 },
        { "name": "frame-ms-headless", "result": "UNVERIFIED", "note": "software rendering; measure on real GPU" }
      ]
    },
    {
      "file": "paused-364x384.png",
      "state": "paused",
      "viewport": { "width": 364, "height": 384 },
      "seed": 42,
      "assertions": [
        { "name": "world-input-gated", "result": "PASS" }
      ]
    },
    {
      "file": "result-364x384.png",
      "state": "result",
      "viewport": { "width": 364, "height": 384 },
      "seed": 42,
      "assertions": [
        { "name": "reward-applied-once", "result": "PASS" }
      ]
    }
  ],
  "checks": {
    "total": 20,
    "passed": 20,
    "failed": 0,
    "skipped": 0,
    "blocked": [
      { "name": "real-gpu-frame-time", "reason": "no target device available" },
      { "name": "safari-startup", "reason": "no Safari in this environment" }
    ]
  }
}
```

## Field rules

- `runId`: timestamp plus a short slug; unique per run, never reused. Evidence directories are append-only — a new run gets a new directory, old evidence is not overwritten.
- `build.sha256`: digest of the exact artifact file that was loaded, computed before the run. If the artifact changes after the run, the manifest no longer describes it and the run must be repeated. This is the build fingerprint; a screenshot without one is an anecdote.
- `build.gitCommit`: source commit the artifact was built from, when available; `null` with a note beats a guessed hash.
- `environment.gpu`: state plainly whether rendering was hardware or software. Frame-time assertions under software rendering are recorded as `UNVERIFIED`, never `PASS`.
- `screenshots[].state`: the game/UI state captured (`menu`, `playing`, `paused`, `result`, or a named sub-state). The checklist is complete only when every required state appears at every target viewport.
- `screenshots[].seed`: the `reset(seed)` value used, so the shot is reproducible.
- `assertions[].result`: one of `PASS`, `FAIL`, `SKIP`, `BLOCKED`, `UNVERIFIED`. `SKIP` requires a `note` saying why; it never counts toward `checks.passed`.
- `checks.total`: the full denominator, including skipped and blocked. `passed + failed + skipped + blocked.length` must equal `total`.

## Validation points

A manifest is accepted only if:

1. Every file named in `screenshots[]` exists beside the manifest and is a non-trivial image (size and pixel variance above threshold).
2. `build.sha256` matches the artifact currently being delivered, or the run is rerun.
3. Required states x target viewports are all present; missing combinations are listed as gaps, not omitted.
4. Counts reconcile (see `checks.total` rule) and no `SKIP` is counted as passed.
5. Any performance number carries its environment; headless frame times are labeled not credible.

## Visual scoring notes

For art/layout iterations, attach scores to the run (a `scores` object per screenshot or a sibling notes file): each yardstick dimension scored against the written standard, the single largest-gap dimension chosen for the next fix, then a fresh run after the fix. One dimension per iteration keeps cause and effect legible; the manifest chain shows whether scores actually converged.
