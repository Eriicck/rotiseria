import Login from '../login.jsx';
import { ToastProvider } from '../ui.jsx';

export default function PanelLogin() {
  return (
    <ToastProvider>
      <Login />
    </ToastProvider>
  );
}
