# Quality gates: execution slips, caught automatically

Three defects kept surviving visual self-review across eval rounds: a
point light blowing out a white pool, a HUD panel clipped by the frame
edge, and draw count drifting far over the recipe budget. All three are
measurable from evidence the agent already produces, so they are hard
gates now, not review judgement:

```bash
node <qa-skill>/scripts/quality-gates.mjs evidence/playing.png \
  --snapshot evidence/snapshot.json --budget-draw 190
# exit 0 = no FAIL, 1 = FAIL present, 2 = usage/IO error
```

Run the gates on every evidence screenshot set, after capture and before
claiming done. A FAIL must be fixed, or explicitly waived with a reason
(`--waive overexposure:"high-key noon scene declared in recipe"`); waivers
print in the report and belong in the evidence manifest. A silent skip is
a failed gate. Thresholds are calibrated below; change them only with new
calibration frames, recorded here.

## Gate 1 — overexposure (light intensity)

- Near-white share: pixels with R,G,B all ≥ 245, as % of frame.
  Default max **1.0%**.
- Largest connected near-white blob (4-connected), as % of frame.
  Default max **0.5%**. This is the white-pool detector: a blown-out
  light erases texture inside one connected region, while legitimate
  bright accents (crystals, UI text, sun disc) stay small and scattered.
- Mean luminance is reported, not gated: a bright desert and a night
  scene are both legitimate.

Fix direction: recompute the offending light's flux from its distance
to the nearest lit surface (formula in graphics `references/lighting.md`),
then re-shoot the same framing. Do not fix by darkening the whole grade,
and do not waive a pool that a flux recomputation would remove.

### Lighting report (report-only, not a gate)

`--lighting-report` additionally prints luminance distribution metrics
(mean, p5/p50/p95, IQR, dark and highlight band shares, world region
excluding HUD bands). These are drift detectors for same-camera
before/after comparisons in the recipe record. They are deliberately
**not** thresholds: calibration on run1–run4 playing frames (all Light
3.5) against hero `game.png` showed every global statistic overlapping
(run4 IQR 0.157 vs hero 0.125; shadow on/off moves mean by ≈0.01), so a
hard gate on them would false-fire and false-pass. Lighting quality
beyond blowout is judged by the greyscale check and scorecard anchors
in graphics `references/lighting.md`; the report numbers make the
before/after claim auditable.

## Gate 2 — safe area / edge clipping

Two methods, both reported:

1. **Exact (contract):** `snapshot().uiRects` — `[{id,x,y,w,h}]` in CSS
   pixels, origin top-left — plus `snapshot().viewport {w,h}`, asserted
   inside a safe margin (default **8px**). This is authoritative for UI:
   declare every HUD panel/button rect in the snapshot and the gate is
   arithmetic, not image guessing. The scaffold implements this contract.
   **Completeness is part of the contract:** every visible text run
   (hints, toasts, banners, floaters' home positions) needs a rect too.
   Fresh coastal-TD run: the bottom hint line was clipped at the right
   edge ("R resta…") while the gate passed, because the hint had no
   declared rect and the pixel method cannot see borderless text.
2. **Pixel fallback:** a long vertical run (≥12px) of horizontal gradient
   inside the outer 10px columns, within a HUD band (top 32% / bottom
   18%) — the vertical border of a panel/button sitting inside the safe
   margin. Full-screen backgrounds and ground planes produce no such run;
   foreground world silhouettes in the middle band are out of scope by
   construction. (An earlier horizontal-boundary-pair method false-fired
   on buttons correctly inside the margin, because its inward samples
   landed on the button face; measuring the border column position
   itself fixed that — run4 calibration, 2026-12-14.)

Known pixel-method limits: a borderless panel (no contrasting edge) can
false-negative, and a world structure with a straight vertical edge flush
to the frame inside a HUD band can false-positive — waive the latter with
the uiRects pass as evidence, or move the structure. The uiRects contract
remains the primary method; the pixel method exists for games that have
not adopted it yet.

## Gate 3 — budget (draw calls / triangles / textures)

- Measured values come from the hooks snapshot: `snapshot().drawCount`
  (and `triangles` / `textures` when the game tracks them). The engine's
  `device.numDrawCalls` is **not** a public export and the profiler has
  no numeric readout API, so the contract is a game-side proxy: count
  renderable nodes (MeshRenderer/Sprite/Label) as the scaffold's
  `countRenderables` does, or count mesh-creation calls as the hero
  example does. State which proxy the recipe budget refers to; a proxy
  compared against a budget written for a different proxy is drift.
- Budget comes from the StyleRecipe Performance slot, passed as
  `--budget-draw <n>` or config `budget.drawCount`. No budget configured
  is a SKIP, printed as such — set one. Budget set but value unmeasured
  is a FAIL: unmeasured is not within budget.
- **Measure at peak, not at rest (measured 2026-12-20).** Burst states
  (collect/hit feedback alive) can exceed budget while the settled
  frame passes: a settled 183 hid a collect-peak 192 > 190 for a full
  release. Capture drawCount in the busiest feedback state and in menu
  (overlay adds nodes); the budget verdict is the maximum across
  states, not the gameplay still.

## Calibration (2026-12-13, 1280×800 frames)

| Frame | Verdict expected | Near-white | Largest blob | Edge border run |
|---|---|---|---|---|
| run3 playing (lantern blowout, HUD clipped) | FAIL both | 4.68% | 4.26% | left 27px |
| hero example game.png (known good) | PASS | 0.00% | 0.00% | ≤1px |
| run2 playing (HUD at edge) | FAIL edge | 0.13% | 0.02% | left 58px, right 32px |
| v0.3.0 playing (HUD at edge) | FAIL edge | 0.07% | 0.02% | left 80px |
| run4 playing (16px margins) | PASS | 0.05% | 0.00% | ≤1px |
| scaffold playing | PASS | 0.12% | 0.01% | ≤1px |
| arcade run2 playing | PASS | 0.09% | 0.00% | ≤1px |
| management run2 playing | PASS (closest) | 0.64% | 0.37% | ≤1px |

Separation is wide: the blowout frame is ~7× the nearest good frame on
near-white share and ~12× on blob size, so thresholds sit mid-gap
(1.0% / 0.5%); edge border runs separate 27–80px (clipped) from ≤1px
(good), threshold 12px. The edge detector caught HUD edge contact in all
three pre-gate polished rounds — including two rounds whose UI dimension
scored 4.0 — and produced no false positives on the good set. Recalibrate before
trusting the gates at very different resolutions or art styles
(high-key/snow scenes will need a declared waiver or a raised threshold
with its own calibration frames).

## Config and waivers

`--config gates.json`:

```json
{
  "overexposure": { "maxNearWhitePct": 1.0, "maxBlobPct": 0.5 },
  "edge": { "safeMarginPx": 8 },
  "budget": { "drawCount": 190 },
  "waivers": { "edge": "foreground gate structure flush to frame by design; uiRects pass" }
}
```

Waiver discipline: a waiver names the gate and the design reason, is
recorded in the evidence manifest, and expires with the recipe version
that justified it. Waiving the same gate every run means the threshold
or the design is wrong — recalibrate or redesign, do not normalize.
