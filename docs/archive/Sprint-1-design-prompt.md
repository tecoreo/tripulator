# Sprint-1 design prompt

Paste this whole file as the `/design` description.

## What to design

A design document for implementing Tripulator Sprint-1. The product and the engineering choices are already locked. The document exists so `/execute-plan` can implement them without inventing a second architecture.

Read first, and treat as binding:

- `docs/sprint-plan.md`
- `docs/concept-brief.md`
- `docs/Sprint-1-goal-prompt.md`

Do not read `docs/archive/` for requirements. Do not expand scope. Do not add audio, bloom, a timeline, a custom renderer, FFmpeg, a second muxer, per-instance opacity, a heightmap asset, localStorage presets, or film titles in the UI or comments.

Write the design so an implementer can build it and a reviewer can reject deviations. Prefer the simplest pattern already named in the sprint plan.

## Self-critique before you freeze the doc

Attack the draft yourself. Write the answers into the doc, not into a side conversation.

- Where could a mode swap draw two full 3D scenes? Force the one-second abstract overlay and the 0.5 s scene swap.
- Where could recording use `requestAnimationFrame` or encode a frame before `render`? Force `start({ initOnly: true })` and render-then-`step()` with no await between them.
- Where could fullscreen be called with no user gesture? Force the first pointer or key, then the idle retry.
- Where could crystals become morph targets across different geometries? Force built-in polyhedra, opacity crossfade, and normal displacement.
- Where could density allocate a new `InstancedMesh`? Force one mesh of 256 and a `count` slider.
- Where could the recorder load `@ffmpeg/ffmpeg`? Force WebCodecs, then `H264MP4Encoder` only.
- Where could a “small abstraction” grow a mode base class or a shader preprocessor? Forbid both.
- What fails if `origin` does not exist? The stack base is local branch `Sprint-1`. Say that in the PR plan notes.

If a critique finds a real hole in the locked plan, name it under Open Questions and stop for the user. Do not invent a replacement architecture in the same sentence.

## Required design-doc sections

- Context and locked scope
- File map and who owns state (`params.js` is the only tunable state)
- Render loop, live clock versus record clock
- Mode contract (`enter`, `exit`, `update(dt)`) and the sequencer function `modeIndex`
- Each mode: what is drawn, which uniforms it reads, what it explicitly does not draw
- Input and the menu, including the stage element that owns fullscreen
- Recording sequence, encoder choice, bitrate, and the memory limit of an in-browser MP4
- Build, `base: './'`, and `start_this_baby.bat`
- Key Decisions, each with a one-line rationale
- Risks and the single mitigation already chosen
- Open Questions, empty unless a locked choice is actually blocked
- PR Plan, in the exact shape below

## PR Plan shape

`/execute-plan` parses `### PR N:` headings and these bullets. Use this DAG. Change it only if a dependency is mechanically wrong, and say why.

### PR 1: Scaffold the 1080p lab shell

- Files/components affected: package.json, vite.config.js, index.html, src/main.js, src/params.js, src/menu.js, src/sequence.js
- Dependencies: None
- Description: Vite project with `base: './'`. One WebGLRenderer at 1920×1080, pixel ratio 1, `preserveDrawingBuffer: true`, antialias on. Black stage div that will hold the canvas and lil-gui. `params.js` holds the mid-range defaults, the four palette colors, density 48, flow, morph, master opacity, seed, lock, mode, and the corridor flag. lil-gui writes that object. Window keys for M, L, 1–5, brackets, and Tab do nothing visible beyond menu, lock, and opacity until later PRs. `modeIndex(elapsedSeconds, locked, lockedIndex)` is a pure function. `npm run build` produces `dist/index.html`. No mode visuals yet beyond a clear.

### PR 2: Slit-scan tunnel

- Files/components affected: src/modes/tunnel.js, src/main.js
- Dependencies: PR 1
- Description: Fullscreen quad and one ShaderMaterial. Angular repeat, vanishing point, streaking palette from the four colors, flow uniform drives time. This is the quality bar. No bloom. No video texture.

### PR 3: Free flight

- Files/components affected: src/flight.js, src/main.js
- Dependencies: PR 1
- Description: FlyControls on the stage, `dragToLook: true`, `autoForward: false`, low roll speed, `update(dt)` with seconds. Camera speed is not the flow uniform. Fullscreen shader modes keep updating flight state and do not apply it to the quad.

### PR 4: Sequencer and abstract light

- Files/components affected: src/modes/abstract.js, src/sequence.js, src/main.js
- Dependencies: PR 1, PR 2
- Description: Cycle order tunnel, landscape, crystals, geometry, abstract, 42 seconds each. Abstract is a real mode and the overlay shader. On a mode change, show that quad for 1 second and swap the active scene at 0.5 s. Do not render two 3D scenes. Landscape and crystals may be empty placeholders until their PRs, and the sequencer still visits their slots.

### PR 5: Dense geometry and corridor

- Files/components affected: src/modes/geometry.js, src/main.js
- Dependencies: PR 1, PR 3
- Description: One InstancedMesh, max 256, default count 48, dynamic instance matrix. Procedural face pattern from object-space position. Morph uniform twists the shell. Sub-mode flag switches a scattered field and an inverted checker box with instances on the walls. Group opacity uniform times the master.

### PR 6: MP4 record

- Files/components affected: src/record.js, src/main.js, src/menu.js
- Dependencies: PR 1
- Description: Dynamic-import on first R. canvas-record 6.0.1. WebCodecsEncoder when VideoEncoder exists, else H264MP4Encoder. Never FFmpegEncoder. 1920×1080, 60 fps, duration Infinity, about 16 Mbps, in-browser download, fastStart in memory if the encoder forwards muxerOptions. Record loop owns the frame. Menu shows elapsed record seconds. Live loop resumes after stop.

### PR 7: False-color landscape

- Files/components affected: src/modes/landscape.js, src/main.js
- Dependencies: PR 3, PR 4
- Description: 200×200 plane, vertex hash fractal, false color from height and slope using the shared palette. No heightmap file. Flight works. Horizon is the far fog color.

### PR 8: Crystalline forms

- Files/components affected: src/modes/crystals.js, src/main.js
- Dependencies: PR 3, PR 4
- Description: Built-in polyhedra and a two-tetra star above a dark ground disc. Opacity crossfade on the morph clock plus a small normal displacement in one shared shader. They stay readable as solids. No morph targets across different topologies.

### PR 9: Idle fullscreen and tunnel polish

- Files/components affected: src/main.js, src/menu.js, src/modes/tunnel.js
- Dependencies: PR 2, PR 4, PR 5, PR 6, PR 7, PR 8
- Description: First pointer or key calls requestFullscreen on the stage. Four seconds of idle hides lil-gui and tries again. Rejection stays windowed. A polish pass on the tunnel only, still one shader, still no post stack.

## Verification the design must assign

Each PR names the check that proves it, and the last PR names the full smoke list from the goal prompt: build, `modeIndex` values, browser tunnel and flight, Chromium MP4 probed as 1920×1080 at 60 fps, and no ffmpeg core URL in `dist/`.

State that `/execute-plan` must be invoked with `--no-graphite`, that there is no `origin`, and that the finished stack tip has to be merged onto `Sprint-1` before anyone calls the sprint done.

## What not to ask the user

Do not ask about renderer, bundler, camera addon, recording library, bitrate, instance cap, mode order, or mode duration. Those are locked. Ask only if a critique shows a locked choice cannot be implemented as written.
