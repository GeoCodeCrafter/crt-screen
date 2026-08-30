# Contributing

## Setup

```bash
npm install
npm test
npm run demo    # the panels page on :5173
```

## Where the testable bits are

`uniforms.ts` and `scheduler.ts` hold every decision the library makes — which
preset, what a custom property resolves to, how out-of-range values get clamped,
when the frame loop starts and stops. Those are pure and covered.

`gl/` and `element.ts` aren't unit tested, and I'd argue they shouldn't be. jsdom
has no WebGL, so a mocked context would only assert that the code calls the
functions it obviously calls. They get checked by rendering and reading pixels
back instead.

If you add a shader pass, add the uniform to `presets.ts` and `uniforms.ts`
first, with its clamp range, and let the pass read it from there.

## Things I'd push back on

1. **Reduced motion has to keep the look.** Zero the movement, keep the mask,
   scanlines, tint and vignette. There's a test asserting every preset still
   renders as *something* with motion off.
2. **No WebGL means plain content**, never a blank box or a thrown error.
3. **One rAF loop for the page**, however many screens are on it.
4. **No runtime dependencies.**

## Adding a preset

It's a bundle of uniform values in `presets.ts`. It needs to survive the clamp
unchanged (there's a test), and only name masks the shader actually implements.
Worth adding a panel to the demo too — that's how you find out whether it looks
like anything.
