import React, { useEffect, useState } from 'react';
import { signInWithEmailAndPassword, onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase.js';
import { ADMIN_PATH } from './routes.js';

const AUTH_ERRORS = {
  'auth/invalid-credential': 'Email o contraseña incorrectos.',
  'auth/wrong-password': 'Email o contraseña incorrectos.',
  'auth/user-not-found': 'Email o contraseña incorrectos.',
  'auth/invalid-email': 'El email no es válido.',
  'auth/missing-password': 'Escribí tu contraseña.',
  'auth/user-disabled': 'Esta cuenta está deshabilitada.',
  'auth/too-many-requests': 'Demasiados intentos. Esperá unos minutos.',
  'auth/network-request-failed': 'Sin conexión. Revisá internet.',
  'auth/operation-not-allowed': 'El ingreso con email no está activado en Firebase.',
  'auth/configuration-not-found': 'Firebase Authentication no está activado en este proyecto.',
  'auth/api-key-not-valid.-please-pass-a-valid-api-key.': 'Firebase Authentication no está activado en este proyecto.',
};

// --- ICONOS ---
const Icons = {
  User: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  Lock: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>,
  Eye: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>,
  EyeOff: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7c.44 0 .87-.03 1.28-.09"/><line x1="2" x2="22" y1="2" y2="22"/></svg>,
  ArrowRight: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>,
};

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  

  // Si ya hay sesión abierta, entra directo al panel
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) window.location.replace(ADMIN_PATH);
    });
    return unsub;
  }, []);

  // Ingreso real con Firebase Authentication (email y contraseña)
  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      window.location.replace(ADMIN_PATH);
    } catch (err) {
      console.error('Login error:', err.code);
      setError(AUTH_ERRORS[err.code] || `No se pudo ingresar (${err.code || 'error'}).`);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-dvh flex items-center justify-center relative overflow-hidden bg-ink font-sans text-ink px-4 py-[clamp(1.5rem,5svh,3rem)]">
      {/* FONDO */}
      <div className="absolute inset-0 z-0">
        <img src="https://images.unsplash.com/photo-1599921841143-819065a55cc6?q=80&w=1800&auto=format&fit=crop" alt="Background" className="w-full h-full object-cover opacity-40"/>
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/80 to-ink/50" />
      </div>

      {/* TARJETA DE LOGIN */}
      <div className="relative z-10 w-full max-w-[min(28rem,100%)]">
        <div className="rise-in text-center mb-[clamp(1.25rem,4svh,2rem)]">
            <h1 className="font-display font-extrabold text-white tracking-tight text-[clamp(2.4rem,4vw+1rem,3.5rem)] leading-none">
                AL PASO<span className="text-rose-500">.</span>
            </h1>
            <span className="inline-block mt-3 text-[11px] font-bold uppercase tracking-[0.2em] text-white bg-rose-500 px-2.5 py-1 rounded-full">Panel</span>
            <p className="text-stone-300 text-sm mt-3">Gestión del menú y los precios</p>
        </div>

        <div className="rise-in bg-ink/70 backdrop-blur-xl border border-white/15 rounded-[28px] p-[clamp(1.25rem,4vw,2rem)] shadow-2xl" style={{ '--rise-delay': '150ms' }}>
            <form onSubmit={handleLogin} className="space-y-5">
                <div className="space-y-2">
                    <label htmlFor="lg-user" className="text-[13px] font-semibold text-stone-200 ml-1">Email</label>
                    <div className="relative group">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 group-focus-within:text-rose-500 transition-colors"><Icons.User /></div>
                        <input id="lg-user" type="email" inputMode="email" autoComplete="username" autoCapitalize="none" placeholder="tu@email.com" required className="w-full bg-black/30 border border-white/15 text-white rounded-xl h-12 pl-12 pr-4 focus:outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-500/20 transition-all placeholder:text-stone-500 text-base md:text-sm" value={email} onChange={(e) => setEmail(e.target.value)}/>
                    </div>
                </div>
                <div className="space-y-2">
                    <label htmlFor="lg-pass" className="text-[13px] font-semibold text-stone-200 ml-1">Contraseña</label>
                    <div className="relative group">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 group-focus-within:text-rose-500 transition-colors"><Icons.Lock /></div>
                        <input id="lg-pass" autoComplete="current-password" type={showPassword ? "text" : "password"} placeholder="••••••••" className="w-full bg-black/30 border border-white/15 text-white rounded-xl h-12 pl-12 pr-12 focus:outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-500/20 transition-all placeholder:text-stone-500 text-base md:text-sm" value={password} onChange={(e) => setPassword(e.target.value)}/>
                        <button type="button" aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"} onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 hover:text-white transition-colors focus:outline-none">{showPassword ? <Icons.EyeOff /> : <Icons.Eye />}</button>
                    </div>
                </div>
                {error && (<div className="bg-rose-500/10 border border-rose-500/30 rounded-lg p-3 flex items-center gap-2 text-rose-200 text-sm toast-in"><span className="w-1.5 h-1.5 rounded-full bg-rose-500" />{error}</div>)}
                <button disabled={isLoading} type="submit" className="w-full bg-rose-500 text-white font-bold h-14 rounded-full hover:bg-rose-400 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                    {isLoading ? (<div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />) : (<>Ingresar <Icons.ArrowRight /></>)}
                </button>
            </form>
        </div>
        <div className="rise-in mt-[clamp(1rem,4svh,2rem)] text-center" style={{ '--rise-delay': '300ms' }}>
            <p className="text-stone-400 text-xs">&copy; {new Date().getFullYear()} Rotisería Al Paso. SaaS by <span className="text-stone-200 font-semibold">Erick Dev</span></p>
        </div>
      </div>
    </div>
  );
}