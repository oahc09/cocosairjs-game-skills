<!--
Style recipe template. Copy this file, rename it <name>.recipe.md, and
fill every <...> placeholder. Delete these comments as you go, or keep
them; they are filling guidance, not part of the spec.

Tier rules (see ../../references/style-recipe.md):
- polished: all nine slots filled, before visual code.
- playable: Color-Grade / Light / Composition / Motion filled in full;
  the other five slots at least one honest line each.
- prototype: do not copy this template; declare the skip and its reason
  in the project record instead.

Every parameter needs a unit and a provenance grade:
measured / derived / estimated / tuned / artistic.
-->

# Style recipe: <name>

## 1. Identity

| Field | Value |
|---|---|
| id | <kebab-case-id> |
| Name | <human-readable name> |
| Version | <0.1> |
| Tier | <polished / playable> |
| Applies to | <screens, states, moods this recipe governs> |
| Source | <original, or: adapted from <reference>; technique migrated: <what>; assets/names/text: original> |
| Owner | <who may amend this spec> |

<!-- Bump the version on every spec change. Code follows the spec,
     never the other way round. -->

## 2. Mechanism facets

<!-- Mechanism words only: material / light / movement / camera / mood /
     scale / colour. No story words, theme names or genre labels.
     At most 3 retrieval candidates; record what was taken from each. -->

| Facet | Tags |
|---|---|
| material | <e.g. matte dark, emissive trim> |
| light | <e.g. low-key, single rim> |
| movement | <e.g. snappy overshoot, quiet idle> |
| camera | <e.g. fixed, slight tilt> |
| mood | <e.g. electric, calm> |
| scale | <e.g. compact arena, subject small in frame> |
| colour | <e.g. complementary pair on near-black> |

Retrieval candidates (max 3): <candidate 1 — technique taken>;
<candidate 2 — technique taken>; <candidate 3 — technique taken>.

## 3. Construction: the nine slots

<!-- One table per slot. Keep = invariant adaptation must not break.
     Change = deliberate difference from reference / previous version.
     A slot that does not apply (Audio especially) is written as
     "n/a — <reason>", never left blank. -->

### Slot 1 — Material

| Parameter | Value | Unit | Provenance | Keep | Change |
|---|---|---|---|---|---|
| Subject surface class | <matte / glossy / emissive / ...> | — | <grade> | <invariant> | <difference> |
| Background surface class | <...> | — | <grade> | | |
| Roughness range, subject | <0.0–1.0> | ratio | <grade> | | |
| Emissive strength, accents | <x> | x Bloom threshold | <grade> | | |
| Texture source | <procedural / atlas / files> | — | <grade> | | |

### Slot 2 — Light

| Parameter | Value | Unit | Provenance | Keep | Change |
|---|---|---|---|---|---|
| Key direction | <azimuth / elevation> | degrees | <grade> | <invariant> | <difference> |
| Key:fill ratio | <x:1> | ratio | <grade> | | |
| Fill source | <sky term / ambient / local lights> | — | <grade> | | |
| Shadow casters / receivers | <who / who> | — | <grade> | | |
| Foreground / midground / background values | <normalized luminance bands> | ratio | <grade> | | |
| Fog or value-layer fake | <type, start/end or density, colour token> | world units | <grade> | | |
| Rim / volumetric mechanism | <mechanism or none> | — | <grade> | | |
| Night / alternate mood variant | <ratio + source, or n/a> | ratio | <grade> | | |

### Slot 3 — Color-Grade

| Parameter | Value | Unit | Provenance | Keep | Change |
|---|---|---|---|---|---|
| Dominant token | <#RRGGBB> | hex, <%> of frame | <grade> | <invariant> | <difference> |
| Supporting token(s) | <#RRGGBB> | hex, <%> of frame | <grade> | | |
| Accent token | <#RRGGBB> | hex, <%> of frame max | <grade> | | |
| Reserved token (danger / selected) | <#RRGGBB or none> | hex | <grade> | | |
| Exposure | <value> | EV | <grade> | | |
| Tone curve | <ACES / Reinhard / none> | — | <grade> | | |
| Bloom threshold | <value> | linear radiance | <grade> | | |
| Grade order | exposure → tone curve → Bloom threshold → palette | — | — | | |

### Slot 4 — Composition

| Parameter | Value | Unit | Provenance | Keep | Change |
|---|---|---|---|---|---|
| Player projected size | <height x width, near/centre/far> | % frame height/width, px | <grade> | <invariant> | <difference> |
| Collectible / hazard projected size | <height bands> | % frame height, px | <grade> | | |
| Foreground share / clear corridor | <x / central x> | % frame | <grade> | | |
| Background flat-region / dominant-colour cap | <x / x max> | % frame pixels | <grade> | | |
| Margins / negative space | <where, how much> | % of frame | <grade> | | |
| UI occlusion share | <x max> | % of frame | <grade> | | |
| Eye path | <first → second → third landing> | — | <grade> | | |
| Smallest viewport rule | <what changes> | — | <grade> | | |
| Largest viewport rule | <what changes> | — | <grade> | | |

### Slot 5 — Camera

| Parameter | Value | Unit | Provenance | Keep | Change |
|---|---|---|---|---|---|
| Field of view | <x> | degrees | <grade> | <invariant> | <difference> |
| Position / height / tilt per state | <table or values> | world units / degrees | <grade> | | |
| Camera-to-subject distance | <x> | world units | <grade> | | |
| Derived subject height | <formula result> | px at <viewport> | derived | | |
| Focus distance | <x> | world units | <grade> | | |
| Depth of field | <aperture / EV, or off> | — | <grade> | | |
| Fallback framing, optional pass off | <what must still hold> | — | <grade> | | |
| Shake amplitude cap | <x> | % of frame width | <grade> | | |

### Slot 6 — Motion

<!-- Keep the easing primitive set small: three or four, named once,
     reused everywhere. -->

Easing primitives: <name 1>, <name 2>, <name 3>.

| Parameter | Value | Unit | Provenance | Keep | Change |
|---|---|---|---|---|---|
| Signal event duration | <x> | ms | <grade> | <invariant> | <difference> |
| Anticipation / action / settle | <x / x / x> | ms | <grade> | | |
| Idle period and amplitude | <x ms, x> | ms, % of signal amplitude | <grade> | | |
| Overshoot | <x or none> | scale factor | <grade> | | |
| Exact-frame moments | <contact / beat frames> | frame @ <fps> | <grade> | | |

### Slot 7 — Audio

<!-- Or: n/a — <reason>. Blank is unfinished; n/a is a decision. -->

| Parameter | Value | Unit | Provenance | Keep | Change |
|---|---|---|---|---|---|
| Events carrying sound | <list, shared with visual ledger> | — | <grade> | <invariant> | <difference> |
| Sync tolerance | <±x> | ms | <grade> | | |
| Loudness hierarchy | <signal > ambience > idle, by how much> | dB | <grade> | | |
| Ducking | <x or none> | dB | <grade> | | |

### Slot 8 — Interaction

| Parameter | Value | Unit | Provenance | Keep | Change |
|---|---|---|---|---|---|
| Press feedback budget | <x max> | ms to visible response | <grade> | <invariant> | <difference> |
| Minimum hit target | <x> | px | <grade> | | |
| Text contrast floor | <x:1 min> | ratio | <grade> | | |
| State channels | <which channel carries danger / selected / locked / ready> | — | <grade> | | |

### Slot 9 — Performance

| Parameter | Value | Unit | Provenance | Keep | Change |
|---|---|---|---|---|---|
| Draw calls | <x max> | calls / frame | <grade> | <invariant> | <difference> |
| Triangles | <x max> | tris / frame | <grade> | | |
| Texture memory | <x max> | MB | <grade> | | |
| Post-process passes | <x max> | passes | <grade> | | |
| Frame time, target device | <x max> | ms | <grade> | | |
| Degradation ladder | <1st off → 2nd off → last off> | — | <grade> | | |
| Evidence boundary | <what headless does not prove here> | — | — | | |

## 4. Preview frames

<!-- Fixed camera, seed, state, viewport, DPR. Stored at the same
     version as the source. Re-capture on every spec version bump. -->

| Frame | State | Viewport / DPR | Seed | Camera | Build / recipe version | File |
|---|---|---|---|---|---|---|
| <menu / idle> | <...> | <WxH @dpr> | <seed> | <slot 5 row> | <build> / <version> | <path> |
| <core gameplay, peak activity> | <...> | <WxH @dpr> | <seed> | <...> | <...> | <path> |
| <alternate mood: night / boss / result> | <...> | <WxH @dpr> | <seed> | <...> | <...> | <path> |
| <smallest target viewport> | <...> | <WxH @dpr> | <seed> | <...> | <...> | <path> |

## 5. Review: check, bypass, scorecard

### Check / bypass per key mechanism

<!-- Two or three mechanisms the look stands on. Check = measurable
     proxy + pass threshold, defined before building. Bypass = same
     frame, only that mechanism off; if it reads the same, the
     mechanism earns nothing. -->

| Mechanism | Check (proxy + threshold) | Bypass frame | Bypass result | Verdict |
|---|---|---|---|---|
| <mechanism 1> | <e.g. accent <= 5% of pixels> | <path> | <what collapsed / did not> | <keep / fix / cut> |
| <mechanism 2> | <...> | <path> | <...> | <...> |
| <mechanism 3> | <...> | <path> | <...> | <...> |

### Recipe fulfilment (before scoring)

- [ ] Every slot number matches the preview frames, or the spec was
      amended first and the version bumped.
- [ ] All check thresholds pass; bypass verdicts recorded.
- [ ] Preview frames are the same version as the source.

### Scorecard record

<!-- Polished: every dimension >= 4.5, no averaging. Playable: every
     dimension >= 3.5, no red line. One evidence sentence per score. -->

```text
Shot: <state, viewport, DPR, seed, time-of-day>  Build: <commit or file>  Recipe: <id> v<version>
Composition <x.x> — <visible evidence; name the remaining gap if 4.5>
Light       <x.x> — <evidence>
Material    <x.x> — <evidence>
Colour      <x.x> — <evidence>
UI          <x.x> — <evidence>
Motion      <x.x> — <evidence>
Largest gap: <dimension>. Next change: <slot + expected visible effect>.
Stall check: <rounds without improvement on this dimension; if 2, stop
and report bottleneck: spec problem / mechanism problem / prior ceiling>
```
