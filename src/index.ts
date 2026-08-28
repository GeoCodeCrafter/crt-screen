import { CrtScreenElement } from './element.js';

export { presets } from './presets.js';
export type { CrtUniforms, PresetName } from './presets.js';
export { resolveUniforms, parseTint } from './uniforms.js';
export { ReducedMotion } from './reduced-motion.js';
export { Scheduler, scheduler } from './scheduler.js';
export { CrtScreenElement } from './element.js';

/**
 * Registers `<crt-screen>`. Importing this module for its side effect is the
 * intended usage; call this directly if you would rather choose the tag name or
 * register it yourself.
 */
export function defineCrtScreen(tagName = 'crt-screen'): void {
  if (typeof customElements === 'undefined') return;
  if (customElements.get(tagName)) return;
  customElements.define(tagName, CrtScreenElement);
}

defineCrtScreen();
