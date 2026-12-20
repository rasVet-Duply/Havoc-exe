import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { tanstackRouter } from '@tanstack/router-plugin/vite';
import path from 'node:path';

export default defineConfig({
  base: './',
  plugins: [tanstackRouter({ target: 'react', autoCodeSplitting: false }), react()],
  resolve: {
    alias: {
      '@project/components': path.resolve(__dirname, 'src/ui-kit'),
      '@': path.resolve(__dirname, 'src'),
    },
  },
  build: { outDir: 'dist', chunkSizeWarningLimit: 1500 },
});
