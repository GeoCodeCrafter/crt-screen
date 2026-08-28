/**
 * One matchMedia store, read by every animated uniform.
 *
 * Flicker and roll are exactly the effects that trigger migraine and vestibular
 * symptoms, so this is not decoration-level politeness - it is the reason the
 * component is safe to put on a real site. The preference is watched rather than
 * sampled once, because people usually turn it on *because* something on the
 * page has just made them ill.
 */

export interface MediaQuery {
  matches: boolean;
  addEventListener?(type: 'change', listener: () => void): void;
  removeEventListener?(type: 'change', listener: () => void): void;
}

export type MatchMedia = (query: string) => MediaQuery;

const QUERY = '(prefers-reduced-motion: reduce)';

export class ReducedMotion {
  readonly #listeners = new Set<() => void>();
  readonly #query: MediaQuery | null;

  constructor(matchMedia?: MatchMedia) {
    // `window` existing does not guarantee `matchMedia` exists: older browsers
    // and some test environments provide one without the other, and reaching
    // straight for it there takes the whole page down over a decoration.
    const ambient =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia.bind(window)
        : undefined;

    const impl = matchMedia ?? ambient;
    this.#query = impl ? impl(QUERY) : null;

    this.#query?.addEventListener?.('change', () => {
      for (const listener of this.#listeners) listener();
    });
  }

  /** True when the viewer has asked for less movement. Defaults to false. */
  get matches(): boolean {
    return this.#query?.matches ?? false;
  }

  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }
}
