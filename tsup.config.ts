import { defineConfig } from 'tsup';

export default defineConfig([
  // Regular build
  {
    entry: ['src/index.ts'],
    format: ['esm', 'cjs'],
    dts: true,
    splitting: false,
    sourcemap: false,
    clean: true,
    outDir: 'dist',
  },
  // Minified build with terser
  {
    entry: ['src/index.ts'],
    format: ['esm', 'cjs'],
    dts: false,
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: false,
        drop_debugger: true,
        pure_funcs: ['console.debug'],
      },
      format: {
        comments: false,
      },
    },
    splitting: false,
    sourcemap: false,
    outDir: 'dist',
    outExtension({ format }) {
      return {
        js: format === 'esm' ? '.min.mjs' : '.min.js',
      };
    },
  },
]);

