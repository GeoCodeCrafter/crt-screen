/**
 * The overlay shader.
 *
 * It outputs a *multiplier*, and the canvas is composited with
 * `mix-blend-mode: multiply`. That is what lets the effect sit over live,
 * interactive DOM without capturing it: white leaves a pixel alone, darker
 * values are the mask, the scanlines and the vignette. Nothing underneath is
 * touched, so text stays selectable and buttons stay clickable.
 *
 * Curvature is not here on purpose. Bending geometry requires the content as a
 * texture, which is texture mode - see PLAN.md v0.2.
 */

export const VERTEX_SHADER = `#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

export const FRAGMENT_SHADER = `#version 300 es
precision mediump float;

uniform vec2  uResolution;
uniform float uTime;
uniform float uScanlineDepth;
uniform float uScanlinePitch;
uniform int   uMask;          // 0 none, 1 aperture, 2 shadow, 3 dot-matrix
uniform float uVignette;
uniform float uFlicker;
uniform vec3  uTint;          // (1,1,1) leaves colour alone
uniform float uDpr;

out vec4 fragColour;

// Aperture grille: vertical RGB stripes, three device pixels wide.
vec3 apertureMask(float x) {
  int column = int(mod(x / uDpr, 3.0));
  if (column == 0) return vec3(1.0, 0.72, 0.72);
  if (column == 1) return vec3(0.72, 1.0, 0.72);
  return vec3(0.72, 0.72, 1.0);
}

// Shadow mask: the same triad, offset every other row, softer.
vec3 shadowMask(vec2 p) {
  float row = floor(p.y / (uDpr * 2.0));
  float shifted = p.x / uDpr + mod(row, 2.0) * 1.5;
  int column = int(mod(shifted, 3.0));
  vec3 triad = column == 0 ? vec3(1.0, 0.82, 0.82)
             : column == 1 ? vec3(0.82, 1.0, 0.82)
                           : vec3(0.82, 0.82, 1.0);
  return triad;
}

// Dot matrix: a hard grid with unlit gaps, no glow.
vec3 dotMatrix(vec2 p) {
  vec2 cell = mod(p / (uDpr * 3.0), 1.0);
  float lit = step(0.12, cell.x) * step(0.12, cell.y);
  return vec3(mix(0.55, 1.0, lit));
}

void main() {
  vec2 pixel = gl_FragCoord.xy;
  vec2 uv = pixel / uResolution;

  // Scanlines: a soft trough every uScanlinePitch device pixels.
  float phase = pixel.y / (uScanlinePitch * uDpr);
  float line  = 0.5 + 0.5 * cos(phase * 6.28318530718);
  float scan  = 1.0 - uScanlineDepth * line;

  vec3 mask = vec3(1.0);
  if (uMask == 1) mask = apertureMask(pixel.x);
  else if (uMask == 2) mask = shadowMask(pixel);
  else if (uMask == 3) mask = dotMatrix(pixel);

  // Vignette from the centre outwards, squared for a gentler shoulder.
  vec2 centred = uv - 0.5;
  float falloff = 1.0 - uVignette * dot(centred, centred) * 2.6;

  // Mains hum. Zero under prefers-reduced-motion, so this term vanishes.
  float hum = 1.0 - uFlicker * 0.5 * (0.5 + 0.5 * sin(uTime * 47.0));

  vec3 multiplier = mask * scan * falloff * hum * uTint;
  fragColour = vec4(clamp(multiplier, 0.0, 1.0), 1.0);
}
`;

export const MASK_IDS: Record<string, number> = {
  none: 0,
  aperture: 1,
  shadow: 2,
  'dot-matrix': 3,
};
