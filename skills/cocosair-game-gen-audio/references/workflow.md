# Generated audio workflow: brief, budgets, adapter contract

## The pipeline

`brief -> generate -> inspect -> convert -> integrate -> verify`

1. **Brief** — use class, duration, loop requirement, loudness class, exact
   line text for voice.
2. **Generate** — through the provider adapter; record files,
   seed/parameters if exposed, date, license/voice terms.
3. **Inspect** — listen to the whole clip and the loop seam; compare loudness
   against siblings. Waveform-only review misses clicks and wrong takes.
4. **Convert** — trim heads/tails, fix the loop (trim/crossfade), normalize
   to the class target, resample to the project rate, encode within budget.
5. **Integrate** — register on `AudioService` under a stable id; wire the
   trigger (gameplay timing stays with `cocosair-gameplay`).
6. **Verify** — in game, after a real user gesture, at mix levels: BGM under
   SFX under voice, loop seam inaudible over several cycles.

## Adapter contract

- **Input**: brief text (plus exact script for voice, optional reference
  audio), declared parameters (use class, duration, loop, format needs).
- **Output**: audio files plus metadata — provider, date, seed/parameters if
  exposed, license terms including voice-use rights where relevant.
- **Not specified here**: endpoints, parameter names, model/voice names,
  pricing. Those follow the provider's official documentation; anything
  recalled from memory is `UNVERIFIED` until a real run proves it.

Swapping providers changes only the generate step. Briefs, loop/format rules,
mix baseline, and manifests stay identical.

## Credentials

- Environment variable: `ELEVENLABS_API_KEY`.
- Probe with `node scripts/probe-asset-credentials.mjs` (repo root); it prints
  `ELEVENLABS_API_KEY=SET` or `=MISSING` and nothing else.
- The value never enters the repository, browser code, build output, or logs.
  Generation is tool-side; the game ships only audio files.
- `MISSING` is normal, not an error: WebAudio fallback, `replace: true`.

## Brief template

```text
Use class:     SFX / music / ambience / voice
Subject:       <sound, mood, instrumentation or voice character>
Duration:      <target seconds; loop: seamless / one-shot>
Script:        <exact line text for voice; pronunciation notes>
Loudness:      <class target from mix baseline>
Format:        <project sample rate; mono/stereo; byte budget>
Style anchors: <reference clip, sibling ids this must sit beside>
Exclusions:    <no vocals in BGM, no reverb tail, no intro count-in, …>
```

## Budgets (starting points)

| Use class | Duration | Channels | Size guide |
|---|---|---|---|
| UI / pickup SFX | 0.05–0.5 s | mono | a few KB–tens of KB |
| Impact / event SFX | 0.2–2 s | mono | tens of KB |
| Voice line | as scripted | mono | ~10–20 KB/s compressed |
| Ambience loop | 20–60 s | stereo | ≤1–2 MB |
| Music loop | 30–120 s | stereo | ≤2–4 MB |

Audio dominates Web download size; set a total audio budget in
`GAME_NOTES.md` and spend it on what players hear most.

## Mix baseline

Relative class targets, set once per project and applied at conversion:

| Class | Relative level | Notes |
|---|---|---|
| Voice | loudest, reference 0 | intelligibility wins every conflict |
| Critical SFX (hit, fail, reward) | just under voice | must cut through music |
| Music | clearly under SFX | duck or lower during voice if needed |
| Ambience | floor | felt more than heard; never masks cues |

Normalize clips to class target at conversion; balance in game only via
channel volumes (`setBgmVolume`, per-fire SFX volume). Per-clip volume hacks
at call sites mean the clip missed its class target — fix the clip.

## Manifest entry

```json
{
  "id": "sfx-pickup-coin",
  "kind": "gen-audio",
  "provider": "<provider name or fallback>",
  "brief": "<brief text or path>",
  "script": null,
  "seedParams": "<as exposed by provider, or null>",
  "generated": "2026-12-12",
  "license": "<terms as stated by provider>",
  "file": "assets/audio/sfx-pickup-coin.ogg",
  "loop": null,
  "classVolume": 0.9,
  "check": "pass: no head silence, level matches siblings, heard in scene",
  "replace": false
}
```

For loops, `loop` records start/end points. No entry, no ship — especially
for voice, where rights terms are part of the asset.
