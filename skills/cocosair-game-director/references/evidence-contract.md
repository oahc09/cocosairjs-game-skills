# Evidence contract

"Done" is a claim about a running build, not about effort or code volume.
This contract defines what backs the claim at each tier and how gaps are
labelled.

## The checklist

Before claiming completion, collect:

1. **Typecheck** — the project's TypeScript check passes on current code.
2. **Build** — the production (or deliverable) build succeeds from current
   code, not a stale artifact.
3. **Headless launch** — the built page loads headless with zero
   `pageerror` and zero unhandled rejections, and reaches first frame.
4. **Screenshot** — of the actual deliverable build, at the target
   viewport, inspected visually (not just captured).
5. **Interaction path** — the main loop exercised: deterministic hooks
   (`reset(seed)` / `step(n)` / `snapshot()`) or a scripted playthrough
   covering start, core action, score/win/lose, and restart.

Tier scaling: `prototype` needs items 3–4 plus a responsive mechanic;
`playable` needs all five; `polished` needs all five plus the visual
score record and any target-device checks the release implies.

## Labelling discipline

Every checklist item ends in exactly one state:

- **PASS** — ran it, saw the result, can point at the artifact.
- **FAIL** — ran it, it broke; say what broke.
- **BLOCKED** — cannot run it; name the blocker (no GPU, no device, no
  credentials) and what would unblock it.
- **UNVERIFIED** — did not run it; say so plainly.

Rules:

- A skipped item is never a PASS. Silence about an item is a false claim.
- Evidence from an older build does not cover current code. Re-run after
  the last change that could affect the item; formatting-only changes
  still change bytes, so re-run cheap items rather than arguing.
- A typecheck or an exported API proves shape, not behaviour. Rendering,
  input, and lifecycle claims need browser evidence.
- Headless software rendering proves correctness, not performance. Frame
  times from headless runs must be labelled as such and never quoted as
  real-GPU numbers. A suspicious 0.0 ms frame time usually means the pass
  did not run at all — investigate, do not celebrate.
- Verify the exact file the user will open. A sibling build, a dev server,
  or a delegated report is not the deliverable.

## Degradation evidence

For `polished` work, also show failure behaviour:

- A post-process or effect pass failing must degrade to plain rendering,
  never a white/black screen. Test by forcing the failure path.
- Missing or slow assets must not hang startup silently.
- Unsupported WebGL2 must produce the engine's explicit rejection, not a
  blank page.

## Recording evidence

Paths to logs, screenshots, and score sheets go in `GAME_NOTES.md` under
the session that produced them, with the build identity (commit, version,
or timestamp) they belong to. Evidence without a build identity decays
into anecdote.

## Reporting template

```text
Scope: playable | Phase: qa
Typecheck: PASS | Build: PASS | Headless launch: PASS (0 pageerror)
Screenshot: PASS (evidence/2026-12-12-main.png, 364x384)
Interaction: PASS (hooks: reset(7) -> step(600) -> snapshot score=120, state=won)
Real-GPU frame time: UNVERIFIED (headless only; needs device run)
```

Short, checkable, and honest about the one thing not proven. That is the
whole contract.
