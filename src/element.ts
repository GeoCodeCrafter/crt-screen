import { Renderer } from './gl/renderer.js';
import { ReducedMotion } from './reduced-motion.js';
import { scheduler } from './scheduler.js';
import { resolveUniforms } from './uniforms.js';

/**
 * `<crt-screen>` - overlay mode.
 *
 * The children are slotted and left completely alone: still in the document,
 * still interactive, still in the accessibility tree. A canvas sits above them
 * with `mix-blend-mode: multiply` and `pointer-events: none`, and the shader
 * writes a multiplier into it. That is the whole trick, and it is why this can
 * go on a real page rather than a demo.
 *
 * If WebGL is missing or the program will not link, the canvas is removed and
 * the children render plainly. The effect is decoration, and decoration must
 * degrade like decoration.
 */
export class CrtScreenElement extends HTMLElement {
  static readonly observedAttributes = ['preset', 'mode'];

  #canvas: HTMLCanvasElement | null = null;
  #renderer: Renderer | null = null;
  #stopFrame: (() => void) | null = null;
  #unsubscribe: (() => void) | null = null;
  #resizeObserver: ResizeObserver | null = null;
  #reducedMotion = new ReducedMotion();

  connectedCallback(): void {
    if (!this.shadowRoot) this.#build();
    this.#startRendering();
  }

  disconnectedCallback(): void {
    this.#teardown();
  }

  attributeChangedCallback(): void {
    if (this.isConnected) this.#draw(0);
  }

  #build(): void {
    const root = this.attachShadow({ mode: 'open' });

    const style = document.createElement('style');
    style.textContent = `
      :host { position: relative; display: block; isolation: isolate; }
      canvas {
        position: absolute; inset: 0; width: 100%; height: 100%;
        pointer-events: none; mix-blend-mode: multiply; z-index: 1;
      }
    `;

    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    this.#canvas = canvas;

    root.append(style, document.createElement('slot'), canvas);
  }

  #startRendering(): void {
    const canvas = this.#canvas;
    if (!canvas) return;

    this.#renderer = Renderer.create(canvas);
    if (!this.#renderer) {
      // No WebGL: leave the content exactly as it is.
      canvas.remove();
      this.dispatchEvent(new CustomEvent('crt-unsupported', { bubbles: true }));
      return;
    }

    this.#resize();
    this.#resizeObserver = new ResizeObserver(() => this.#resize());
    this.#resizeObserver.observe(this);

    this.#unsubscribe = this.#reducedMotion.subscribe(() => this.#draw(0));
    this.#stopFrame = scheduler.add((time) => this.#draw(time));
  }

  #resize(): void {
    const rect = this.getBoundingClientRect();
    this.#renderer?.resize(rect.width, rect.height, window.devicePixelRatio || 1);
  }

  #draw(timeSeconds: number): void {
    if (!this.#renderer) return;
    const uniforms = resolveUniforms({
      preset: this.getAttribute('preset'),
      css: (property) => getComputedStyle(this).getPropertyValue(property),
      reducedMotion: this.#reducedMotion.matches,
    });
    this.#renderer.draw(uniforms, timeSeconds, window.devicePixelRatio || 1);
  }

  #teardown(): void {
    this.#stopFrame?.();
    this.#unsubscribe?.();
    this.#resizeObserver?.disconnect();
    this.#renderer?.dispose();
    this.#stopFrame = null;
    this.#unsubscribe = null;
    this.#resizeObserver = null;
    this.#renderer = null;
  }
}
