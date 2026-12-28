import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from '@tanstack/react-router'
import { getRouter } from './router'
import './base.css'
import './classroom.css'
import './dark.css'

// Lets the app install to a home screen and work offline. Only in builds: in development it would cache stale code.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => { navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {}) })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={getRouter()} />
  </StrictMode>,
)
