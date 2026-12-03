import React, { lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles.css'

// /especiales  y  /especiales/<invitado>  -> invitación para invitados especiales.
// Cualquier otra ruta -> invitación original (sin cambios).
const Especial = lazy(() => import('./Especial.jsx'))
const esEspecial = /^\/especiales(\/|$)/.test(window.location.pathname)

createRoot(document.getElementById('root')).render(
  esEspecial ? (
    <Suspense fallback={null}>
      <Especial />
    </Suspense>
  ) : (
    <App />
  )
)
