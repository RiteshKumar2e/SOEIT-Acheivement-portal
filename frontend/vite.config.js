import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'https://soeit-acheivement-portal-backend.vercel.app',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'https://soeit-acheivement-portal-backend.vercel.app',
        changeOrigin: true,
      },
    },
  },
  optimizeDeps: {
    include: ['jspdf', 'jspdf-autotable', 'xlsx'],
  },
  esbuild: {
    drop: ['console', 'debugger'],
  },
  build: {
    rollupOptions: {
      output: {
        // Only libraries every page needs share a chunk. jspdf/xlsx (exports) stay in the lazy
        // admin pages that import them, so public pages never download them.
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom', 'axios', 'react-hot-toast'],
        },
      },
    },
    chunkSizeWarningLimit: 1000,
    cssCodeSplit: true,
    minify: true, // Uses esbuild by default
  },
})
