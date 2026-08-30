import { defineConfig } from 'vite';

// Only builds the demo for GitHub Pages. The library itself is built by tsup.
export default defineConfig({
  root: 'demo',
  // Project pages are served from /<repo>/, so asset URLs have to be relative.
  base: './',
  build: {
    outDir: '../dist-demo',
    emptyOutDir: true,
    target: 'es2022',
  },
});
