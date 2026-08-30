import { describe, expect, it } from 'vitest';
import { presets, type CrtUniforms } from '../src/presets.js';
import { resolveUniforms } from '../src/uniforms.js';

const names = Object.keys(presets) as (keyof typeof presets)[];

describe('presets', () => {
  it('ships the five the README lists', () => {
    expect([...names].sort()).toEqual(['broadcast', 'handheld', 'shadowmask', 'trinitron', 'vt220']);
  });

  it('gives every scanline pitch at least one device pixel', () => {
    for (const preset of Object.values(presets)) {
      expect(preset.scanlinePitch).toBeGreaterThanOrEqual(1);
    }
  });

  it('keeps animated uniforms subtle enough that suppressing them is not a loss', () => {
    for (const preset of Object.values(presets)) {
      expect(preset.flicker).toBeLessThan(0.2);
    }
  });

  it('only names masks the shader actually implements', () => {
    const implemented = new Set<CrtUniforms['mask']>(['aperture', 'shadow', 'dot-matrix', 'none']);

    for (const preset of Object.values(presets)) {
      expect(implemented.has(preset.mask)).toBe(true);
    }
  });

  it('survives the clamp unchanged - no preset ships an out-of-range value', () => {
    for (const name of names) {
      expect(resolveUniforms({ preset: name })).toEqual(presets[name]);
    }
  });

  it('leaves something visible under reduced motion', () => {
    for (const name of names) {
      const still = resolveUniforms({ preset: name, reducedMotion: true });
      const hasLook =
        still.scanlineDepth > 0 || still.mask !== 'none' || still.vignette > 0 || still.tint !== null;

      expect(hasLook).toBe(true);
    }
  });

  /**
   * The scanline term is cos(2pi * y / pitch), sampled at pixel centres (y + 0.5).
   * At dpr 1 that degenerates for exactly two pitches: at 1 the cosine is -1 for
   * every row, and at 2 it is 0 for every row. Either way the term is constant
   * and you get flat darkening instead of lines.
   *
   * Measured by rendering a mask-less, vignette-less 32x32 and reading the
   * column back: pitch 1 and 2 give a spread of 0, while 3, 4 and 5 give 90-115.
   * `broadcast` shipped at 2 until that render caught it.
   */
  it('avoids the two scanline pitches that alias into flat darkening', () => {
    for (const [name, preset] of Object.entries(presets)) {
      if (preset.scanlineDepth === 0) continue;
      expect(preset.scanlinePitch, `${name} would render flat`).toBeGreaterThanOrEqual(3);
    }
  });

  it('gives the monochrome presets a tint and the colour ones none', () => {
    expect(presets.vt220.tint).not.toBeNull();
    expect(presets.handheld.tint).not.toBeNull();
    expect(presets.trinitron.tint).toBeNull();
    expect(presets.shadowmask.tint).toBeNull();
    expect(presets.broadcast.tint).toBeNull();
  });
});
