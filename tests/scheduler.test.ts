import { describe, expect, it } from 'vitest';
import { Scheduler, type SchedulerHost } from '../src/scheduler.js';

/** A hand-cranked rAF, so the loop can be stepped one frame at a time. */
function fakeHost() {
  let next = 1;
  const pending = new Map<number, (time: number) => void>();

  const host: SchedulerHost = {
    requestAnimationFrame(callback) {
      const handle = next++;
      pending.set(handle, callback);
      return handle;
    },
    cancelAnimationFrame(handle) {
      pending.delete(handle);
    },
  };

  const step = (time: number): void => {
    const callbacks = [...pending.values()];
    pending.clear();
    for (const callback of callbacks) callback(time);
  };

  return { host, step, get queued() { return pending.size; } };
}

describe('Scheduler', () => {
  it('runs one loop no matter how many screens register', () => {
    // Not destructured: `queued` is a getter, and spreading would freeze it at
    // its value now rather than tracking the queue.
    const raf = fakeHost();
    const scheduler = new Scheduler(raf.host);

    scheduler.add(() => undefined);
    scheduler.add(() => undefined);
    scheduler.add(() => undefined);

    expect(scheduler.size).toBe(3);
    expect(raf.queued).toBe(1);

    raf.step(16);
    expect(raf.queued).toBe(1);
  });

  it('passes the time in seconds, not milliseconds', () => {
    const { host, step } = fakeHost();
    const scheduler = new Scheduler(host);
    const seen: number[] = [];

    scheduler.add((time) => seen.push(time));
    step(1500);

    expect(seen).toEqual([1.5]);
  });

  it('stops dead when the last screen leaves', () => {
    const { host, step } = fakeHost();
    const scheduler = new Scheduler(host);

    const stop = scheduler.add(() => undefined);
    expect(scheduler.running).toBe(true);

    stop();
    expect(scheduler.size).toBe(0);
    expect(scheduler.running).toBe(false);

    step(16);
    expect(scheduler.running).toBe(false);
  });

  it('keeps running while other screens remain', () => {
    const { host } = fakeHost();
    const scheduler = new Scheduler(host);

    const stop = scheduler.add(() => undefined);
    scheduler.add(() => undefined);
    stop();

    expect(scheduler.running).toBe(true);
    expect(scheduler.size).toBe(1);
  });

  it('does not start a second loop when a screen is added mid-flight', () => {
    const raf = fakeHost();
    const scheduler = new Scheduler(raf.host);

    scheduler.add(() => undefined);
    scheduler.add(() => undefined);

    expect(raf.queued).toBe(1);
  });
});
