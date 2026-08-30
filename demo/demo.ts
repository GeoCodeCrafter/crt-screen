// Imported and called explicitly rather than relying on the module's side
// effect. package.json lists sideEffects as ./dist/index.js only, so when the
// demo imports the *source* Rollup considers it side-effect-free and drops the
// whole library - which it duly did, and the deployed demo was a blank page with
// no error to show for it.
import { defineCrtScreen } from '../src/index.js';

defineCrtScreen();

/**
 * The reduced-motion checkbox does not fake the media query - it sets the
 * animated uniforms to zero through the same custom properties a real user's
 * preference would, so the demo shows what those viewers actually get.
 */
const checkbox = document.getElementById('reduced') as HTMLInputElement | null;

checkbox?.addEventListener('change', () => {
  for (const screen of document.querySelectorAll<HTMLElement>('crt-screen')) {
    if (checkbox.checked) {
      screen.style.setProperty('--crt-flicker', '0');
      screen.style.setProperty('--crt-roll', '0');
    } else {
      screen.style.removeProperty('--crt-flicker');
      screen.style.removeProperty('--crt-roll');
    }
  }
});

document.addEventListener('crt-unsupported', () => {
  document.body.insertAdjacentHTML(
    'afterbegin',
    '<p role="status" style="padding:12px;background:#3a2a00">WebGL2 is unavailable here, ' +
      'so the panels below are showing their plain content. That is the intended fallback.</p>',
  );
});
