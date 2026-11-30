import App from '../App.jsx';
import { ToastProvider } from '../ui.jsx';

// Web pública: llega armada desde el servidor y después se vuelve interactiva
export default function PublicApp(props) {
  return (
    <ToastProvider>
      <App {...props} />
    </ToastProvider>
  );
}
