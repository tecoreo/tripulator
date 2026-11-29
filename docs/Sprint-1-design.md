# Tripulator Sprint-1 design

Binding inputs: `docs/sprint-plan.md`, `docs/concept-brief.md`, `docs/Sprint-1-goal-prompt.md`. This document is the parseable design those inputs asked for. Stack base is local branch `Sprint-1`. There is no `origin`.

## Context and locked scope

Local static lab. Vite `base: './'`. One 1920×1080 buffer, pixel ratio 1, antialias, `preserveDrawingBuffer`. Five modes in order tunnel, landscape, crystals, geometry, abstract. 42 seconds each. One-second abstract overlay. Scene index changes at 0.5 seconds. lil-gui is the only on-screen text when served. `file://` shows how to use `start_this_baby.bat`.

## State and loops

`params.js` is the only tunable state. `sequence.js` exports `modeIndex` and `transitionState`. Live clock is clamped real delta. `src/record.js` owns `runRecordLoop` (render, then step, then advance by 1/60) and creates the canvas-record `Recorder` on first use. No `requestAnimationFrame` in that loop. `start({ initOnly: true })`. WebCodecs encoder when `VideoEncoder` exists, else `H264MP4Encoder`. Never `FFmpegEncoder`. `canvas-record` pinned at 6.0.1. About 16 Mbps.

## Key Decisions

- Pure sequence functions so Node tests the selector the app calls.
- Record loop is its own async function with no animation frame.
- Built-in polyhedra and opacity crossfade. No cross-topology morph targets.
- One `InstancedMesh` allocated at 256. Density only changes `count`.
- FlyControls with `dragToLook` and `autoForward` false. KeyR is record, not climb.
- Fullscreen on the first gesture and again after four idle seconds. The stage element parents the GUI.

## Open Questions

None. Locked choices stand.

## PR Plan

### PR 1: Scaffold the 1080p lab shell

- Files/components affected: package.json, vite.config.js, index.html, src/main.js, src/params.js, src/menu.js, src/sequence.js
- Dependencies: None
- Description: Vite `base: './'`. Renderer 1920×1080, pixel ratio 1, preserveDrawingBuffer, antialias. params defaults. lil-gui. modeIndex pure. Build writes dist/index.html.

### PR 2: Slit-scan tunnel

- Files/components affected: src/modes/tunnel.js, src/main.js
- Dependencies: PR 1
- Description: Fullscreen streak tunnel from the shared palette and flow uniform. No bloom.

### PR 3: Free flight

- Files/components affected: src/flight.js, src/main.js
- Dependencies: PR 1
- Description: FlyControls, dragToLook true, autoForward false, low roll speed. Flow is not camera speed.

### PR 4: Sequencer and abstract light

- Files/components affected: src/modes/abstract.js, src/sequence.js, src/main.js
- Dependencies: PR 1, PR 2
- Description: 42 second cycle and transitionState. Abstract is a mode and the overlay. No second 3D scene render.

### PR 5: Dense geometry and corridor

- Files/components affected: src/modes/geometry.js, src/main.js
- Dependencies: PR 1, PR 3
- Description: InstancedMesh max 256, default count 48. Procedural faces. Corridor sub-mode is one inverted checker box plus the same instances.

### PR 6: MP4 record

- Files/components affected: src/record.js, src/main.js, src/menu.js
- Dependencies: PR 1
- Description: Dynamic import on first R. canvas-record 6.0.1. initOnly, render then step, 60 fps, 16 Mbps, MP4. No FFmpegEncoder.

### PR 7: False-color landscape

- Files/components affected: src/modes/landscape.js, src/main.js
- Dependencies: PR 3, PR 4
- Description: Displaced plane, false color from height, shared palette. No heightmap file.

### PR 8: Crystalline forms

- Files/components affected: src/modes/crystals.js, src/main.js
- Dependencies: PR 3, PR 4
- Description: Built-in polyhedra and a two-tetra star. Opacity crossfade and normal displacement.

### PR 9: Idle fullscreen and tunnel polish

- Files/components affected: src/main.js, src/menu.js, src/modes/tunnel.js
- Dependencies: PR 2, PR 4, PR 5, PR 6, PR 7, PR 8
- Description: Gesture fullscreen, four-second idle hides the menu and retries. Tunnel remains one shader.
