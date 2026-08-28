import { defineConfig } from 'tsup';

export default defineConfig({
  entry: { index: 'src/index.ts' },
  format: ['esm', 'cjs'],
  dts: true,
  sourcemap: true,
  clean: true,
  treeshake: true,
  // Size is a stated goal in PLAN.md: under 12 kB gzipped for v0.3.
  metafile: true,
});
