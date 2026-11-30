import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword, onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase.js';
import { ADMIN_PATH } from './routes.js';

const AUTH_ERRORS = {
  'auth/invalid-credential': 'Email o contraseña incorrectos.',
  'auth/invalid-email': 'El email no es válido.',
  'auth/user-disabled': 'Esta cuenta está deshabilitada.',
  'auth/too-many-requests': 'Demasiados intentos. Esperá unos minutos.',
  'auth/network-request-failed': 'Sin conexión. Revisá internet.',
  'auth/operation-not-allowed': 'El ingreso con email no está activado en Firebase.',
  'auth/api-key-not-valid.-please-pass-a-valid-api-key.': 'Firebase Authentication no está activado en este proyecto.',
};

// --- ICONOS ---
const Icons = {
  User: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  Lock: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>,
  Eye: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>,
  EyeOff: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7c.44 0 .87-.03 1.28-.09"/><line x1="2" x2="22" y1="2" y2="22"/></svg>,
  ArrowRight: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>,
  Heart: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
};

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const navigate = useNavigate();

  // Si ya hay sesión abierta, entra directo al panel
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) navigate(ADMIN_PATH, { replace: true });
    });
    return unsub;
  }, [navigate]);

  // Login real con Firebase Authentication (email y contraseña)
  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      navigate(ADMIN_PATH, { replace: true });
    } catch (err) {
      console.error('Login error:', err.code, err.message);
      setError(AUTH_ERRORS[err.code] || `No se pudo ingresar (${err.code || 'error'}).`);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-dvh flex items-center justify-center relative overflow-hidden bg-stone-900 font-sans text-stone-900 px-4 py-[clamp(1.5rem,5svh,3rem)]">
      {/* FONDO */}
      <div className="absolute inset-0 z-0">
        <img src="https://images.unsplash.com/photo-1495147466023-ac5c588e2e94?q=80&w=2070&auto=format&fit=crop" alt="Background" className="w-full h-full object-cover opacity-40"/>
        <div className="absolute inset-0 bg-gradient-to-t from-stone-900 via-stone-900/70 to-stone-900/40" />
      </div>

      {/* TARJETA DE LOGIN */}
      <div className="relative z-10 w-full max-w-[min(28rem,100%)]">
        <div className="rise-in text-center mb-[clamp(1.25rem,4svh,2rem)]">
            <div className="inline-flex items-center justify-center w-[clamp(3rem,8svh,4rem)] h-[clamp(3rem,8svh,4rem)] rounded-full bg-gradient-to-br from-rose-400 to-rose-600 shadow-lg shadow-rose-500/30 mb-[clamp(0.75rem,3svh,1.5rem)] text-white">
                <Icons.Heart />
            </div>
            <h1 className="text-[clamp(1.9rem,3vw+1rem,2.5rem)] font-serif text-white tracking-tight mb-2">
                AL PASO <span className="text-rose-400 font-sans font-bold text-lg align-top">ADMIN</span>
            </h1>
            <p className="text-stone-300 text-sm font-light">Panel de gestión de pedidos</p>
        </div>

        <div className="rise-in bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-[clamp(1.25rem,4vw,2rem)] shadow-2xl" style={{ '--rise-delay': '150ms' }}>
            <form onSubmit={handleLogin} className="space-y-5">
                <div className="space-y-2">
                    <label htmlFor="lg-user" className="text-xs font-bold text-stone-200 uppercase tracking-wider ml-1">Email</label>
                    <div className="relative group">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 group-focus-within:text-rose-400 transition-colors"><Icons.User /></div>
                        <input id="lg-user" type="email" inputMode="email" autoComplete="username" autoCapitalize="none" placeholder="tu@email.com" required className="w-full bg-stone-900/50 border border-stone-600 text-white rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:border-rose-400 focus:ring-1 focus:ring-rose-400 transition-all placeholder:text-stone-500 text-base md:text-sm" value={email} onChange={(e) => setEmail(e.target.value)}/>
                    </div>
                </div>
                <div className="space-y-2">
                    <label htmlFor="lg-pass" className="text-xs font-bold text-stone-200 uppercase tracking-wider ml-1">Contraseña</label>
                    <div className="relative group">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 group-focus-within:text-rose-400 transition-colors"><Icons.Lock /></div>
                        <input id="lg-pass" autoComplete="current-password" type={showPassword ? "text" : "password"} placeholder="••••••••" className="w-full bg-stone-900/50 border border-stone-600 text-white rounded-xl py-3 pl-12 pr-12 focus:outline-none focus:border-rose-400 focus:ring-1 focus:ring-rose-400 transition-all placeholder:text-stone-500 text-base md:text-sm" value={password} onChange={(e) => setPassword(e.target.value)}/>
                        <button type="button" aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"} onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 hover:text-white transition-colors focus:outline-none">{showPassword ? <Icons.EyeOff /> : <Icons.Eye />}</button>
                    </div>
                </div>
                {error && (<div className="bg-rose-500/10 border border-rose-500/30 rounded-lg p-3 flex items-center gap-2 text-rose-200 text-sm toast-in"><span className="w-1.5 h-1.5 rounded-full bg-rose-500" />{error}</div>)}
                <button disabled={isLoading} type="submit" className="w-full bg-rose-500 text-white font-bold py-4 rounded-xl shadow-lg hover:bg-rose-600 hover:shadow-rose-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                    {isLoading ? (<div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />) : (<>INGRESAR <Icons.ArrowRight /></>)}
                </button>
            </form>
        </div>
        <div className="rise-in mt-[clamp(1rem,4svh,2rem)] text-center" style={{ '--rise-delay': '300ms' }}>
            <p className="text-stone-400 text-xs">&copy; {new Date().getFullYear()} Rotisería Al Paso. SaaS by <span className="text-rose-400 font-bold">Erick Dev</span></p>
        </div>
      </div>
    </div>
  );
}