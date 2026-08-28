import { describe, expect, it, vi } from 'vitest';
import { ReducedMotion, type MatchMedia } from '../src/reduced-motion.js';

function fakeMedia(matches: boolean) {
  const listeners = new Set<() => void>();
  const query = {
    matches,
    addEventListener: (_type: 'change', listener: () => void) => listeners.add(listener),
    removeEventListener: (_type: 'change', listener: () => void) => listeners.delete(listener),
  };
  const matchMedia: MatchMedia = () => query;
  return { matchMedia, query, fire: () => listeners.forEach((l) => l()) };
}

describe('ReducedMotion', () => {
  it('reports the preference', () => {
    expect(new ReducedMotion(fakeMedia(true).matchMedia).matches).toBe(true);
    expect(new ReducedMotion(fakeMedia(false).matchMedia).matches).toBe(false);
  });

  it('asks for the right media feature', () => {
    const matchMedia = vi.fn(fakeMedia(false).matchMedia);
    new ReducedMotion(matchMedia);

    expect(matchMedia).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)');
  });

  it('notifies subscribers when the preference changes mid-session', () => {
    const media = fakeMedia(false);
    const store = new ReducedMotion(media.matchMedia);
    const listener = vi.fn();
    store.subscribe(listener);

    media.query.matches = true;
    media.fire();

    expect(listener).toHaveBeenCalledTimes(1);
    expect(store.matches).toBe(true);
  });

  it('stops notifying after unsubscribe', () => {
    const media = fakeMedia(false);
    const store = new ReducedMotion(media.matchMedia);
    const listener = vi.fn();

    store.subscribe(listener)();
    media.fire();

    expect(listener).not.toHaveBeenCalled();
  });

  it('defaults to "no preference" where matchMedia does not exist', () => {
    expect(new ReducedMotion(undefined as unknown as MatchMedia).matches).toBe(false);
  });
});
