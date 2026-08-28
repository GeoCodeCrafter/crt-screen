export { presets } from './presets.js';
export type { CrtUniforms, PresetName } from './presets.js';

/**
 * Registers <crt-screen>. Importing this module for its side effect is the
 * intended usage; `defineCrtScreen()` is exported for apps that register their
 * own elements explicitly.
 *
 * See PLAN.md: v0.1 is overlay mode only.
 */
export function defineCrtScreen(tagName = 'crt-screen'): void {
  if (typeof customElements === 'undefined') return;
  if (customElements.get(tagName)) return;
  // Element implementation lands in src/element.ts (v0.1 milestone).
}
