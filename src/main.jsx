import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

// Importamos tus 3 pantallas principales
import App from './App.jsx'
import Login from './login.jsx'
import Admin from './admin.jsx'

// Importamos los estilos globales de Tailwind
import './index.css'

// --- COMPONENTE DE SEGURIDAD (GUARDIÁN) ---
const ProtectedRoute = ({ children }) => {
  // Asegúrate de que aquí diga 'roti_auth' con "o"
  const isAuthenticated = localStorage.getItem('roti_auth') === 'true';
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

// --- RENDERIZADO PRINCIPAL ---
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin" element={<ProtectedRoute><Admin /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
)