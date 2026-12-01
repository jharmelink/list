import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    coverage: {
      thresholds: {
        functions: 80,
        branches: 80,
        statements: 80,
        lines: 90,
      },
      include: ['src/**/*.ts'],
    },
  },
});
