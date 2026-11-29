# Sprint-1 — what we learned

Archived 2026-11-28 with the Sprint-1 prompts and plan. `docs/concept-brief.md` stays the current product note.

- A raw shader does not apply Three's sRGB output transfer. The clear color does. The landscape sky and the far fog have to share one encode or the horizon shows a dark edge.
- FlyControls uses KeyR to climb. Record has to stop that key on keydown and keyup, including repeats, or a take flies upward.
- Stopping a recording must mark the recorder busy before the in-flight step returns, or a second R starts another take.
- `canvas-record@6.0.1` asks for Node 26. This machine stays on Node 22. `.npmrc` has `engine-strict=false`. Do not upgrade Node for that warning.
- There is no `origin`. Stack work on the local sprint branch and merge the tip back before calling the sprint done.
- Rotating a tetrahedron by π about X is a symmetry of that solid. A two-tetra star needs a quarter turn.
