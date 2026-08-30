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
  shadowmask: {
    curvature: 0.1,
    scanlineDepth: 0.14,
    scanlinePitch: 4,
    mask: 'shadow',
    persistence: 3,
    bloomThreshold: 0.6,
    bloomStrength: 0.6,
    aberration: 0.4,
    vignette: 0.4,
    flicker: 0.03,
    roll: 0,
    tint: null,
  },
  broadcast: {
    curvature: 0.09,
    scanlineDepth: 0.3,
    // Not 2. At dpr 1 the scanline cosine is sampled at pixel centres, and a
    // pitch of 2 lands every one of them on a zero crossing - the term comes out
    // constant and you get flat darkening rather than lines. A pitch of 1 is the
    // same story with the cosine pegged at -1. Anything from 3 up is fine.
    scanlinePitch: 3,
    mask: 'aperture',
    persistence: 4,
    bloomThreshold: 0.55,
    bloomStrength: 0.5,
    // Wide misconvergence is most of what makes composite video look like
    // composite video.
    aberration: 1.6,
    vignette: 0.3,
    flicker: 0.06,
    roll: 0.15,
    tint: null,
  },
  handheld: {
    curvature: 0,
    // An LCD has no scanlines at all - the grid does all the work here.
    scanlineDepth: 0,
    scanlinePitch: 3,
    mask: 'dot-matrix',
    persistence: 0,
    bloomThreshold: 1,
    bloomStrength: 0,
    aberration: 0,
    vignette: 0.2,
    flicker: 0,
    roll: 0,
    tint: [0.78, 0.85, 0.6],
  },
  // No `as const`: `satisfies` already keeps `mask` narrowed to its union, and
  // the values need to stay mutable so a resolved copy can be overridden.
} satisfies Record<string, CrtUniforms>;

export type PresetName = keyof typeof presets;
