# Tripulator — Concept Brief

Status: locked 2026-11-28

## Problem / Opportunity

A local visual laboratory that can generate, fly through, and record the picture in the reference clips: luminous high-contrast streaked tunnels, hard-edged geometric solids with nested face patterns, checkerboard corridors, and radial bridges. The look currently exists only as finished video. Tripulator makes it something to play, lock, vary, and export as a real MP4 on one machine.

Reference files:

- `video target example/Trip Example.mp4` — 94 s, 1920×1080, 60 fps, H.264
- `video target example/Trip Example - Fly Through.mp4` — ~7 s, same format

## Proposed MVP

A local static browser app. No backend. Vendored dependencies so the running lab does not need the network. Open it directly when the build allows, or serve it locally. `start_this_baby.bat` is the start path.

Launch in Slit-Scan Light Tunnel at medium intensity, medium density, and medium forward speed. After a short idle, go fullscreen. **M** opens the laboratory menu. The menu hides after a short idle.

Five modes, all polished. Slit-scan gets the most effort. Auto-advance holds each mode for 42 seconds. Lock freezes the sequence. The menu can jump to any mode.

1. Slit-Scan Light Tunnel. Patterned light walls streak out of a central vanishing point.
2. False-Color Landscape Flyover. Low flight over valleys, ridges, and organic terrain in a shifted palette.
3. Alien Crystalline Forms. Platonic and crystalline solids above a horizon, morphing while staying readable.
4. Dense Geometric Fly-Through. Patterned solids moving through the view. Two sub-modes: dense overlapping solids, and a checkerboard / QR-cube corridor.
5. Pure Abstract Light. Radial streaks and luminous fields, also the visual bridge between modes.

Shared controls: free flight (WASD and arrows), opacity with hotkeys, morph rate, forward speed, density, color, randomize, fullscreen. **R** records a true 1080p60 MP4.

Renderer: Three.js, custom GLSL, instancing where it helps. Recording: WebCodecs MP4 first, wasm H.264 fallback.

## Why this MVP

Useful if a recorded passage sits in the same family as the reference clips and slit-scan is strong enough to open the sequence.

## Explicitly rejected

Backend, accounts, cloud render, live-coding or node graphs, networked visuals, on-canvas titles or film names, audio playback or audio reactivity, a timeline editor, mobile or touch flight, a custom renderer, leading with maximum density.

## Constraints

Pure picture except the menu. Offline after install. Smooth 60 fps at 1080p on a modern GPU at the medium preset. No film titles in UI or code comments.

## Open questions carried forward

- Recording should produce a true 60 fps file even when the live frame misses 60.
- Landscape and horizon-crystal looks are in scope and are not frames in the reference clips.
- Chromium is the recording browser. Other browsers use the fallback encoder.
- Supported run path is a local static server. Direct `file://` open is best-effort.
