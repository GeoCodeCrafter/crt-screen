/**
 * A preset is a bundle of uniform values, not a mode. Every field here is also
 * settable individually through a CSS custom property of the same name, so a
 * preset is a starting point rather than a cage.
 */
export interface CrtUniforms {
  /** Barrel distortion strength. Ignored in overlay mode. */
  curvature: number;
  /** Scanline darkness, 0 to 1. */
  scanlineDepth: number;
  /** Device pixels between scanline centres. */
  scanlinePitch: number;
  /** Shadow mask style. */
  mask: 'aperture' | 'shadow' | 'dot-matrix' | 'none';
  /** Frames of phosphor decay. 0 disables the persistence pass. */
  persistence: number;
  /** Bloom threshold, in luminance. */
  bloomThreshold: number;
  bloomStrength: number;
  /** Per-channel UV offset in pixels, simulating misconvergence. */
  aberration: number;
  /** Corner darkening. */
  vignette: number;
  /** Animated: suppressed entirely under prefers-reduced-motion. */
  flicker: number;
  roll: number;
  /** Monochrome tint. null keeps full colour. */
  tint: [number, number, number] | null;
}

export const presets = {
  trinitron: {
    curvature: 0.06,
    scanlineDepth: 0.22,
    scanlinePitch: 3,
    mask: 'aperture',
    persistence: 2,
    bloomThreshold: 0.7,
    bloomStrength: 0.35,
    aberration: 0.6,
    vignette: 0.25,
    flicker: 0.02,
    roll: 0,
    tint: null,
  },
  vt220: {
    curvature: 0.12,
    scanlineDepth: 0.4,
    scanlinePitch: 4,
    mask: 'none',
    persistence: 8,
    bloomThreshold: 0.4,
    bloomStrength: 0.8,
    aberration: 0,
    vignette: 0.45,
    flicker: 0.05,
    roll: 0,
    tint: [1, 0.72, 0.28],
  },
  // No `as const`: `satisfies` already keeps `mask` narrowed to its union, and
  // the values need to stay mutable so a resolved copy can be overridden.
} satisfies Record<string, CrtUniforms>;

export type PresetName = keyof typeof presets;
