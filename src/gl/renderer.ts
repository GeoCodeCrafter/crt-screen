import type { CrtUniforms } from '../presets.js';
import { FRAGMENT_SHADER, MASK_IDS, VERTEX_SHADER } from './shaders.js';

/**
 * The GL plumbing: one context, one program, one full-screen triangle.
 *
 * Not unit tested - jsdom has no WebGL, and a mocked context would only assert
 * that this file calls the functions it obviously calls. Everything with a
 * decision in it is in uniforms.ts, which is tested. What this file owes the
 * rest of the library is honesty about failure: if there is no context, it says
 * so and the element renders its children plainly.
 */
export class Renderer {
  readonly #gl: WebGL2RenderingContext;
  readonly #program: WebGLProgram;
  readonly #locations: Record<string, WebGLUniformLocation | null>;

  private constructor(gl: WebGL2RenderingContext, program: WebGLProgram) {
    this.#gl = gl;
    this.#program = program;
    this.#locations = {};
    for (const name of [
      'uResolution',
      'uTime',
      'uScanlineDepth',
      'uScanlinePitch',
      'uMask',
      'uVignette',
      'uFlicker',
      'uTint',
      'uDpr',
    ]) {
      this.#locations[name] = gl.getUniformLocation(program, name);
    }
  }

  /** Returns null when WebGL2 is unavailable or the program will not link. */
  static create(canvas: HTMLCanvasElement): Renderer | null {
    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      premultipliedAlpha: false,
      // The overlay is redrawn every frame; keeping the buffer costs bandwidth.
      preserveDrawingBuffer: false,
    });
    if (!gl) return null;

    const program = link(gl);
    if (!program) return null;

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    // One oversized triangle covers the viewport with no index buffer.
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

    const position = gl.getAttribLocation(program, 'aPosition');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    return new Renderer(gl, program);
  }

  resize(width: number, height: number, dpr: number): void {
    const gl = this.#gl;
    gl.canvas.width = Math.max(1, Math.round(width * dpr));
    gl.canvas.height = Math.max(1, Math.round(height * dpr));
    gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
  }

  draw(uniforms: CrtUniforms, timeSeconds: number, dpr: number): void {
    const gl = this.#gl;
    const at = (name: string): WebGLUniformLocation | null => this.#locations[name] ?? null;

    gl.useProgram(this.#program);
    gl.uniform2f(at('uResolution'), gl.canvas.width, gl.canvas.height);
    gl.uniform1f(at('uTime'), timeSeconds);
    gl.uniform1f(at('uScanlineDepth'), uniforms.scanlineDepth);
    gl.uniform1f(at('uScanlinePitch'), uniforms.scanlinePitch);
    gl.uniform1i(at('uMask'), MASK_IDS[uniforms.mask] ?? 0);
    gl.uniform1f(at('uVignette'), uniforms.vignette);
    gl.uniform1f(at('uFlicker'), uniforms.flicker);
    gl.uniform1f(at('uDpr'), dpr);
    const tint = uniforms.tint ?? [1, 1, 1];
    gl.uniform3f(at('uTint'), tint[0], tint[1], tint[2]);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  dispose(): void {
    this.#gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
}

function link(gl: WebGL2RenderingContext): WebGLProgram | null {
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  if (!vertex || !fragment) return null;

  const program = gl.createProgram();
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn('[crt-screen] shader link failed:', gl.getProgramInfoLog(program));
    return null;
  }
  return program;
}

function compile(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.warn('[crt-screen] shader compile failed:', gl.getShaderInfoLog(shader));
    return null;
  }
  return shader;
}
