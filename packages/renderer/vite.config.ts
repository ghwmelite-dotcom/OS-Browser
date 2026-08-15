import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom'],
          'vendor-zustand': ['zustand'],
        }
      }
    }
  },
  resolve: { alias: { '@': path.resolve(__dirname, 'src') } },
  define: {
    // matrix-js-sdk expects `global` to exist (Node.js convention)
    global: 'globalThis',
  },

});
