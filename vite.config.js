import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Saat development, request /api, /media, /admin diteruskan ke Django (port 8000)
// sehingga frontend memakai URL relatif yang sama seperti di produksi.
const backend = 'http://127.0.0.1:8000'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': backend,
      '/media': backend,
      '/admin': backend,
      '/static': backend,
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
