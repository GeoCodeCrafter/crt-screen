/**
 * One animation loop for every screen on the page.
 *
 * Ten `<crt-screen>` elements must not mean ten requestAnimationFrame loops -
 * that is the difference between a component you can use in a layout and a
 * component that is only ever used once in a demo. The loop starts when the
 * first screen registers and stops dead when the last one leaves.
 */

export type Frame = (timeSeconds: number) => void;

export interface SchedulerHost {
  requestAnimationFrame(callback: (time: number) => void): number;
  cancelAnimationFrame(handle: number): void;
}

export class Scheduler {
  readonly #frames = new Set<Frame>();
  readonly #host: SchedulerHost;
  #handle: number | null = null;

  constructor(host?: SchedulerHost) {
    this.#host =
      host ??
      (typeof window !== 'undefined'
        ? {
            requestAnimationFrame: window.requestAnimationFrame.bind(window),
            cancelAnimationFrame: window.cancelAnimationFrame.bind(window),
          }
        : { requestAnimationFrame: () => 0, cancelAnimationFrame: () => undefined });
  }

  get running(): boolean {
    return this.#handle !== null;
  }

  get size(): number {
    return this.#frames.size;
  }

  add(frame: Frame): () => void {
    this.#frames.add(frame);
    this.#start();
    return () => this.remove(frame);
  }

  remove(frame: Frame): void {
    this.#frames.delete(frame);
    if (this.#frames.size === 0) this.#stop();
  }

  #start(): void {
    if (this.#handle !== null) return;

    const tick = (time: number): void => {
      const seconds = time / 1000;
      for (const frame of this.#frames) frame(seconds);
      if (this.#frames.size > 0) {
        this.#handle = this.#host.requestAnimationFrame(tick);
      } else {
        this.#handle = null;
      }
    };

    this.#handle = this.#host.requestAnimationFrame(tick);
  }

  #stop(): void {
    if (this.#handle === null) return;
    this.#host.cancelAnimationFrame(this.#handle);
    this.#handle = null;
  }
}

/** The page-wide instance every element shares. */
export const scheduler = new Scheduler();
