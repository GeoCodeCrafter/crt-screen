import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    include: ['tests/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/**/*.ts'],
      exclude: [
        'src/index.ts',
        'src/**/types.ts',
        // jsdom has no WebGL and no real layout. Mocking a GL context would only
        // assert that these files call the functions they obviously call, so
        // they are covered by the demo and, from v0.2, the e2e suite. Everything
        // with a decision in it lives in uniforms.ts and scheduler.ts.
        'src/gl/**',
        'src/element.ts',
      ],
      thresholds: { lines: 85, functions: 85, branches: 80, statements: 85 },
    },
  },
});
