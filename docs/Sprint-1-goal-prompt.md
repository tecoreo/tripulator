# Sprint-1 goal prompt

Paste this whole file as the `/goal` objective.

## Objective

Ship Tripulator on local branch `Sprint-1` as a local static visual laboratory that matches the locked Sprint-1 plan. Done means `npm run build` writes `dist/index.html`, `start_this_baby.bat` can serve that folder, and the smoke checks at the bottom pass with evidence. Do not push. There is no `.sprint/remote.json`.

Read and follow, in this order:

- `docs/sprint-plan.md` (binding implementation plan)
- `docs/concept-brief.md` (locked product)
- `docs/Sprint-1-design-prompt.md` (how the design doc must be shaped)

Do not follow `docs/archive/`. Do not reopen rejected scope.

## How this goal is allowed to run

Implementation goes through a design document, then `/execute-plan`. Do not hand-build the app in the goal loop before that design exists.

1. If no design doc with a parseable `## PR Plan` exists yet, stop coding and ask the user to run `/design` on `docs/Sprint-1-design-prompt.md`.
2. After the user accepts the design, implementation is `/execute-plan` on that design doc with `--no-graphite`.
3. `/execute-plan` leaves work on `execute-plan/...` branches and tries `git fetch origin main`. This repo has no `origin`. The stack base is local `Sprint-1`. If the skill errors on `origin/main`, use local `Sprint-1` as the base and do not invent a GitHub remote.
4. When the stack tip exists, merge or cherry-pick it onto `Sprint-1` and check out `Sprint-1`. Phase 3 is not done while the lab only exists on a stack branch.
5. Then run the smoke checks from `Sprint-1` and keep the evidence.

Ask the user only for the decision points listed below. Every other choice is already locked.

## Locked product

Local static browser lab. No backend. Vendored npm deps, no network at runtime. Picture stays free of text except the lil-gui menu. No film titles in UI, code comments, or commit messages. No audio. No timeline. No bloom or EffectComposer. No mobile controls. No FFmpeg encoder.

Five modes, in this cycle order, 42 seconds each: tunnel, landscape, crystals, geometry, abstract. Launch on the tunnel, sliders at mid-range, density 48, menu open, lock off. **L** locks. **1–5** jump. A one-second abstract overlay covers a mode swap. The scene swaps at 0.5 s. Do not render two 3D scenes to crossfade.

Drawing buffer is 1920×1080, pixel ratio 1, CSS-scaled. `preserveDrawingBuffer: true` from renderer creation. Antialias on. FOV 70. Black background.

Live sim uses `clock.getDelta()` clamped to 50 ms. Recording does not use `requestAnimationFrame`. Record loop: render, then `await recorder.step()`, then advance sim and flight by 1/60. `start({ initOnly: true })`. `duration: Infinity`, 60 fps, MP4, about 16 Mbps, in-browser download. Dynamic-import the recorder on the first **R**. Pass `renderer.getContext()`. Force `WebCodecsEncoder` when `VideoEncoder` exists, else canvas-record’s `H264MP4Encoder`. Never construct `FFmpegEncoder`. Pin `canvas-record@6.0.1`. Node 22 is fine. Ignore the package’s Node 26 engines warning.

FlyControls, `dragToLook: true`, `autoForward: false`, roll speed low. Scene flow is a separate uniform from camera speed. Replace FlyControls only if a real run shows it fighting the menu, and ask before replacing it.

`InstancedMesh` allocated at 256 once. Default `count` 48. The density slider only lowers `count`.

Crystals use built-in polyhedra plus a star of two tetras. Morph is opacity crossfade plus normal displacement. Dense-mode morph is a vertex twist. Face patterns are procedural from object-space position (`step` edges, nested squares, stars, hash-grid blocks, checker, neon). Corridor sub-mode is an inverted checker box plus instances on the walls, not a second renderer.

Landscape is a 200×200 plane displaced by an in-shader hash fractal. False color from height and slope, using the tunnel palette. No heightmap file.

Opacity is per material group times a master. **[** **]** change the master. **Tab** cycles groups the current mode has.

Fullscreen: first pointer or key requests it on the stage. Four seconds of idle hides the menu and tries again. A rejection leaves the lab windowed. lil-gui’s container is the fullscreen element.

`params.js` is the only tunable state. Modes read it. Menu and Randomize write it.

## File map

```
index.html
src/main.js
src/params.js
src/sequence.js      modeIndex(elapsedSeconds, locked, lockedIndex)
src/menu.js
src/flight.js
src/record.js
src/modes/tunnel.js
src/modes/abstract.js
src/modes/geometry.js
src/modes/landscape.js
src/modes/crystals.js
```

Shaders are strings in the mode file. No mode base class. No shader include system. The bat stays a Python static server of `dist/`. Do not teach it to run Vite. Vite `base` is `'./'`.

Build order when implementing by hand is only a fallback if execute-plan cannot run: scaffold, params and menu, tunnel, flight, sequencer and abstract, geometry, record, landscape, crystals, idle fullscreen, tunnel polish.

## Assumptions you must challenge before coding them

Surface these in a short note, then use the locked answer unless a smoke test disproves it.

- Idle-only fullscreen on a cold load. Locked answer: it is rejected by the browser. Gesture first.
- Shared morph targets between a tetra and a cube. Locked answer: no. Different topologies.
- `requestAnimationFrame` while recording. Locked answer: the record loop owns the frame.
- Pulling `@ffmpeg/ffmpeg` into the record path. Locked answer: never call it. After the build, confirm `dist/` does not request an ffmpeg core URL.
- A second live resolution or a post stack. Locked answer: one 1080p buffer, streaks inside the shaders.

If one of those locked answers is wrong in practice, stop and ask. Do not silently swap in WebGPU, bloom, a custom camera, or a streaming file writer.

## Decision points that require the user

Ask, with lettered options and the recommendation in the option title, only if:

- FlyControls is unusable with the menu after `dragToLook` and a low roll speed.
- A Chromium recording is not 1920×1080 H.264 at 60 fps after one fix of the render-then-step loop.
- The built app fetches the network while recording or on load.

Otherwise proceed.

## Verification before the goal can complete

Run these yourself. Paste the command output or say what you could not run.

1. `npm run build` exits 0 and `dist/index.html` exists.
2. From `Sprint-1`, `git branch --show-current` prints `Sprint-1` and the lab source is in that commit, not only on an `execute-plan/` branch.
3. `node` can import or evaluate `modeIndex`: at 0 s and unlocked it is tunnel (index 0); at 42 s it is landscape; at 84 s crystals; at 126 s geometry; at 168 s abstract; at 210 s tunnel again; when locked, the locked index is returned at every time.
4. Serve `dist` (the bat, or `py -3 -m http.server` bound to 127.0.0.1) and open it in a browser. Confirm the tunnel is moving, **M** toggles the menu, a 3D mode accepts WASD, and the mouse does not spin the camera until dragged.
5. In Chromium, press **R**, wait a few seconds, press **R** again. The download is an MP4. Check with ffprobe or the player that it is 1920×1080 and 60 fps. No await may sit between `render` and `step`.
6. Search `dist/` for `ffmpeg-core` or an unpkg ffmpeg URL. There should be no runtime fetch of one.
7. The picture has no text. The menu is the only text.

A failed check means the goal is not done. Fix the cause. Do not mark the goal complete on a description of what the code intends to do.
