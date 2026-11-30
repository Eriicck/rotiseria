import { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase.js';
import Admin from '../admin.jsx';
import { ToastProvider } from '../ui.jsx';
import { LOGIN_PATH } from '../routes.js';

// Guardián: solo entra quien inició sesión con Firebase
export default function PanelAdmin() {
  const [status, setStatus] = useState('checking'); // checking | ok

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) setStatus('ok');
      else window.location.replace(LOGIN_PATH);
    });
    return unsub;
  }, []);

  if (status !== 'ok') {
    return (
      <div className="min-h-dvh grid place-items-center bg-stone-50">
        <div className="w-8 h-8 border-2 border-rose-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  return (
    <ToastProvider>
      <Admin />
    </ToastProvider>
  );
}
