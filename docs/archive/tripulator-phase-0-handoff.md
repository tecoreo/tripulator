> Archived – do not use for current work.
> Superseded on 2026-11-28 by `docs/concept-brief.md`. The Sprint-1 plan is archived beside this file.
> The initiation notes below told an agent to skip the sprint phases and invent a wider build. Sprint-1 follows the hardened plan instead.

# Tripulator — Phase 0 Initiation Document
**Handoff for local Grok Build (highest intelligence + extra memory)**  
**Project path:** `d:\code\tripulator`  
**Date:** 2026-11-28  
**Status:** All research, scope decisions, and MVP filtering completed externally. Do not perform interactive ideation. Move directly into generating the Concept Brief and then into implementation.

---

## Critical Instruction to Local Grok Build

All thinking, research, visual analysis, trade-off decisions, and MVP filtering have already been completed in a prior session.  

**Do not ask clarifying questions. Do not run Phase 0 interactively. Do not filter the scope further.**

Your job is to:
1. Immediately generate a complete Concept Brief that locks the design below.
2. Proceed through the remaining phases of Tha Tru Sprint Bumpa as normal, treating the design in this document as already locked.
3. Build a high-quality, polished local browser application that implements every mode and feature described here.

---

## Project Name & Location

- **Name:** tripulator  
- **Local path:** `d:\code\tripulator`  
- **Delivery form:** Pure local static browser application (HTML/JS/CSS) that can be opened directly or served locally. No backend required.  
- **Primary purpose:** A high-fidelity visual laboratory that generates and sequences abstract, psychedelic, and cinematic generative visuals in real time.

---

## Core Experience

The application is a multi-mode generative visual simulator. It auto-progresses through a sequence of distinct visual modes and can also be locked to any single mode. The user can fly freely through every mode, record true MP4, and control parameters via a laboratory menu.

**Default behavior on launch:**
- Starts in Slit-Scan Light Tunnel mode.
- Medium intensity, medium density, medium forward speed.
- Auto-fullscreen after a few seconds of no input.
- Press **M** at any time to open the laboratory menu.
- Menu auto-hides after a few seconds of inactivity and returns to fullscreen.

---

## Modes (all must be highly polished)

The application contains five primary modes. In auto-advance mode it cycles through them. The user can lock to any single mode.

### 1. Slit-Scan Light Tunnel (Start here — highest priority)
- Classic long-exposure streaking light tunnel.
- Patterned light walls streak outward from a central vanishing point.
- High-contrast, luminous, high-quality implementation.
- Strongest and most refined mode in the first build.
- Reference aesthetic: iconic slit-scan light corridors with intense color streaks (magenta, green, orange, cyan, etc.).

### 2. False-Color Landscape Flyover
- Flying low over terrain.
- Base geometry derived from real nature forms (valleys, ridges, organic surfaces).
- Extreme false-color treatment applied (high-saturation, shifted palettes).
- Should feel like flying over a landscape that has been heavily color-shifted.

### 3. Alien Crystalline / Platonic Forms over Horizon
- Large geometric solids (platonic solids, spheres, triangles, star tetrahedrons, crystalline forms).
- Float above a visible horizon line.
- Morph between forms at an adjustable rate.
- Degree of morphing comparable to the crystalline alien shapes at the end of the classic sequence (significant but still readable as geometric objects).
- Adjustable morph speed.

### 4. Dense Geometric “Infinite Space” Pattern Fly-Through
- The mode developed from deep analysis of the provided target video and stills.
- Simple geometric solids (triangles, tetrahedrons, cubes, spheres, star forms) advancing toward and through the center of the view.
- High-contrast surface bitmapping: nested squares, stars-within-stars, QR-style grids, checkerboards, neon outlines, fractal line work.
- Patterns stay relatively locked to faces but can morph with the geometry; edges of the bitmap are affected by shape morphing.
- Aesthetic is structured and somewhat 8-bit in line quality while remaining sharp and high-contrast.
- Two sub-modes that can be toggled:
  - Dense overlapping solids fly-through
  - Structured checkerboard / QR-cube corridor
- Strong sense of space and objects moving through that space.

### 5. Pure Abstract Light / Radial Transitions
- Bridging mode consisting of pure radial streaks, light fields, and abstract luminous patterns.
- Used for smooth visual transitions between the other modes.

**Mode progression rules:**
- Default auto-advance: 42 seconds per mode.
- Separate “Lock to current mode” control so the sequence stops and stays in the selected mode.
- Menu allows jumping directly to any mode.

---

## Shared Controls & Features (required in first build)

- **Menu:** Press **M** at any time. Laboratory menu with sliders, color pickers, mode selector, lock toggle, and parameter controls. Auto-hides after inactivity.
- **Recording:** Press **R** to record the canvas to true MP4 at 1080p60. Use the best available browser path (WebCodecs / canvas-record preferred, with reliable fallback).
- **Navigation:** Free-flight camera. WASD + arrow keys (or equivalent clean mapping) for flight-sim style movement through the space.
- **Opacity:** Full per-object or per-group opacity control in the menu. Hotkeys for raising/lowering opacity and switching between layers/groups.
- **Morph rate:** Adjustable speed of solid morphing (especially in Alien Forms and Dense Geometric modes).
- **Forward speed / flow power:** Adjustable intensity of objects streaming toward the camera.
- **Density:** Adjustable number of solids / pattern complexity.
- **Randomize:** Ability to randomize the current scene parameters.
- **Start state:** Medium density, medium speed, medium complexity across all modes.
- **Fullscreen:** Automatic after short inactivity; can be toggled.

---

## Technical Direction (already researched)

- **Renderer:** Three.js + custom GLSL ShaderMaterials (or equivalent high-performance WebGL approach).
- **Geometry:** Procedural platonic solids, spheres, triangles, star tetrahedrons, and simple crystalline forms. Instancing where beneficial.
- **Surface patterns:** Custom shaders for nested geometric patterns, QR-style grids, checkerboards, neon outlines, and rainbow/gradient bands. Patterns should respond to morphing.
- **Slit-scan mode:** High-quality shader or multi-pass technique that produces convincing streaking light walls.
- **Landscape mode:** Procedural or heightmap-based terrain with strong false-color post or shader treatment.
- **Camera:** Three.js FlyControls or custom free-flight implementation.
- **Recording:** canvas-record with WebCodecs where available; reliable fallback path.
- **Performance target:** Smooth 60 fps at 1080p on modern hardware. Medium starting density to leave headroom.

---

## Visual Targets & References

- Slit-scan light tunnels with intense streaking color (magenta, green, orange, cyan).
- False-color treatment of natural terrain forms.
- Crystalline / platonic solids floating above a horizon.
- Dense geometric fly-through with nested squares/stars, QR-style grids, checkerboards, and neon outlines (analyzed from the provided target video and stills).
- Strong sense of forward motion through space in every mode that supports it.
- Extreme contrast and luminous quality throughout.

---

## Explicit Constraints

- Pure visual. No text overlays except the laboratory menu.
- Local only. No network dependencies for core operation.
- Must run as a local browser application that can be recorded.
- Do not mention external film titles in the UI or code comments.
- All modes must be polished; slit-scan receives the highest effort.

---

## Phase 0 Output Required

Generate a complete Concept Brief that incorporates every decision above as locked. Then proceed immediately into Phase 1 of Tha Tru Sprint Bumpa and begin implementation. No further scope questions are needed.

**End of handoff document.**

