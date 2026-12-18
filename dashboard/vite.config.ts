import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  base: './',
  plugins: [react(), viteSingleFile()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '~types': path.resolve(__dirname, 'src/types'),
      '~components': path.resolve(__dirname, 'src/components'),
      '~features': path.resolve(__dirname, 'src/features'),
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
