import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// [NOMO-TODO] Phase 1 / Step 3 — uncomment after Express backend exists.
// server: {
//   proxy: { '/api': { target: 'http://localhost:4000', changeOrigin: true } },
// },
export default defineConfig({
  plugins: [react()],
})