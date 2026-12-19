# Choreography: gather, release, contact, embers

An effect is a sentence: something gathers, something is released, it lands
somewhere, and the scene settles. Author the four beats first, pick
carriers second. Effects built particle-first usually read as weather.

## The beats

Total duration T is chosen by event class (below); beats are shares of T.

### Gather （蓄势） — 0-25%

- Purpose: anticipation and aim. The player learns where the effect starts
  and where it will go before anything lands.
- Motion: contraction, inward flow, charge-up brightening, a telegraph
  shape converging. Speeds are slow relative to release.
- Readability: origin and direction unambiguous; the target area is
  indicated, not yet covered. No damage numbers, no result feedback here —
  the event has not happened.

### Release （释放） — 25-40%

- Purpose: the fastest, largest change in the effect. Peak silhouette and
  peak brightness land near 35-45% of T, not at the end.
- Motion: expansion, projectile travel, beam extension, shockwave front.
  One dominant direction; secondary elements lag the core slightly.
- Readability: silhouette carries it. If the core shape is removed and
  only particles remain, the event should still be guessable — if not,
  the core is too weak, not the particle count too low.

### Contact （命中） — 40-60%

- Purpose: confirmation at the target. This beat answers "did it land,
  on what, how hard".
- Motion: impact flash, ground ring or splash, brief hold (a few frames
  near peak) so the result registers before decay.
- Readability: contact point is the brightest or sharpest element in this
  window; result feedback (numbers, state change) appears now, owned by
  gameplay/UI, synchronised to this beat — not to gather, not to embers.

### Embers （余烬） — 60-100%

- Purpose: decay, residue and return to rest. Smoke thins, sparks fall,
  glow cools.
- Motion: decelerating, gravity- or drift-led, shrinking coverage.
- Readability: by 100% nothing opaque remains over gameplay. A lingering
  pretty cloud that hides the next telegraph is a defect with good art.

## Duration classes

| Class | T | Examples |
|---|---|---|
| Micro | 0.25-0.45s | pickup sparkle, button burst, small hit tick |
| Standard | 0.5-0.9s | melee hit, projectile impact, heal pulse |
| Skill | 1.2-2.5s | charged skill, boss slam, level-up |
| Ambient | loop | rain, embers over lava, idle aura — beatless, capped budget |

Instant events compress gather to 0-10% and give the share to contact;
they never delete contact. Charged events may stretch gather past 25%
only while the player can still act or cancel — a long gather the player
merely watches is a cutscene tax.

## Layer roles

Build each beat from at most four roles, named in the effect spec:

- **Core** — the silhouette: beam, ring, slash arc, flash quad.
- **Accent** — sparks, shards, streaks that sell speed and material.
- **Contact** — ground ring, splash, scorch, dust at the landing point.
- **Ambient** — smoke, glow halo, drifting residue for embers.

One role per carrier. If accent particles are also trying to be the core,
split them; if ambient smoke covers the contact point during contact beat,
delay or thin it. Colour is assigned per role from the palette roles in
`cocosair-game-graphics`, and never carries meaning alone: danger and
heal must differ in shape or motion too.

## Phase-sheet review

Verify timing with images, not by watching once at full speed:

1. Fix seed, camera, viewport, DPR. Drive the effect from the logic
   timeline (fixed ticks), not wall-clock.
2. Capture a labelled sheet: one frame per beat boundary plus the peak,
   and consecutive frames around contact where change is fastest.
3. Judge each frame: silhouette, focal point, what is occluded, whether
   contact reads without the numbers.
4. Keep a negative control: a deliberately wrong variant (flat halo,
   contact before release, embers that never clear) must visibly fail the
   same sheet. If it passes, the sheet is not checking anything.

Stateful particle systems cannot be seeked to a tick; reset and replay
fixed ticks to reach each capture. Scalar tracks can be sampled directly.
That distinction, and the engine-side review recipe, live in
`cocosair-rendering`; a repeated layer structure may also be described
with the engine's AirVfxSpec authoring format where available — note it
is a source-tree tool, not an installed SDK format, and its seed does not
make native particle replay deterministic.
