# crt-screen

[![CI](https://github.com/GeoCodeCrafter/crt-screen/actions/workflows/ci.yml/badge.svg)](https://github.com/GeoCodeCrafter/crt-screen/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/licence-MIT-blue.svg)](LICENSE)

Wrap anything in a real CRT. Curvature, scanlines, phosphor persistence, bloom
and chromatic aberration, in one custom element.

```html
<crt-screen preset="trinitron">
  <h1>Still a real h1. Still selectable. Still clickable.</h1>
</crt-screen>
```

---

## Why this exists

Every CRT effect on the web is a scanline PNG at 8% opacity over a `border-radius`.
It reads as a sticker on top of a flat page, because that is what it is.

The parts that actually sell a CRT are the parts nobody implements: the barrel
curvature that bends straight lines near the edge, phosphor persistence smearing
bright pixels a few frames behind motion, bloom that blooms into neighbouring
pixels rather than the whole box, and the slight RGB separation of a misconverged
tube. All of those are one fragment shader. The hard part was never the shader -
it was keeping the content underneath alive.

## Two modes, and the honest trade-off

**`mode="overlay"` (default).** Your DOM stays exactly where it is, fully
interactive, fully accessible. A WebGL layer above it draws scanlines, mask,
vignette, flicker and aberration. No geometry distortion, because nothing is
captured. This is the mode for a real site.

**`mode="texture"`.** Content is rasterised into a texture and drawn through the
full shader, curvature included. Straight lines bend, the corners pull in, it
looks like a photograph of a monitor. The content is now a picture, so:

- pointer events are **inverse-mapped** through the distortion, so clicks and
  hovers still land on the right element;
- text selection and screen readers work against the live DOM, which is kept in
  the accessibility tree and visually hidden rather than removed;
- content that cannot be rasterised (cross-origin images, video) is declared
  unsupported rather than silently dropped.

Curvature costs you a rasterisation step. That is a real trade, so it is a mode
rather than a default.

## Install

```bash
npm install crt-screen
```

```ts
import 'crt-screen';
```

## Presets

| Preset | Character | Status |
| --- | --- | --- |
| `trinitron` | Sharp aperture grille, shallow scanlines, colour intact | shipped |
| `vt220` | Monochrome amber, heavy scanlines, no mask | shipped |
| `shadowmask` | Softer dot triad, heavier bloom, rounder tube | v0.3 |
| `broadcast` | Interlaced fields, chroma bleed, slight vertical roll | v0.3 |
| `handheld` | Dot-matrix LCD grid, no glow, greenish backlight | v0.3 |

Every parameter is exposed individually as a CSS custom property, so a preset is
a starting point rather than a cage:

```html
<crt-screen preset="trinitron" style="--crt-mask: dot-matrix; --crt-scanline-depth: 0.05">
```

Three masks are implemented today - `aperture`, `shadow` and `dot-matrix` - and
a name the shader does not implement is ignored rather than guessed at.

## The rules that are not negotiable

1. **`prefers-reduced-motion: reduce` kills the motion.** Flicker, roll and
   persistence stop. The static look stays. Nobody gets a headache from a
   decoration.
2. **Content survives without WebGL.** No context, no shader, no problem - the
   element renders its children plainly. The effect is decoration and degrades
   like decoration.
3. **One rAF loop and one GL context per element, shared uniforms.** Ten screens
   on a page must not be ten render loops.
4. **No dependencies.** Raw WebGL2 with a WebGL1 fallback path.

## Status

Pre-alpha. See [PLAN.md](PLAN.md) for the build order.

## Licence

MIT (c) OpusDevs
