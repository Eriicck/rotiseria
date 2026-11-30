import React, { Suspense, lazy } from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import App from './App.jsx'
import { ToastProvider } from './ui.jsx'
import { LOGIN_PATH, ADMIN_PATH } from './routes.js'
import './index.css'

// Login y Admin se descargan solo cuando se entra a esas rutas,
// así la web pública carga más rápido.
const Login = lazy(() => import('./login.jsx'))
const Admin = lazy(() => import('./admin.jsx'))

const PanelLoading = () => (
  <div className="min-h-dvh flex items-center justify-center bg-stone-900">
    <div className="w-8 h-8 border-2 border-rose-400 border-t-transparent rounded-full animate-spin" />
  </div>
)

// --- RENDERIZADO PRINCIPAL ---
// /login y /admin ya no existen: cualquier ruta desconocida vuelve al inicio.
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ToastProvider>
        <Routes>
          <Route path="/" element={<App />} />
          <Route path={LOGIN_PATH} element={<Suspense fallback={<PanelLoading />}><Login /></Suspense>} />
          <Route path={ADMIN_PATH} element={<Suspense fallback={<PanelLoading />}><Admin /></Suspense>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </ToastProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
