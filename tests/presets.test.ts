import { describe, expect, it } from 'vitest';
import { presets } from '../src/presets.js';

describe('presets', () => {
  it('exposes a scanline pitch of at least one device pixel', () => {
    for (const preset of Object.values(presets)) {
      expect(preset.scanlinePitch).toBeGreaterThanOrEqual(1);
    }
  });

  it('keeps animated uniforms low enough to be suppressible', () => {
    // Reduced motion zeroes flicker and roll; the static look must survive.
    for (const preset of Object.values(presets)) {
      expect(preset.flicker).toBeLessThan(0.2);
    }
  });
});
