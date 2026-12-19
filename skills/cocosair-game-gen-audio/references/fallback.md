# Audio fallback: WebAudio synthesis that keeps the game moving

Trigger conditions: `ELEVENLABS_API_KEY` probes `MISSING`, quota exhausted,
provider down, generation failing intake. Route here without blocking:
synthesize the cue, mark it `replace: true`, keep the game playable and
feedback-complete.

## Synthesis recipes (oscillator + envelope)

A tiny helper — oscillator, gain envelope, optional filter — covers most
gameplay cues. Create/resume the `AudioContext` inside the first user gesture,
same unlock rule as generated audio; synthesis does not bypass autoplay
policy.

- **UI click / tap**: short square or triangle blip, 600–900 Hz, 0.03–0.06 s,
  fast decay. Pitch up slightly for confirm, down for cancel/back.
- **Pickup / reward**: two-note rising arpeggio (e.g. sine at 880 -> 1320 Hz),
  each 0.08 s with overlap; a sparkle variant adds a quiet octave-up note.
- **Hit / damage**: sawtooth or noise burst through a lowpass filter,
  150 -> 60 Hz pitch drop over 0.15 s; noise buffer for crunch.
- **Jump / whoosh**: sine sweep up (300 -> 700 Hz, 0.18 s) or filtered noise
  sweep; reverse the sweep for fall/land thud (sine 120 -> 50 Hz).
- **Fail / game over**: descending three notes, triangle wave, slower
  envelopes; keep it short — players hear it at their worst moment.
- **Ambience bed**: looped filtered noise at very low gain with slow LFO on
  filter frequency (wind/room tone); generated ambience replaces it later.
- **Music placeholder**: a simple scheduled chord loop (oscillator pads or
  plucks on a fixed progression) at low volume, or silence with ambience —
  a bad fake melody is worse than a quiet bed. Mark clearly for replacement.
- **Voice placeholder**: no fake voice. Use a soft blip per line plus on-screen
  text; the script and timing are already in the manifest for generation.

Keep a per-cue recipe table in code keyed by the same ids the manifest uses
(`sfx-pickup-coin`, …) so generated files later replace recipes 1:1.

## Mixing discipline for synthesized cues

- Same class targets as generated audio: voice/text cues clearest, critical
  SFX next, music/ambience floor. Synthesized does not mean louder.
- Cap simultaneous voices and add tiny random pitch variation (±3%) on
  repeated SFX so rapid fire does not machine-gun one identical sample.
- Master gain node with the game's music/SFX toggles honoured — fallback
  audio obeys the same settings UI as `AudioService` channels.

## Marking and replacement

- Manifest entry: `"provider": "fallback"`, `"replace": true`, original brief
  (and script for voice), recipe summary.
- Cue ids are final names from day one; replacement swaps the implementation
  behind the id (register the file with `AudioService.load(id, url)`), never
  renames call sites.
- Before a `polished`/release claim, list `replace: true` entries: generate,
  deliberately keep as synthesized art (update manifest — chiptune-style
  synthesis is a legitimate final choice when chosen, not defaulted into), or
  disclose.
- Replacement runs the full pipeline — brief, listen-in-context checklist,
  loop seam, mix against siblings — before `replace` flips to `false`.

## Honesty rule

Reports label synthesized audio as fallback pending generation. A responsive
blip proves the feedback loop works; it does not prove final audio quality.
