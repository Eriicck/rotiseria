import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

/* ============================================================
   REVEAL: aparece suave cuando entra en pantalla al hacer scroll
   ============================================================ */
export function Reveal({ as = 'div', variant = '', delay = 0, className = '', style, children, ...rest }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Sin soporte: se muestra directo
    if (typeof IntersectionObserver === 'undefined') { el.classList.add('is-visible'); return; }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) { el.classList.add('is-visible'); io.disconnect(); }
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const Tag = as;
  return (
    <Tag
      ref={ref}
      className={`reveal ${variant ? `reveal-${variant}` : ''} ${className}`}
      style={{ '--reveal-delay': `${delay}ms`, ...(style || {}) }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/* ============================================================
   AVISOS DENTRO DE LA PÁGINA (reemplazan alert / confirm)
   ============================================================ */
const ToastContext = createContext(null);

const TONES = {
  success: { box: 'bg-emerald-50 border-emerald-200 text-emerald-800', dot: 'bg-emerald-500' },
  error:   { box: 'bg-red-50 border-red-200 text-red-800',             dot: 'bg-red-500' },
  info:    { box: 'bg-white border-stone-200 text-stone-700',          dot: 'bg-rose-500' },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [confirmState, setConfirmState] = useState(null);

  const dismiss = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  const notify = useCallback((message, tone = 'info', ms = 3500) => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setToasts((t) => [...t, { id, message, tone }]);
    if (ms) setTimeout(() => dismiss(id), ms);
  }, [dismiss]);

  // Devuelve una promesa: true si confirma, false si cancela
  const confirm = useCallback((opts) => new Promise((resolve) => {
    setConfirmState({
      title: opts.title || '¿Estás seguro?',
      message: opts.message || '',
      confirmLabel: opts.confirmLabel || 'Confirmar',
      danger: !!opts.danger,
      resolve,
    });
  }), []);

  const closeConfirm = (value) => {
    confirmState?.resolve(value);
    setConfirmState(null);
  };

  useEffect(() => {
    if (!confirmState) return;
    const onKey = (e) => { if (e.key === 'Escape') closeConfirm(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <ToastContext.Provider value={{ notify, confirm }}>
      {children}

      {/* Pila de avisos */}
      <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] flex flex-col gap-2 w-[min(92vw,24rem)] pointer-events-none" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} role="status" className={`toast-in pointer-events-auto flex items-start gap-3 border rounded-2xl px-4 py-3 shadow-lg text-sm font-medium ${TONES[t.tone]?.box || TONES.info.box}`}>
            <span className={`mt-1.5 w-2 h-2 rounded-full flex-shrink-0 ${TONES[t.tone]?.dot || TONES.info.dot}`} />
            <span className="flex-grow">{t.message}</span>
            <button onClick={() => dismiss(t.id)} className="opacity-50 hover:opacity-100 leading-none text-lg" aria-label="Cerrar aviso">×</button>
          </div>
        ))}
      </div>

      {/* Cuadro de confirmación */}
      {confirmState && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-sm animate-fade-in" onClick={() => closeConfirm(false)}>
          <div role="alertdialog" aria-modal="true" className="toast-in bg-white w-full max-w-sm rounded-3xl shadow-xl p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-display font-extrabold text-stone-800">{confirmState.title}</h3>
            {confirmState.message && <p className="text-sm text-stone-500 mt-2 leading-relaxed whitespace-pre-line max-h-[50dvh] overflow-y-auto">{confirmState.message}</p>}
            <div className="flex gap-3 mt-6">
              <button onClick={() => closeConfirm(false)} className="flex-1 py-3 font-bold text-stone-500 bg-stone-50 hover:bg-stone-100 rounded-xl transition-colors text-sm">Cancelar</button>
              <button autoFocus onClick={() => closeConfirm(true)} className={`flex-1 py-3 font-bold text-white rounded-xl transition-colors text-sm shadow-sm ${confirmState.danger ? 'bg-red-500 hover:bg-red-600' : 'bg-rose-500 hover:bg-rose-600'}`}>{confirmState.confirmLabel}</button>
            </div>
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast debe usarse dentro de <ToastProvider>');
  return ctx;
}
