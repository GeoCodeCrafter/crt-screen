# Build plan - crt-screen

**Pitch:** the `windows95` slot. Nostalgia that spreads on a screenshot, except
it is a drop-in component other people can use rather than a finished toy.

**Why it matters for hiring:** WebGL and shaders are the highest-weighted line in
the CV and currently have nothing to point at. This fixes that with a repo that
is also inherently shareable.

---

## Architecture

```
src/
  element.ts        the <crt-screen> custom element, lifecycle, resize observer
  gl/
    context.ts        WebGL2 with WebGL1 fallback, context-loss recovery
    program.ts        shader compilation, uniform binding, hot reload in dev
    passes/
      mask.ts           aperture grille / shadow mask / dot matrix
      scanline.ts       line spacing, thickness, drift
      persistence.ts    phosphor decay via ping-pong framebuffers
      bloom.ts          separable blur, threshold, tint
      aberration.ts     per-channel UV offset
      curvature.ts      barrel distortion (texture mode only)
      grain.ts          noise, flicker, roll
  capture/
    rasterise.ts      DOM -> texture for texture mode
    hittest.ts        inverse-map pointer coordinates through the distortion
  presets.ts        the five named looks as uniform bundles
  reduced-motion.ts a single matchMedia store every pass reads
```

## Milestones

### v0.1 - the screenshot

- [ ] Custom element with shadow DOM, slotted children, resize observer
- [ ] Overlay mode only: mask, scanlines, vignette, flicker
- [ ] `trinitron` and `vt220` presets
- [ ] `prefers-reduced-motion` wired to every animated uniform
- [ ] Demo page: a terminal, a Win95-ish desktop, and a photo, all wrapped
- [ ] Screenshot and a 5-second GIF for the README

### v0.2 - the effect people actually want

- [ ] Texture mode: rasterisation, curvature, corner falloff
- [ ] Pointer inverse-mapping so clicks land correctly under distortion
- [ ] Accessibility: live DOM retained and visually hidden, not removed
- [ ] Phosphor persistence with ping-pong framebuffers
- [ ] Bloom pass

### v0.3 - a library rather than a demo

- [ ] All five presets
- [ ] Every uniform exposed as a CSS custom property, documented
- [ ] Context-loss recovery, multiple instances sharing one rAF loop
- [ ] Bundle size budget asserted in CI (target: under 12 kB gzipped)
- [ ] React and Svelte thin wrappers

### v1.0

- [ ] WebGL1 fallback path verified on real old hardware
- [ ] Docs site where every slider is live

## Hard problems, decided up front

**Rasterising the DOM.** `foreignObject` into an SVG image is the only route that
does not need a dependency, and it has hard limits: no cross-origin images
without inlining, no external fonts without embedding, tainted canvas rules. The
plan is to inline what is inlinable at capture time, and to *refuse* rather than
silently degrade when it cannot - a documented `unsupported` event, not a blank
texture.

**Interactivity under curvature.** Barrel distortion is invertible in closed
form, so the pointer position maps back through the inverse to find the true
element. This is the feature that separates this from every other CRT toy, so it
gets tests: a fixture with a grid of buttons, and an assertion that a synthetic
click at the distorted position hits the correct button at every corner.

**Not making people ill.** Flicker and roll are exactly the effects that trigger
migraine and vestibular symptoms. Reduced motion is not a nice-to-have here; it
is checked in the test suite for every animated uniform.

## Launch checklist

- [ ] GIF at the top - the effect sells itself, so lead with it
- [ ] Live playground with sliders on GitHub Pages
- [ ] Post to r/webdev, r/creativecoding, Bluesky, Hacker News
- [ ] Submit to CodePen / the shader-toy crowd; this one spreads visually
