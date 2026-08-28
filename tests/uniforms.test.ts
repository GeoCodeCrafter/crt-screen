import { describe, expect, it } from 'vitest';
import { presets } from '../src/presets.js';
import { parseTint, resolveUniforms } from '../src/uniforms.js';

const css = (values: Record<string, string>) => (property: string) => values[property] ?? '';

describe('resolveUniforms', () => {
  it('falls back to trinitron for an unknown preset rather than throwing', () => {
    expect(resolveUniforms({ preset: 'nonsense' })).toEqual(presets.trinitron);
    expect(resolveUniforms({ preset: null })).toEqual(presets.trinitron);
  });

  it('takes a named preset', () => {
    expect(resolveUniforms({ preset: 'vt220' }).tint).toEqual([1, 0.72, 0.28]);
  });

  it('lets a custom property override one value without disturbing the rest', () => {
    const resolved = resolveUniforms({
      preset: 'trinitron',
      css: css({ '--crt-scanline-depth': '0.8' }),
    });

    expect(resolved.scanlineDepth).toBe(0.8);
    expect(resolved.mask).toBe(presets.trinitron.mask);
  });

  it('ignores an empty custom property, which is what an unset one returns', () => {
    const resolved = resolveUniforms({ preset: 'trinitron', css: css({ '--crt-vignette': '   ' }) });

    expect(resolved.vignette).toBe(presets.trinitron.vignette);
  });

  it('refuses a mask name it does not implement', () => {
    const resolved = resolveUniforms({ preset: 'trinitron', css: css({ '--crt-mask': 'hexagonal' }) });

    expect(resolved.mask).toBe('aperture');
  });

  it('clamps nonsense into range instead of handing the GPU a NaN', () => {
    const resolved = resolveUniforms({
      preset: 'trinitron',
      css: css({
        '--crt-scanline-depth': '40',
        '--crt-vignette': '-3',
        '--crt-scanline-pitch': '0',
        '--crt-flicker': 'banana',
      }),
    });

    expect(resolved.scanlineDepth).toBe(1);
    expect(resolved.vignette).toBe(0);
    expect(resolved.scanlinePitch).toBe(1);
    expect(resolved.flicker).toBe(presets.trinitron.flicker);
  });

  describe('reduced motion', () => {
    it('removes every animated uniform', () => {
      const resolved = resolveUniforms({ preset: 'vt220', reducedMotion: true });

      expect(resolved.flicker).toBe(0);
      expect(resolved.roll).toBe(0);
      expect(resolved.persistence).toBe(0);
    });

    it('keeps the static look completely intact', () => {
      const still = resolveUniforms({ preset: 'vt220', reducedMotion: true });
      const moving = resolveUniforms({ preset: 'vt220' });

      expect(still.scanlineDepth).toBe(moving.scanlineDepth);
      expect(still.mask).toBe(moving.mask);
      expect(still.vignette).toBe(moving.vignette);
      expect(still.tint).toEqual(moving.tint);
    });

    it('overrides a custom property that tried to reinstate movement', () => {
      const resolved = resolveUniforms({
        preset: 'trinitron',
        css: css({ '--crt-flicker': '1' }),
        reducedMotion: true,
      });

      expect(resolved.flicker).toBe(0);
    });
  });
});

describe('parseTint', () => {
  it.each([
    ['none', null],
    ['1 0.5 0.25', [1, 0.5, 0.25]],
    ['1, 0.5, 0.25', [1, 0.5, 0.25]],
    ['#ff8040', [1, 0.5019607843137255, 0.25098039215686274]],
    ['#f80', [1, 0.5333333333333333, 0]],
    ['rgb(1,2)', null],
    ['nonsense', null],
  ])('parses %s', (input, expected) => {
    expect(parseTint(input)).toEqual(expected);
  });
});
