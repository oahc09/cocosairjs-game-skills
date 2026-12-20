---
name: cocosair-game-gen-audio
description: "Generate and integrate audio for cocosairjs games. Use for SFX, music and voice briefs, AudioService routing, loop checks, and WebAudio fallbacks."
license: MIT
compatibility: "Installed cocosair.js package or cocosairjs source checkout. Browser rendering requires WebGL 2; tooling requires Node.js >=18. Use host-provided tools and the user-authorized workspace."
allowed-tools: Read Edit Write Bash
when_to_use:
  - generate SFX, music, ambience, or voice lines for a game
  - decide format, loop points, and size budget for generated audio
  - set volume layering between BGM, ambience, SFX, and voice
  - route generated audio into BGM/SFX channels with gesture unlock
  - keep building when no audio provider credential or quota is available
owns: [gen-audio-brief, audio-use-classes, loop-format-rules, mix-baseline, gen-audio-manifest, webaudio-fallback]
not_for:
  - generated 3D models and GLB intake -> cocosair-game-gen-3d
  - generated 2D art, textures, icons -> cocosair-game-gen-image
  - AudioService channels, unlock, playback state -> cocosair-audio-video
  - when sounds fire in gameplay and feel timing -> cocosair-gameplay
  - scope tiers, phase order, done judgement -> cocosair-game-director
layer: game-production
metadata:
  author: "oahc09@gmail.com"
  version: "0.3.10"
  last-updated: "2026-12-20"
  description_zh: "cocosairjs 生成式音频资产：SFX/音乐/环境声/语音用途划分、格式与无缝循环规范、音量分层、AudioService 集成路由、manifest 与 WebAudio 合成降级。"
---

# Cocosair generated audio assets

Owns getting generated sound from brief to a checked, levelled clip on the right channel in a cocosairjs game
— or to a synthesized WebAudio stand-in when generation is unavailable. Playback machinery belongs to
`cocosair-audio-video`; when a sound fires belongs to `cocosair-gameplay`. This skill decides what to
generate, in what shape, and whether it may enter.

## Use classes — channel and shape follow the job

| Use | Channel | Shape rules |
|---|---|---|
| SFX (hit, pickup, UI) | SFX one-shots | short, dry, instant attack; no reverb tail baked in unless the space demands it |
| Music (BGM) | BGM, looping | seamless loop point, stable loudness, survives minutes of repetition |
| Ambience (wind, room tone) | BGM-like bed or long loop | seamless, featureless by design, sits under everything |
| Voice (lines, barks) | SFX or dedicated playback | intelligible first; consistent voice identity across lines; no music bed baked in |

A clip generated without a use class comes back too long, too wet, or unloopable. Pick the row first; the
brief inherits its constraints.

## Provider-agnostic workflow

`brief -> generate -> inspect -> convert -> integrate -> verify`, always in that order, whichever provider
sits behind it.

- The provider layer is an **adapter contract**: input is a brief (plus optional reference audio/text and
  parameters), output is files plus metadata. Never invent a provider's endpoint, parameter names, or model
  names. Provider specifics follow that provider's official documentation and are `UNVERIFIED` until actually
  run.
- Probe before planning around a provider: `node scripts/probe-asset-credentials.mjs` prints only `SET` /
  `MISSING` per variable. For audio the credential is the `ELEVENLABS_API_KEY` environment variable.
  Credentials live only in the environment: never committed, never in browser code, never printed in logs —
  not even a prefix.
- Missing key, exhausted quota, or failed generation routes to [fallback](references/fallback.md), marks the
  stand-in for replacement, and never blocks the main line. A game with synthesized blips is playable; a game
  waiting on a voice quota is not.

## Format, loop, and size rules

- **Seamless loops are checked, not assumed**: play the loop boundary at full volume, several times; a click,
  level step, or rhythmic stumble fails the gate. Trim or crossfade at conversion until the seam is inaudible
  — BGM and ambience live or die here.
- **Sample rate and channels**: keep one project rate (44.1 or 48 kHz) across all clips; mono for
  positional/one-shot SFX and voice, stereo only where width is the point (music, ambience). Mixed rates
  invite resampling surprises and inconsistent loudness.
- **Size budget**: compressed delivery format for music/ambience, short clips kept small; set a per-class byte
  budget in the brief and enforce it at intake. Audio is usually the largest part of a Web game's download.
- **Heads and tails**: no leading silence on SFX (it reads as input lag), no clipped peaks anywhere, fades
  instead of hard cuts on loop material.

## Volume layering and mix baseline

Set levels relative to a fixed baseline, not per-clip taste: voice clearest, then gameplay-critical SFX, then
music, then ambience as the floor. Normalize each clip to the class target at conversion, then express
game-side balance through channel volumes (`setBgmVolume`, per-fire SFX volume) so one slider moves a whole
class. If a new clip only works at a wildly different volume than its siblings, the clip is wrong — regenerate
or re-normalize it.

## Intake gate and integration route

Listen before integrating — the checklist in [integration-checklist](references/integration-checklist.md)
covers loop seam, loudness against siblings, silence/clipping, duration, and file size, verified by actual
playback in the game scene, not by waveform alone. Then route through `cocosair-audio-video`'s `AudioService`:
`load(id, url)` registers a clip under an id, `playBgm(id, loop)` / `pauseBgm` / `resumeBgm` / `stopBgm` drive
the music channel, `playSfx(id, volume)` fires one-shots under a voice cap (`maxSfxVoices`, default 5;
overflow drops are counted in `sfxDropped`, not queued).

**Autoplay unlock is a hard constraint**: the first audible play must happen inside a real user gesture
(tap/click/keypress). Design the flow so music starts on the first interaction — a start button, first move —
never on page load, and never fake it with a timer. Verify playback by advancing `currentTime` via
`bgmState()`, not by a `playing` flag alone.

## Asset manifest

Every generated or fallback asset gets a manifest entry: source provider (or `fallback`), the brief (and exact
line text for voice), seed/parameters when exposed, generation date, license terms as stated by the provider,
file path, loop points and class volume, and the intake-check result. No manifest entry, no ship — provenance,
license, and voice rights are unknown. Fallback entries carry `replace: true`.

## Reference map

- [Brief template, use-class budgets, mix baseline](references/workflow.md)
- [Audio intake checklist and AudioService routing](references/integration-checklist.md)
- [WebAudio-synthesized stand-ins when generation is unavailable](references/fallback.md)
