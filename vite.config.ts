import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';

export default defineConfig({
  build: {
    lib: {
      entry: resolve(import.meta.dirname, 'src/index.ts'),
      name: 'List',
      formats: ['es'],
      fileName: 'index',
    },
    sourcemap: true,
  },
  resolve: {
    alias: {
      '~': resolve(import.meta.dirname, 'src'),
    },
    extensions: ['.ts'],
  },
  plugins: [dts({ tsconfigPath: './tsconfig.build.json', bundleTypes: true })],
});
