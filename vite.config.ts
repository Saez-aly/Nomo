import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Typed here because @types/node is too new for TypeScript 4.9 (see tsconfig.json).
declare const process: { cwd(): string; chdir(dir: string): void }

// Windows: a terminal opened in "c:\…" (lowercase drive) makes Vitest 0.34 find
// no tests ("No test suite found"). An uppercase drive letter fixes it.
// [NOMO-CHANGEPOINT] Remove after upgrading Vitest (D-005: Vite 4 pinned for now).
process.chdir(process.cwd().replace(/^[a-z](?=:)/, (d) => d.toUpperCase()))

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
