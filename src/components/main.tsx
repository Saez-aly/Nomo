import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import App from '../App'
import './index.css'

// [NOMO-CONFIG] TanStack Query global defaults.
// staleTime: how long cached data is considered fresh before a background refetch.
// gcTime:    how long unused cache entries are kept in memory before disposal.
// [NOMO-CHANGEPOINT] Tune these per-query in hooks as the app grows.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 30,       // 30 seconds
      gcTime:    1000 * 60 * 5,   // 5 minutes
    },
  },
});

// [NOMO-CHANGEPOINT] Future providers (theme, offline sync status) wrap <App /> here.
// Add them between <QueryClientProvider> and <App /> so every component can access them.

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </BrowserRouter>
  </React.StrictMode>,
)