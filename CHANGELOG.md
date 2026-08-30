# Changelog

## [0.1.0] - 2026-08-30

Overlay mode, five presets, three masks.

### Added

- `<crt-screen>` custom element. Content is slotted and left alone — the effect
  is a canvas above it in `mix-blend-mode: multiply`, so the DOM underneath stays
  selectable, clickable and in the accessibility tree.
- A WebGL2 fragment shader with three masks (aperture grille, shadow mask, dot
  matrix), scanlines with a device-pixel pitch, vignette, mains flicker and a
  monochrome tint.
- Presets: `trinitron`, `shadowmask`, `broadcast`, `vt220`, `handheld`.
- Every uniform exposed as a CSS custom property, clamped into range so bad
  input looks wrong rather than crashing or producing `NaN`.
- `prefers-reduced-motion` watched rather than sampled once, since people
  usually turn it on *because* something just made them ill.
- One shared `requestAnimationFrame` loop across every instance on the page.

### Fixed while building it

- **The deployed demo was a blank page, silently.** `package.json` lists
  `sideEffects` as `./dist/index.js`, so when the demo imports the *source*
  Rollup decides the module is side-effect free and drops the entire library.
  No error, no warning, a 1.3 kB bundle containing nothing but Vite's polyfill.
  The demo now imports `defineCrtScreen` and calls it, and `src/index.ts` is
  listed in `sideEffects` too.
- **`broadcast` had no scanlines at all.** It shipped with `scanlinePitch: 2`,
  and at dpr 1 that samples the scanline cosine exactly on its zero crossings
  every row, so the term is constant and you get flat darkening. Reading a
  column back off a real render shows a spread of 0 at pitch 1 and 2, versus
  90-115 at 3, 4 and 5. A test now rejects anything below 3.
- `ReducedMotion` reached straight for `window.matchMedia`. Some environments
  have `window` without it, and that would have taken a whole page down over a
  decoration.

### Not built yet

- Texture mode, and with it curvature and the pointer inverse-mapping that makes
  a distorted page still clickable.
- Phosphor persistence and bloom — the uniforms are plumbed, the passes aren't.
- A WebGL1 fallback. Right now it's WebGL2 or plain content.

[0.1.0]: https://github.com/GeoCodeCrafter/crt-screen/releases/tag/v0.1.0
