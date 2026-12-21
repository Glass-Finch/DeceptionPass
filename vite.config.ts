import { defineConfig } from 'vite';
// Every shipped file gets a bare hash for a name, and nothing ships a source map.
const out = { entryFileNames: 'assets/[hash].js', chunkFileNames: 'assets/[hash].js', assetFileNames: 'assets/[hash][extname]' };
export default defineConfig({
  base: './',
  build: { target: 'es2022', sourcemap: false, rollupOptions: { output: out } },
});
