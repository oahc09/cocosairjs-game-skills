# GLB intake checklist and calibration

A generated GLB enters the game only after every row below passes or is
explicitly waived in the manifest with a reason. "It loaded" is not a pass.

## File and structure

- [ ] Format is GLB (binary glTF) or converted to it; external texture/buffer
      files are either embedded or deployed at resolvable relative paths.
- [ ] File size within the brief's download budget; raw generation archived
      separately from the converted shipping file.
- [ ] Extensions used are listed and checked against `getExtensionSupport()`
      from `cocosair-gltf`: `supported` passes; `decoder-required` passes only
      with that decoder deployed and injected (`setDRACODecoder` /
      `setMeshoptDecoder` / `setKTX2Transcoder`) before loading;
      `device-dependent` needs a fallback variant or a waiver.
- [ ] No required extension the engine cannot satisfy — an unknown required
      extension rejects the load outright, it does not degrade.

## Geometry and materials

- [ ] Triangle count within the brief budget (count it; do not trust the
      provider's claim).
- [ ] No stray geometry: display stands, ground discs, backdrop shells,
      duplicate shells inside the model, or a second copy at the origin.
- [ ] Normals sane in render: no inverted faces, no faceting where smooth was
      briefed, no black patches from missing normals.
- [ ] Texture dimensions at or under the ceiling; maps actually referenced
      (orphan 4K maps still cost download); no baked text/logos unless briefed.
- [ ] Material behaviour in engine lighting matches the brief's finish —
      check under the game's real lights, not a neutral viewer.

## Rig and animation (when briefed)

- [ ] Bone count sane for the role; skinning deforms without spikes or
      collapsed joints at clip extremes.
- [ ] Clip list matches the brief (names recorded in the manifest); each clip
      loops or ends as intended via `setAnimationLoop(loop, clipName?)`.
- [ ] Root motion behaviour known: in-place vs travelling, and gameplay
      movement does not fight it.
- [ ] Static models carry no skeleton/clips at all — dead rig data is waste.
- Bind-pose and morph-weight problems route to `cocosair-skinning-morph`;
  this checklist only decides pass/fail.

## Scale, pivot, facing

- [ ] Measured size vs brief size, standing next to a reference primitive of
      known dimensions in a screenshot — eyeballing alone misjudges by 2×.
- [ ] Pivot where gameplay expects it: feet on ground plane for characters,
      grip point for held props, center for rotating objects.
- [ ] Forward direction matches the game convention after calibration;
      up axis is up (a model lying on its back is a failed intake, not a
      rotation to sprinkle at use sites).

## Calibration procedure

1. Load via `cocosair-gltf` (`GLTFLoader.loadAsync(url)` or
   `parseAsync(data, baseUrl?)`), then `asset.instantiate()`; keep the
   instance `root` under a game-owned wrapper node.
2. Scale the wrapper so measured size equals brief size; rotate the wrapper
   so forward matches convention; offset the instance inside the wrapper so
   the pivot lands on the wrapper origin.
3. Record wrapper scale/yaw/offset in the manifest `calibration` field.
4. Screenshot from gameplay camera and one orbit angle, with the reference
   primitive visible; attach paths to the manifest check result.
5. Dispose instances before destroying the shared asset; lifetime rules stay
   with `cocosair-gltf`.

Regenerating the model reuses the recorded calibration first, then re-runs
this checklist — a new generation is a new asset, not a drop-in replacement.

## Fail handling

Over budget or malformed: convert down once (decimate, downscale textures,
strip clips). Still failing: regenerate with a corrected brief, or ship the
primitive fallback marked `replace: true`. Never integrate a failing model
"temporarily" without the manifest mark — temporary assets are the ones that
ship.
