# Audio intake checklist and AudioService routing

Generated audio is integrated only after it has been *heard* in context.
File metadata and waveforms support the verdict; ears deliver it.

## Clip quality

- [ ] Whole clip listened to: right subject/take, no artifacts, no unbriefed
      vocals/music bed/count-in, voice line matches the script exactly.
- [ ] No leading silence on SFX/voice (reads as input lag); tail decays
      naturally, not hard-cut.
- [ ] No clipped peaks; loudness matches the class target and sits correctly
      beside sibling clips played back-to-back.
- [ ] Duration and byte size within the brief budget; sample rate equals the
      project rate; mono/stereo per use class.

## Loop integrity (music, ambience)

- [ ] Seam played at full volume for at least three cycles: no click, level
      step, tempo stumble, or harmonic jump.
- [ ] Loop points recorded in the manifest; converted file loops as shipped,
      not via runtime trimming tricks.
- [ ] Repetition fatigue judged honestly: a 15 s loop with a catchy hook
      becomes an irritant by minute three — lengthen or simplify.

## Integration route

Playback machinery is `cocosair-audio-video`'s `AudioService`
(`new AudioService(scene, { maxSfxVoices? })`):

- `load(id, url)` registers a clip under a stable id (re-registering an id
  overwrites the reference — use that deliberately for replacement, not by
  accident).
- `playBgm(id, loop = true)` starts/resumes the music channel and pauses
  others; `pauseBgm()` preserves the head, `resumeBgm()` continues from it,
  `stopBgm()` zeroes it. `setBgmVolume(v)` (0–1) applies to current and
  future BGM. `setMusicEnabled` / `setSfxEnabled` are independent switches.
- `playSfx(id, volume = 1)` fires a one-shot under the voice cap
  (`maxSfxVoices`, default 5); overflow is dropped and counted in
  `sfxDropped` — if gameplay-critical sounds vanish in busy moments, check
  that counter before blaming the clip.
- `dispose()` releases channels and clips at scene teardown.

## Autoplay unlock and timing

- [ ] First audible play happens inside a real user gesture (tap/click/key).
      Page-load autoplay is blocked by the browser; design a start interaction
      and begin BGM there. Timers and fake gestures do not unlock.
- [ ] Playback verified by `bgmState()` — `currentTime` actually advancing —
      not by a `playing` flag or by "no error was thrown".
- [ ] SFX timing checked against the action: sound starts the same frame as
      the visual feedback; late audio feels like lag even when logic is fast.
- [ ] Pause/resume and music/SFX toggles exercised once in the real build;
      BGM resumes from the preserved head, not from zero, unless stopped.

## Fail handling

Fixable at conversion (trim, loop crossfade, normalize, resample): fix once,
re-listen. Wrong take/style/voice identity: regenerate with a corrected
brief. Provider unavailable: WebAudio fallback marked `replace: true`.
Silence where a cue belongs is a gameplay bug, not an audio preference —
never ship a missing cue because generation is pending.
