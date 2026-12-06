import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

// [NOMO-CHANGEPOINT] Future providers (router, theme, data) wrap <App /> here.

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)