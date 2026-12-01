import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    coverage: {
      thresholds: {
        functions: 100,
        branches: 100,
        statements: 100,
        lines: 100,
      },
      include: ['src/**/*.ts'],
    },
  },
});
