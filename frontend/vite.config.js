import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': { target: 'http://localhost:3000', changeOrigin: true }
    }
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    minify: 'esbuild',
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor:  ['react', 'react-dom', 'react-router-dom'],
          redux:   ['@reduxjs/toolkit', 'react-redux'],
          query:   ['@tanstack/react-query'],
          ui:      ['lucide-react', 'react-hot-toast'],
        }
      }
    }
  },
  preview: {
    port: 5173
  }
});
