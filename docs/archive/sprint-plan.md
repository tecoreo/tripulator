# Tripulator Sprint-1 — Hardened plan

Branch: `Sprint-1`. Locked brief: `docs/concept-brief.md`. Locked feature set: Phase 1 (shell, 1080p buffer, five modes, sequencer, lil-gui, FlyControls, shared parameters, MP4 record, idle fullscreen).

This plan keeps that scope. It changes the implementation where an assumption does not survive contact with Three.js or the browser.

## Assumptions, attacked

1. **The drawing buffer can stay 1920×1080 at pixel ratio 1.** Required. The reference files are 1920×1080. One buffer means live view and record are the same picture. CSS scales it to the window. A 4K monitor gets an upscale. That is the right trade. Three.js `setSize(1920, 1080, false)` plus a CSS-sized canvas is the usual pattern (`manual/examples/tips-preservedrawingbuffer.html` resizes the buffer to the layout size; we deliberately do not).

2. **Simulation always steps 1/60, including live.** Not required. It was there so recordings would be 60 fps. On a machine that presents at 30 fps, a fixed step tied to `requestAnimationFrame` plays the flight at half speed. Games and the Three.js clock examples use real delta while running, and a fixed delta while exporting. **Change:** live uses `clock.getDelta()` clamped to 50 ms. Record mode steps 1/60 inside its own loop.

3. **`requestAnimationFrame` plus `recorder.step()` produces a 60 fps file.** False if the display is not 60 Hz, and false if a slow frame is skipped. canvas-record’s own README drives `step()` from a timer, and `duration * frameRate` is the playhead (`Recorder.init` sets `deltaTime = 1 / frameRate`). **Change:** while recording, do not use `requestAnimationFrame`. Loop: render, then `await recorder.step()`, then advance the sim by 1/60. `start({ initOnly: true })` so frame 0 is not encoded before the first real render. `duration: Infinity` is safe in v6.0.1 because `frame < Infinity` stays true until `stop()`.

4. **`preserveDrawingBuffer` is optional.** Keep it on. `step()` is async. `getFrame` builds a `VideoFrame` from the canvas. r3f-canvas-record sets `preserveDrawingBuffer: true` for this library. The Three.js tip page shows the same flag when pixels must outlive the render call. The extra copy at 1080p is cheap next to a tunnel shader. Set it once at renderer creation. It cannot be toggled later without a new context.

5. **Vite is required.** Required for this dependency list, not as a lifestyle. Three.js and canvas-record ship as npm modules. `base: './'` so `dist/` works on a local static server. The bat already serves `dist/index.html`. Dev uses `npm run dev`. The shipped path is `npm run build`, then `start_this_baby.bat`.

6. **canvas-record must be wrapped in a second muxer.** No. v6.0.1’s `WebCodecsEncoder` already muxes with Mediabunny. `mp4-muxer` is deprecated. Import `{ Recorder, RecorderStatus }` and pass a `WebCodecsEncoder` explicitly. Do not construct `FFmpegEncoder`. Its `init` dynamic-imports `@ffmpeg/ffmpeg` and `load()` fetches a core unless paths are vendored. That breaks the offline rule. The wasm fallback already inside the library is `H264MP4Encoder`, loaded only from `init()` via `import("h264-mp4-encoder")` when `VideoEncoder` is missing.

7. **Node must be 26 because canvas-record says so.** No. `engines.node >= 26` is the library’s own build toolchain. This machine is Node 22.15. The recorder runs in the browser. `npm install` may warn. Do not upgrade Node for the sprint. If install is refused, install the published package without engine strictness. Pin `canvas-record@6.0.1`.

8. **Idle fullscreen works with no gesture.** It does not. `element.requestFullscreen()` needs a user activation, and Chrome’s transient activation is about five seconds. A cold load that waits in silence will reject the call. **Change:** the first `pointerdown` or `keydown` requests fullscreen on the stage. The four-second idle timer hides lil-gui and tries fullscreen again. A rejection leaves the lab windowed. The menu hide does not depend on fullscreen. lil-gui is constructed with the stage as `container`, which is also the fullscreen element. Three.js examples mount `GUI` the same way; the DOM parent is what fullscreen would otherwise hide.

9. **FlyControls is the wrong camera and should be rewritten.** Keep it. The official addon (`three/addons/controls/FlyControls.js`, example `misc_controls_fly`) already maps WASD, arrows, Q/E roll, and R/F vertical, and it moves in units per second when `update(delta)` gets seconds. Set `dragToLook: true` and `autoForward: false` so an untouched mouse does not spin the camera under the menu. Scene flow (tunnel speed, object approach) is a separate uniform. Roll speed defaults low. Replace the addon only if a smoke test shows the menu and the keys fighting.

10. **Platonic solids need a shared-topology vertex morph.** They do not, and Three.js morph targets require the same vertex count. `TetrahedronGeometry`, `BoxGeometry`, `OctahedronGeometry`, `DodecahedronGeometry`, `IcosahedronGeometry`, and `SphereGeometry` already exist. A star tetrahedron is two tetras in a `Group`, one turned over. **Change:** crystals crossfade opacity between those meshes and add a small normal displacement in a shared `ShaderMaterial` so the surface stays alive. Dense mode uses one `InstancedMesh` whose vertex shader bulges and twists. The face pattern is computed from object-space position, so the pattern moves when the shell moves. That is the “edges of the bitmap follow the morph” behavior, without a morph-target graph.

11. **Density can grow by allocating new instances.** `InstancedMesh` count is a maximum (`three.js` `webgl_instancing_raycast` animates `mesh.count` downward). **Change:** allocate 256 once, `instanceMatrix.setUsage(DynamicDrawUsage)`, default `count` 48. The slider writes `mesh.count` and stops. It never builds a new mesh.

12. **A mode change should render two full scenes and blend them.** Too expensive at 1080p, and modes 2–4 are full 3D scenes. **Change:** one active scene. On a change, a fullscreen quad runs the abstract-light shader for one second. The scene swaps at 0.5 s under that quad. Mode 5 remains a real 42-second stop in the cycle, using the same shader.

13. **Per-instance opacity needs an opacity framework.** Group opacity is enough and matches instancing. One opacity uniform on the active material, multiplied by a master. **Tab** cycles the materials the current mode actually has (field, corridor, crystals, terrain). `[` and `]` change the master. No per-instance alpha attribute.

14. **A post stack (bloom) is what makes the streaks luminous.** The reference is hard contrast and saturated color. Bloom at 1080p60 costs a second full-frame pass and fights recording. Streaks and fringe live in the mode shaders. No `EffectComposer`.

15. **The corridor sub-mode is a second renderer.** It is a layout plus a material flag. One inverted box (`BackSide`) with a checker shader, plus the same instanced cubes parked on the walls. The dense sub-mode hides the box and scatters instances in a forward field.

16. **Landscape needs a heightmap asset.** A `PlaneGeometry` (200×200 segments) displaced by a small in-shader hash fractal is the terrain example pattern, with zero files. Color comes from height and slope through the shared palette. No DEM, no water, no atmosphere model.

17. **Recording should stream to disk.** The in-browser target buffers the MP4 until **R** stops, then `downloadBlob` runs. A five-minute take at 16 Mbps is on the order of 600 MB of RAM. File System Access is a second code path. **Keep the buffer.** Show elapsed record time in the menu. Document that long takes sit in memory until stop.

18. **Bitrate belongs on a slider.** No. One constant: 16 Mbps, H.264, even size 1920×1080. The reference encodes are about 10–11 Mbps after a Resolve pass. 16 Mbps leaves headroom for hard edges. Raise it in one place if a test file looks soft.

19. **Randomize needs a seed library and preset storage.** `Math.random()` plus one numeric seed uniform for the shaders. Randomize rewrites palette, density, flow, morph, and seed, and stays on the current mode. `localStorage` is optional and out of this sprint.

20. **Modes need a class hierarchy.** A plain object per mode with `enter`, `exit`, and `update(dt)` is enough. `main.js` owns the renderer, camera, clock, and loop.

21. **The bat can start the lab today.** It exits until `dist/index.html` exists. After the Vite build, the same bat is the run path. Do not teach the bat to run Vite.

22. **Automated shader tests are part of quality.** A visual lab does not get a test runner this sprint. The sequencer is a pure function, `modeIndex(elapsedSeconds, locked, lockedIndex)`, and it can be read in isolation. The real check is a manual smoke pass.

## Decisions grounded in code

| Choice | Where it already lives |
| --- | --- |
| Three.js + lil-gui + one WebGLRenderer | Current Three.js examples. GUI is `lil-gui`. |
| FlyControls, `update(delta)`, `dragToLook` | `examples/jsm/controls/FlyControls.js`, example `misc_controls_fly`. |
| InstancedMesh max count, lower `count` at runtime | `InstancedMesh` docs and `webgl_instancing_raycast`. |
| Built-in polyhedra | `TetrahedronGeometry`, `OctahedronGeometry`, `DodecahedronGeometry`, `IcosahedronGeometry`. |
| canvas-record `Recorder` + `step()` | `dmnsgn/canvas-record` v6.0.1 `Recorder.js`. WebCodecs path muxes with Mediabunny. Wasm H.264 loads only as fallback. |
| Capture after `render()` in the same turn | Three.js preserveDrawingBuffer tip. r3f-canvas-record sets the flag for this library. |
| Static `dist/` and a local server | Vite `base: './'`. The bat serves that folder with Python. |

## Red team

### Alternative A — smaller on purpose

One fullscreen fragment shader. Five palettes. No meshes, no flight addon, no Vite. `MediaRecorder` writes a WebM.

Fails the locked set. The reference is geometric objects in a space, with a checker corridor and a vanishing point. WebM is not the 1080p60 H.264 file the brief asks for. `MediaRecorder` also keeps whatever frames the display happened to paint. There is no place to hang landscape, crystals, or instance density. It would ship fast and then get rewritten.

### Alternative B — heavier

WebGPU renderer, bloom and chromatic aberration as post passes, raymarched SDFs for every mode, a custom camera, and File System Access streaming so RAM stays flat.

Fails in maintenance. Two renderers, a post chain that must be included in the recorded buffer, and a recording path with more browser forks. SDF modes fight the group-opacity and instancing controls. Bloom at record resolution is a likely reason 60 fps dies. The picture does not need it.

### How the chosen plan fails

- FlyControls still feels awful with the menu open. Mitigation: `dragToLook`, roll speed default low, stage-level key target. Replace the addon only after that fails a real run.
- `preserveDrawingBuffer` plus a heavy tunnel drops live fps. Mitigation: the tunnel is one quad. If a profile says the copy matters, render to a `WebGLRenderTarget` and read that only while recording. Do not start there.
- The wasm fallback is slow and soft. Mitigation: Chromium is the record browser. The wasm path exists so **R** still produces an MP4 elsewhere. Do not spend polish on it.
- Landscape and crystals look unrelated to the clips. Mitigation: build them after the tunnel palette exists, and reuse those colors. They stay in scope.
- A long recording exhausts RAM. Mitigation: menu shows record seconds. Stop with **R**. No streaming writer this sprint.
- canvas-record’s package barrel also evaluates the FFmpeg encoder module. The dynamic `import("@ffmpeg/ffmpeg")` can become an async chunk. Mitigation: never call that encoder. After the first production build, confirm `dist/` contains no request for an ffmpeg core URL.

## Hardened plan

### Shape

```
index.html
src/main.js          renderer, loop, keys, mode swap
src/params.js        one state object and the slider ranges
src/sequence.js      modeIndex() and the 1s overlay clock
src/menu.js          lil-gui
src/flight.js        FlyControls wiring
src/record.js        canvas-record, dynamic import on first R
src/modes/tunnel.js
src/modes/abstract.js
src/modes/geometry.js
src/modes/landscape.js
src/modes/crystals.js
```

Shaders live as strings in the mode file. No shader include system. No mode base class.

`params.js` is the only tunable state. Modes read it. The menu writes it. Randomize writes it. The loop does not keep a second copy.

### Loop

Live:

1. `dt = min(clock.getDelta(), 0.05)`.
2. Flight `update(dt)`. Active mode `update(dt)`.
3. `renderer.render(activeScene, camera)`.
4. If the overlay is up, draw the abstract quad over it.

Record, started and stopped by **R**:

1. `await recorder.start({ initOnly: true })` the first time.
2. Cancel the live frame.
3. Render, then `await recorder.step()`, with no other await between them.
4. Advance sim and flight by `1/60`.
5. **R** again calls `stop()`, the file downloads, the live loop resumes.

Pass `renderer.getContext()` into `Recorder`. Options: `extension: 'mp4'`, `frameRate: 60`, `duration: Infinity`, `target: 'in-browser'`, bitrate about `16_000_000`, encoder forced to WebCodecs when `VideoEncoder` exists, otherwise the library’s `H264MP4Encoder`. Forward Mediabunny `fastStart: 'in-memory'` through `muxerOptions` if `WebCodecsEncoder.init` already spreads that object. Filename prefix `tripulator`.

Dynamic-import `src/record.js` on the first **R** so the first paint does not wait on the encoder graph.

### Stage and input

- Stage div holds the canvas and the GUI. Background black.
- Renderer: antialias on, `preserveDrawingBuffer: true`, pixel ratio locked to 1, buffer 1920×1080.
- Camera FOV 70. One perspective camera for the 3D modes. Fullscreen modes use an orthographic quad and ignore flight motion, while flight state still updates so leaving the mode does not reset the pose.
- Keys, on `window`, ignore repeats for **M**, **R**, **L**, and digit keys. Ignore events whose target is an input.
  - **M** toggles the menu and resets the idle timer.
  - **L** locks the sequencer.
  - **1–5** jump mode.
  - **[** **]** master opacity.
  - **Tab** next opacity group in the current mode.
- Idle is four seconds with no pointer and no key. Then hide the GUI and try fullscreen.

### Modes

Order in the cycle: tunnel, landscape, crystals, geometry, abstract. Each holds for 42 seconds unless locked. `modeIndex` is `Math.floor(elapsed / 42) % 5`.

1. **Tunnel.** One fullscreen quad. Angular repeat, vanishing point, streaking palette from the four colors. This is the mode that gets the extra passes after the others exist.
2. **Landscape.** Displaced plane, false color from height and slope, camera free to fly low. Horizon is the fog color at the far edge of the plane.
3. **Crystals.** The built-in polyhedra and a two-tetra star, sitting above a dark ground disc. Opacity crossfade on the morph clock. Shared shader displacement along the normal. They stay readable as solids.
4. **Geometry.** `InstancedMesh` max 256, default 48. Fragment shader draws nested squares, stars, hash-grid blocks, checker, and neon edges with hard `step`s. Sub-mode uniform: scattered field, or wall instances plus the inverted checker box. Morph uniform twists the shell.
5. **Abstract.** The overlay shader, also a full 42-second mode. Radial streaks, same palette.

Defaults at launch: tunnel, every slider at the middle of its range, density 48, lock off, menu visible.

### Build order

1. Vite scaffold, black 1080p canvas, build, bat opens it.
2. Params, menu, keys.
3. Tunnel.
4. Flight.
5. Sequencer and the abstract overlay, including abstract as its own mode.
6. Geometry, both sub-modes.
7. Record path in Chromium. Confirm a short file is 1920×1080, H.264, and plays at 60 fps.
8. Landscape, then crystals, using the tunnel palette.
9. Idle menu hide and fullscreen-on-gesture.
10. A polish pass on the tunnel only.

### Smoke pass

- Bat opens the lab after `npm run build`.
- Tunnel fills the frame and moves at the default flow.
- WASD and arrows move in a 3D mode. The mouse does nothing until dragged.
- Auto-advance crosses all five modes. **L** holds. **1–5** jump.
- **M** shows and hides the menu. Idle hides it.
- **R** in Chromium downloads an MP4. A few seconds of it are 1920×1080 and step at 60 fps in a player.
- Density slider does not hitch by reallocating.
- No text in the picture. The menu is the only text.

## What changed from the Phase 1 approach, and why

- Live time and record time are split. A slow display stays real-time. The file stays 60 fps.
- The record loop owns the frame. `initOnly` avoids encoding a blank first frame.
- `preserveDrawingBuffer` is on from the start because `step()` is async.
- Fullscreen is requested on the first gesture and again at idle. An idle-only call on a cold page is rejected by the browser.
- Crystals use built-in geometries and an opacity crossfade plus normal displacement. A shared morph target across a tetra and a cube is the wrong tool.
- Instances are allocated once.
- Transitions are one overlay quad, not a second scene render.
- Opacity is per material group.
- Bitrate is a constant.
- FFmpeg is never selected. WebCodecs, then the library’s wasm H.264.
- The encoder is dynamic-imported on first record.
- No test runner. One pure sequencer function, then a manual smoke pass.
- The bat stays a static server. It does not learn how to build.

## Risks left, and how to shrink them

| Risk | Shrink |
| --- | --- |
| Tunnel is the quality bar and is easy to under-build | It is step 3 and step 10. Other modes reuse its palette. |
| Record loop yields and the frame comes back black | No await between `render` and `step`. Flag stays on. Test a 2-second file before building landscape. |
| `dist/` grows an ffmpeg chunk | Never instantiate that encoder. Glance at the built chunks once. |
| wasm fallback is the only path in a non-Chromium browser | Say so in the menu folder title. Do not chase Firefox parity. |
| FlyControls plus GUI feels bad | Smoke it in step 4, before the other modes depend on it. |
| Long takes hold the whole MP4 in RAM | Elapsed time in the menu. Stop with **R**. |
| Landscape and crystals have no reference frame | Build them last, colors copied from the tunnel. |
| Node 22 warns on the package engines field | Pin 6.0.1 and continue. Do not change the machine toolchain. |

`.sprint/remote.json` is still absent. This sprint stays local until that file is added.
