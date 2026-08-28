import { presets, type CrtUniforms, type PresetName } from './presets.js';

/**
 * Turning a preset name, a set of CSS custom properties and the viewer's motion
 * preference into the numbers the shader runs on.
 *
 * Pure on purpose: this is where every decision that could be wrong lives, so it
 * is the part that gets tested. The WebGL below it only uploads what comes out
 * of here.
 */

export type CssLookup = (property: string) => string;

/** Maps a uniform to the custom property that overrides it. */
const CSS_PROPERTIES: Record<keyof CrtUniforms, string> = {
  curvature: '--crt-curvature',
  scanlineDepth: '--crt-scanline-depth',
  scanlinePitch: '--crt-scanline-pitch',
  mask: '--crt-mask',
  persistence: '--crt-persistence',
  bloomThreshold: '--crt-bloom-threshold',
  bloomStrength: '--crt-bloom-strength',
  aberration: '--crt-aberration',
  vignette: '--crt-vignette',
  flicker: '--crt-flicker',
  roll: '--crt-roll',
  tint: '--crt-tint',
};

const MASKS = new Set<CrtUniforms['mask']>(['aperture', 'shadow', 'dot-matrix', 'none']);

export interface ResolveOptions {
  preset?: string | null;
  css?: CssLookup;
  reducedMotion?: boolean;
}

export function resolveUniforms(options: ResolveOptions = {}): CrtUniforms {
  const base = presetOrDefault(options.preset);
  const css = options.css;
  const resolved: CrtUniforms = { ...base };

  if (css) {
    for (const key of Object.keys(CSS_PROPERTIES) as (keyof CrtUniforms)[]) {
      const raw = css(CSS_PROPERTIES[key]).trim();
      if (raw === '') continue;
      applyOverride(resolved, key, raw);
    }
  }

  if (options.reducedMotion) {
    // Movement goes. The look stays: a still CRT is still a CRT.
    resolved.flicker = 0;
    resolved.roll = 0;
    resolved.persistence = 0;
  }

  return clamp(resolved);
}

function presetOrDefault(name: string | null | undefined): CrtUniforms {
  if (name && name in presets) return presets[name as PresetName];
  return presets.trinitron;
}

function applyOverride(target: CrtUniforms, key: keyof CrtUniforms, raw: string): void {
  if (key === 'mask') {
    // An unimplemented mask name is ignored rather than guessed at.
    if (MASKS.has(raw as CrtUniforms['mask'])) target.mask = raw as CrtUniforms['mask'];
    return;
  }

  if (key === 'tint') {
    target.tint = parseTint(raw);
    return;
  }

  const value = Number.parseFloat(raw);
  if (Number.isFinite(value)) target[key] = value;
}

/** Accepts `1 0.72 0.28`, `none`, or a `#rrggbb`. */
export function parseTint(raw: string): [number, number, number] | null {
  if (raw === 'none') return null;

  if (raw.startsWith('#') && (raw.length === 7 || raw.length === 4)) {
    const expand = raw.length === 4;
    const at = (i: number): number => {
      const hex = expand ? raw[i + 1]!.repeat(2) : raw.slice(1 + i * 2, 3 + i * 2);
      return Number.parseInt(hex, 16) / 255;
    };
    const channels: [number, number, number] = [at(0), at(1), at(2)];
    return channels.some(Number.isNaN) ? null : channels;
  }

  const parts = raw.split(/[\s,]+/).map(Number.parseFloat);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return null;
  return [parts[0]!, parts[1]!, parts[2]!];
}

/**
 * Nonsense in a custom property should look wrong, not crash the page or hand
 * the GPU a NaN. Every uniform has a range it is allowed to occupy.
 */
function clamp(u: CrtUniforms): CrtUniforms {
  return {
    ...u,
    curvature: bound(u.curvature, 0, 1),
    scanlineDepth: bound(u.scanlineDepth, 0, 1),
    scanlinePitch: Math.max(1, u.scanlinePitch),
    persistence: bound(u.persistence, 0, 60),
    bloomThreshold: bound(u.bloomThreshold, 0, 1),
    bloomStrength: bound(u.bloomStrength, 0, 4),
    aberration: bound(u.aberration, 0, 10),
    vignette: bound(u.vignette, 0, 1),
    flicker: bound(u.flicker, 0, 1),
    roll: bound(u.roll, 0, 1),
  };
}

function bound(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}
