import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Saat development, request /api, /media, /admin diteruskan ke Django (port 8000)
// sehingga frontend memakai URL relatif yang sama seperti di produksi.
const backend = 'https://backend.ruditourguide.com'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': { target: backend, changeOrigin: true },
      '/media': { target: backend, changeOrigin: true },
      '/admin': { target: backend, changeOrigin: true },
      '/static': { target: backend, changeOrigin: true },
    },
  },
  preview: {
    proxy: {
      '/api': { target: backend, changeOrigin: true },
      '/media': { target: backend, changeOrigin: true },
      '/admin': { target: backend, changeOrigin: true },
      '/static': { target: backend, changeOrigin: true },
    },
  },
  ssgOptions: {
    script: 'async',
    formatting: 'none',
    dirStyle: 'flat',
    includedRoutes(paths) {
      // Jangan prerender halaman admin/login privat ke HTML statis publik (tetap tersedia via SPA fallback + noindex)
      return paths.filter((p) => !p.startsWith('/kelola') && !p.startsWith('/login'))
    },
  },
  build: {
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react-router-dom') || id.includes('react-dom') || id.includes('/react/')) {
              return 'vendor'
            }
          }
        },
      },
    },
  },
})
