import { useSyncExternalStore } from 'react';
import Admin from '../admin.jsx';
import { ToastProvider } from '../ui.jsx';
import { LOGIN_PATH } from '../routes.js';

const readAuth = () => localStorage.getItem('roti_auth') === 'true';

// Guardián: si no hay sesión, vuelve al ingreso
export default function PanelAdmin() {
  const ok = useSyncExternalStore(() => () => {}, readAuth, () => false);
  if (!ok) {
    if (typeof window !== 'undefined') window.location.replace(LOGIN_PATH);
    return null;
  }
  return (
    <ToastProvider>
      <Admin />
    </ToastProvider>
  );
}
