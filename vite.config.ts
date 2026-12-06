import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// [NOMO-CONFIG] Vite development server configuration.
// [NOMO-CHANGEPOINT] Phase 14: remove the proxy block; production frontend
// will be served from the same origin as the API, or a CDN with API rewrites.
export default defineConfig({
  plugins: [react()],
  server: {
    // Proxy /api/* from the Vite dev server (port 5173) to Express (port 4000).
    // This means fetch('/api/health') in the browser hits localhost:4000/api/health.
    proxy: {
      '/api': {
        target:       'http://localhost:4000',
        changeOrigin: true,
      },
    },
  },
})
