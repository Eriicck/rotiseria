import React, { useState, useEffect, useMemo, useRef, useCallback, useSyncExternalStore } from 'react';
import { initializeApp, getApps } from "firebase/app";
import { getFirestore, collection, onSnapshot, doc } from 'firebase/firestore';
import { Reveal, useToast } from './ui.jsx';
import { curarMenu, esEmpanadaPorUnidad } from './menu.js';

/* ============================================================
   CONFIGURACIÓN
   ============================================================ */
const firebaseConfig = {
  apiKey: "AIzaSyCiymF8VaRwBkexOpM7kLQvwh7PzP2kgkE",
  authDomain: "rotiserias-react.firebaseapp.com",
  projectId: "rotiserias-react",
  storageBucket: "rotiserias-react.firebasestorage.app",
  messagingSenderId: "113354389545",
  appId: "1:113354389545:web:b3378a1f9f2116b09b8438",
  measurementId: "G-NPS9SJFNX4"
};
const appFirebase = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
const db = getFirestore(appFirebase);

const WHATSAPP_NUMBER = "5491138768032";
const WHATSAPP_DISPLAY = "11 3876-8032";
const WHATSAPP_HELLO = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('¡Hola Rotisería Al Paso! Quiero hacer una consulta.')}`;
const INSTAGRAM = "rotiseriaalpaso";

const HERO_IMAGES = [
  "https://images.unsplash.com/photo-1599921841143-819065a55cc6?q=80&w=1800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=1800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=1800&auto=format&fit=crop",
];
const FALLBACK_IMG = "https://images.unsplash.com/photo-1495147466023-ac5c588e2e94?q=80&w=600&auto=format&fit=crop";

// Combos de empanadas (mismo negocio que antes)
const EMPANADA_OPTIONS = [
  { key: '1',  label: '1 unidad',        suffix: ' (1 unid.)',   qty: 1,  discount: 0 },
  { key: '3',  label: '3 unidades',      suffix: ' (3 unid.)',   qty: 3,  discount: 0 },
  { key: '6',  label: 'Media docena',    suffix: ' (Media Doc.)', qty: 6,  discount: 0.10 },
  { key: '12', label: 'Docena',          suffix: ' (1 Docena)',  qty: 12, discount: 0.15 },
];

const money = (n) => `$${Number(n || 0).toLocaleString('es-AR')}`;

/* ============================================================
   ÍCONOS (trazo, 24px)
   ============================================================ */
const Svg = ({ children, size = 20, className = '', strokeWidth = 2 }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">{children}</svg>
);
const I = {
  Bag:    (p) => <Svg {...p}><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></Svg>,
  Search: (p) => <Svg {...p}><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></Svg>,
  Plus:   (p) => <Svg strokeWidth={2.5} {...p}><path d="M5 12h14"/><path d="M12 5v14"/></Svg>,
  Minus:  (p) => <Svg strokeWidth={2.5} {...p}><path d="M5 12h14"/></Svg>,
  X:      (p) => <Svg {...p}><path d="M18 6 6 18"/><path d="m6 6 12 12"/></Svg>,
  Back:   (p) => <Svg {...p}><path d="m15 18-6-6 6-6"/></Svg>,
  Arrow:  (p) => <Svg {...p}><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></Svg>,
  Bike:   (p) => <Svg {...p}><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm-3 11.5V14l-3-3 4-3 2 3h2"/></Svg>,
  Store:  (p) => <Svg {...p}><path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/></Svg>,
  Cash:   (p) => <Svg {...p}><rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/></Svg>,
  Card:   (p) => <Svg {...p}><rect width="20" height="14" x="2" y="5" rx="2"/><path d="M2 10h20"/></Svg>,
  Check:  (p) => <Svg strokeWidth={2.5} {...p}><path d="M20 6 9 17l-5-5"/></Svg>,
  Trash:  (p) => <Svg {...p}><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></Svg>,
  Insta:  (p) => <Svg {...p}><rect width="20" height="20" x="2" y="2" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><path d="M17.5 6.5h.01"/></Svg>,
  Code:   (p) => <Svg {...p}><path d="m16 18 6-6-6-6"/><path d="m8 6-6 6 6 6"/></Svg>,
  Wa: ({ size = 20, className = '' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.008-.57-.008-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
  ),
};

/* ============================================================
   HOJA DESLIZABLE: abajo en celular, lateral en escritorio
   ============================================================ */
function Sheet({ open, onClose, side = true, labelledBy, children }) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [open, onClose]);

  if (!open) return null;
  const grip = <div className="md:hidden flex justify-center pt-2.5 pb-1"><span className="w-10 h-1.5 rounded-full bg-stone-300" /></div>;
  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-labelledby={labelledBy}>
      <div className="sheet-backdrop absolute inset-0 bg-ink/55 backdrop-blur-[2px]" onClick={onClose} />
      {side ? (
        <div className="sheet-panel sheet-side absolute inset-x-0 bottom-0 max-h-[88svh] max-h-[88dvh] bg-[#fafaf9] rounded-t-[24px] flex flex-col shadow-2xl md:left-auto md:right-4 md:bottom-4 md:w-[min(25rem,calc(100vw-2rem))] md:max-h-[min(46rem,calc(100dvh-2rem))] md:rounded-[24px]">
          {grip}{children}
        </div>
      ) : (
        <div className="absolute inset-0 flex items-end md:items-center md:justify-center md:p-6 pointer-events-none">
          <div className="sheet-panel pointer-events-auto relative w-full md:w-[min(25rem,calc(100vw-3rem))] max-h-[88svh] max-h-[88dvh] bg-[#fafaf9] rounded-t-[24px] md:rounded-[24px] flex flex-col shadow-2xl">
            {grip}{children}
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================================
   ¿ES ESCRITORIO? (escucha cambios de tamaño)
   ============================================================ */
function useMediaQuery(query) {
  return useSyncExternalStore(
    (cb) => { const m = window.matchMedia(query); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb); },
    () => window.matchMedia(query).matches,
    () => false
  );
}

/* ============================================================
   CHECKOUT EN ESCRITORIO: modal centrado de 2 columnas
   ============================================================ */
function CheckoutDialog({ open, onClose, children }) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey); };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4" role="dialog" aria-modal="true" aria-labelledby="checkout-title">
      <div className="sheet-backdrop absolute inset-0 bg-ink/55 backdrop-blur-[2px]" onClick={onClose} />
      <div className="toast-in relative w-[min(60rem,100%)] max-h-[calc(100svh-2rem)] max-h-[calc(100dvh-2rem)] bg-white rounded-[1.25rem] shadow-2xl overflow-hidden flex flex-col">
        {children}
      </div>
    </div>
  );
}

/* ============================================================
   CONTADOR (− 2 +)
   ============================================================ */
function Stepper({ qty, onMinus, onPlus, dark = true, size = 'md' }) {
  const h = size === 'sm' ? 'h-8' : 'h-9';
  const b = size === 'sm' ? 'w-8' : 'w-9';
  return (
    <div className={`inline-flex items-center ${h} rounded-full ${dark ? 'bg-ink text-white' : 'bg-white text-ink border border-stone-300'} shadow-sm`}>
      <button type="button" onClick={onMinus} className={`${b} ${h} grid place-items-center rounded-full hover:bg-white/10`} aria-label="Quitar uno">
        {qty === 1 ? <I.Trash size={15} /> : <I.Minus size={15} />}
      </button>
      <span key={qty} className="pop min-w-[1.5rem] text-center text-sm font-bold tabular-nums">{qty}</span>
      <button type="button" onClick={onPlus} className={`${b} ${h} grid place-items-center rounded-full hover:bg-white/10`} aria-label="Agregar uno">
        <I.Plus size={15} />
      </button>
    </div>
  );
}

/* ============================================================
   TARJETA DE PRODUCTO (horizontal, estilo apps de delivery)
   ============================================================ */
function ProductCard({ product, image, qty, combos, onAdd, onMinus }) {
  const isEmpanada = esEmpanadaPorUnidad(product);
  return (
    <article className="group relative flex gap-4 p-3.5 sm:p-4 bg-white rounded-2xl border border-stone-200/80 hover:border-stone-300 hover:shadow-[0_8px_30px_-12px_rgba(27,23,20,0.25)] transition-all duration-300 h-full">
      <button type="button" onClick={onAdd} className="absolute inset-0 rounded-2xl z-0" aria-label={`Agregar ${product.name}`} />
      <div className="relative z-[1] flex-1 min-w-0 flex flex-col pointer-events-none">
        <h3 className="font-semibold text-[15px] sm:text-base leading-snug text-ink">{product.name}</h3>
        {product.description
          ? <p className="text-[13px] sm:text-sm text-ink-muted leading-relaxed line-clamp-2 mt-1">{product.description}</p>
          : isEmpanada && <p className="text-[13px] text-ink-muted mt-1">Por unidad, media docena o docena</p>}
        <div className="mt-auto pt-3 flex items-center gap-2 flex-wrap">
          <span className="font-bold text-[15px] tabular-nums">{money(product.price)}</span>
          {isEmpanada && <span className="text-[11px] font-bold uppercase tracking-wide text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">Hasta 15% off</span>}
        </div>
      </div>
      <div className="relative z-[1] shrink-0 w-[104px] h-[104px] sm:w-28 sm:h-28 pointer-events-none">
        <img src={image} alt="" loading="lazy" className="w-full h-full object-cover rounded-xl bg-stone-100 transition-transform duration-500 group-hover:scale-[1.03] pointer-events-none" />
        <div className="absolute -bottom-2 -right-2 pointer-events-auto">
          {!isEmpanada && qty > 0 ? (
            <Stepper qty={qty} size="sm" onMinus={onMinus} onPlus={onAdd} />
          ) : (
            <button type="button" onClick={onAdd} className="relative w-10 h-10 rounded-full bg-white text-rose-500 border border-stone-200 shadow-md grid place-items-center hover:bg-rose-500 hover:text-white hover:border-rose-500 active:scale-90 transition-all" aria-label={`Agregar ${product.name}`}>
              <I.Plus size={18} />
              {isEmpanada && combos > 0 && <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-rose-500 text-white text-[11px] font-bold grid place-items-center">{combos}</span>}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}


// Productos visibles por categoría antes de "Ver todas"
const SHOW_MOBILE = 4;
const SHOW_DESKTOP = 6;

/* ============================================================
   APP
   ============================================================ */
export default function App({ initialProducts = [], initialCategories = [], initialMarquee = '' }) {
  const { confirm, notify } = useToast();
  const [products, setProducts] = useState(initialProducts);
  const [categories, setCategories] = useState(initialCategories);
  const [marqueeText, setMarqueeText] = useState(initialMarquee);
  const [isLoading, setIsLoading] = useState(initialProducts.length === 0);
  // Solo lo que se muestra en la web (ver src/menu.js)
  const menuProducts = useMemo(() => curarMenu(products), [products]);

  const [cart, setCart] = useState([]);
  const cartLoaded = useRef(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [expanded, setExpanded] = useState({}); // categorías con "Ver todas" abierto
  const [activeCat, setActiveCat] = useState(null);
  const [heroIndex, setHeroIndex] = useState(0);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartStep, setCartStep] = useState('cart'); // cart | details
  const [empanadaModal, setEmpanadaModal] = useState(null);
  const [triedSubmit, setTriedSubmit] = useState(false);
  const [coStep, setCoStep] = useState(0); // paso del checkout
  const [checkoutData, setCheckoutData] = useState({
    type: 'delivery', paymentMethod: '', cashAmount: '', name: '', phone: '', address: '', number: '', crossStreets: ''
  });

  const menuRef = useRef(null);
  const chipsRef = useRef(null);
  const navRef = useRef(null);
  const [showTop, setShowTop] = useState(false);
  const sectionRefs = useRef({});

  /* ---------- Datos en vivo desde Firebase ---------- */
  useEffect(() => {
    const unsubProd = onSnapshot(collection(db, "products"), (snap) => {
      setProducts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setIsLoading(false);
    });
    const unsubCats = onSnapshot(collection(db, "categories"), (snap) => {
      const cats = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setCategories(cats.sort((a, b) => a.order - b.order));
    });
    const unsubSett = onSnapshot(doc(db, "settings", "main_settings"), (d) => {
      setMarqueeText(d.exists() ? d.data().marqueeText : "Sabores que enamoran • Envíos a todo el barrio");
    });
    return () => { unsubProd(); unsubCats(); unsubSett(); };
  }, []);

  // El carrito guardado se lee recién en el navegador (la página llega pre-armada desde el servidor)
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('alpaso_cart') || '[]');
      if (Array.isArray(saved) && saved.length) setCart(saved); // eslint-disable-line react-hooks/set-state-in-effect
    } catch { /* sin almacenamiento */ }
    cartLoaded.current = true;
  }, []);

  useEffect(() => {
    if (!cartLoaded.current) return;
    try { localStorage.setItem('alpaso_cart', JSON.stringify(cart)); } catch { /* sin almacenamiento */ }
  }, [cart]);

  useEffect(() => {
    const t = setInterval(() => setHeroIndex(i => (i + 1) % HERO_IMAGES.length), 5000);
    return () => clearInterval(t);
  }, []);

  /* ---------- Carrito ---------- */
  const addToCart = useCallback((product, quantityToAdd = 1) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + quantityToAdd } : item);
      return [...prev, { ...product, quantity: quantityToAdd }];
    });
  }, []);

  const updateQuantity = useCallback((id, delta) => {
    setCart(prev => prev.map(item => item.id === id ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item)
      .filter(item => item.quantity > 0));
  }, []);

  const cartTotal = useMemo(() => cart.reduce((t, item) => t + item.price * item.quantity, 0), [cart]);
  const cartCount = useMemo(() => cart.reduce((t, item) => t + item.quantity, 0), [cart]);
  const qtyOf = (id) => cart.find(i => i.id === id)?.quantity || 0;
  const combosOf = (id) => cart.filter(i => String(i.id).startsWith(id + '_')).reduce((t, i) => t + i.quantity, 0);

  const imageFor = (p) => p.image || categories.find(c => c.id === p.category)?.image || FALLBACK_IMG;

  /* ---------- Menú agrupado por categoría ---------- */
  const grouped = useMemo(() => {
    const byCat = categories.map(cat => ({ cat, items: menuProducts.filter(p => p.category === cat.id) })).filter(g => g.items.length);
    const known = new Set(categories.map(c => c.id));
    const orphans = menuProducts.filter(p => !known.has(p.category));
    if (orphans.length) byCat.push({ cat: { id: '_otros', label: 'Otros' }, items: orphans });
    return byCat;
  }, [categories, menuProducts]);

  const searchResults = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return null;
    return menuProducts.filter(p => p.name.toLowerCase().includes(q) || (p.description || '').toLowerCase().includes(q));
  }, [searchTerm, menuProducts]);

  // Alto real de la barra fija → las categorías quedan justo debajo al tocar un chip
  useEffect(() => {
    const el = navRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const set = () => document.documentElement.style.setProperty('--nav-h', `${el.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Botón "volver arriba" después de bajar un poco más que una pantalla
  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > window.innerHeight * 1.2);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Resalta la categoría que se está viendo
  useEffect(() => {
    if (searchResults) return;
    const els = Object.values(sectionRefs.current).filter(Boolean);
    if (!els.length || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver((entries) => {
      const visible = entries.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (visible) setActiveCat(visible.target.dataset.cat);
    }, { rootMargin: `-${(navRef.current?.offsetHeight || 120) + 16}px 0px -55% 0px` });
    els.forEach(el => io.observe(el));
    return () => io.disconnect();
  }, [grouped, searchResults]);

  // Mantiene el chip activo a la vista
  useEffect(() => {
    if (!activeCat || !chipsRef.current) return;
    const chip = chipsRef.current.querySelector(`[data-chip="${activeCat}"]`);
    if (chip) chip.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }, [activeCat]);

  const goToCategory = (catId) => {
    setSearchTerm("");
    requestAnimationFrame(() => {
      const el = sectionRefs.current[catId] || menuRef.current;
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleAdd = (product) => {
    if (esEmpanadaPorUnidad(product)) setEmpanadaModal(product);
    else addToCart(product);
  };

  /* ---------- Checkout ---------- */
  const phoneDigits = checkoutData.phone.replace(/\D/g, '');
  const errors = {
    name: !checkoutData.name.trim() ? 'Escribí tu nombre.' : '',
    phone: phoneDigits.length < 8 ? 'Escribí un teléfono válido (mínimo 8 números).' : '',
    address: checkoutData.type === 'delivery' && !checkoutData.address.trim() ? 'Falta la calle.' : '',
    number: checkoutData.type === 'delivery' && !checkoutData.number.trim() ? 'Falta la altura.' : '',
    paymentMethod: !checkoutData.paymentMethod ? 'Elegí cómo vas a pagar.' : '',
    cashAmount: checkoutData.paymentMethod === 'efectivo' && checkoutData.type === 'delivery' && checkoutData.cashAmount && Number(checkoutData.cashAmount) < cartTotal
      ? `Tiene que ser igual o mayor al total (${money(cartTotal)}).` : '',
  };
  const hasErrors = Object.values(errors).some(Boolean);
  const showErr = (k) => triedSubmit && errors[k];
  const setField = (k) => (e) => setCheckoutData(d => ({ ...d, [k]: e.target.value }));

  // Pasos del checkout: se piden los datos de a poco
  const coSteps = [
    { key: 'entrega', label: 'Entrega', fields: [] },
    { key: 'datos', label: 'Tus datos', fields: ['name', 'phone'] },
    ...(checkoutData.type === 'delivery' ? [{ key: 'direccion', label: 'Dirección', fields: ['address', 'number'] }] : []),
    { key: 'pago', label: 'Pago', fields: ['paymentMethod', 'cashAmount'] },
    { key: 'confirmar', label: 'Confirmar', fields: [] },
  ];
  const coIndex = Math.min(coStep, coSteps.length - 1);
  const coCurrent = coSteps[coIndex];
  const isLastCoStep = coIndex === coSteps.length - 1;
  const stepHasErrors = (st) => st.fields.some(f => errors[f]);

  const goCoStep = (i) => { setTriedSubmit(false); setCoStep(Math.max(0, Math.min(i, coSteps.length - 1))); };
  const nextCoStep = () => {
    if (stepHasErrors(coCurrent)) {
      setTriedSubmit(true);
      const first = coCurrent.fields.find(f => errors[f]);
      document.getElementById(`co-${first}`)?.focus();
      return;
    }
    goCoStep(coIndex + 1);
  };
  const prevCoStep = () => goCoStep(coIndex - 1);
  const coStepIndexOf = (key) => coSteps.findIndex(st => st.key === key);

  const handleCheckout = () => {
    if (hasErrors) {
      const bad = coSteps.findIndex(stepHasErrors);
      setCoStep(bad >= 0 ? bad : 0);
      setTriedSubmit(true);
      return;
    }
    const { type, paymentMethod, cashAmount, name, phone, address, number, crossStreets } = checkoutData;
    let message = `*HOLA ROTISERÍA AL PASO! ✨ QUIERO HACER UN PEDIDO*\n\n*MI PEDIDO:*\n`;
    cart.forEach(item => { message += `▪ ${item.quantity}x ${item.name} ($${item.price * item.quantity})\n`; });
    message += `\n*TOTAL: $${cartTotal.toLocaleString('es-AR')}*\n----------------------------\n`;
    if (type === 'delivery') {
      message += `🛵 *DELIVERY*\n👤 *Nombre:* ${name}\n📞 *Teléfono:* ${phone}\n📍 *Dirección:* ${address} ${number}\n`;
      if (crossStreets) message += `🛣 *Entre calles:* ${crossStreets}\n`;
    } else {
      message += `🏃 *RETIRO EN EL LOCAL*\n👤 *Nombre:* ${name}\n📞 *Teléfono:* ${phone}\n`;
    }
    message += `\n💳 *PAGO CON:* ${paymentMethod === 'mercadopago' ? 'MercadoPago' : 'Efectivo'}`;
    if (paymentMethod === 'efectivo' && type === 'delivery' && cashAmount) {
      message += `\n💵 *ABONO CON:* $${cashAmount} (Calcular vuelto)`;
    }
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, '_blank');
  };

  const openCart = () => { setCartStep('cart'); setIsCartOpen(true); };
  const startCheckout = () => { setTriedSubmit(false); setCartStep('details'); };
  const closeCart = useCallback(() => setIsCartOpen(false), []);
  const closeEmpanada = useCallback(() => setEmpanadaModal(null), []);

  // Si el carrito queda vacío, se vuelve al paso 1
  const step = cart.length === 0 ? 'cart' : cartStep;
  const isDesktop = useMediaQuery('(min-width: 768px) and (min-height: 560px)');


  /* ---------- Piezas del checkout (compartidas celular / escritorio) ---------- */
  const clearCart = async () => {
    const ok = await confirm({
      title: '¿Vaciar el pedido?',
      message: `Se van a quitar ${cartCount === 1 ? 'el producto' : `los ${cartCount} productos`} que elegiste. Esta acción no se puede deshacer.`,
      confirmLabel: 'Sí, vaciar',
      danger: true,
    });
    if (!ok) return;
    setCart([]);
    setIsCartOpen(false);
    setCartStep('cart');
    notify('Vaciaste tu pedido.', 'info');
  };

  const cartItemsList = (
    <ul className="divide-y divide-stone-200/70">
      {cart.map(item => (
        <li key={item.id} className="flex items-center gap-3 py-3">
          <img src={imageFor(item)} alt="" className="w-12 h-12 rounded-xl object-cover bg-stone-100 shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-[0.875rem] leading-snug line-clamp-2">{item.name}</p>
            <p className="text-[0.8125rem] text-ink-muted tabular-nums mt-0.5">{money(item.price * item.quantity)}</p>
          </div>
          <Stepper qty={item.quantity} size="sm" dark={false} onMinus={() => updateQuantity(item.id, -1)} onPlus={() => updateQuantity(item.id, 1)} />
        </li>
      ))}
    </ul>
  );

  const clearButton = (
    <button type="button" onClick={clearCart} className="inline-flex items-center gap-1.5 h-8 px-2.5 -mr-2.5 rounded-full text-[0.8125rem] font-semibold text-ink-muted hover:text-rose-600 hover:bg-rose-50 transition-colors">
      <I.Trash size={15} /> Vaciar
    </button>
  );

  const totalsBlock = (
    <dl className="space-y-1.5 text-[0.875rem]">
      <div className="flex justify-between text-ink-muted"><dt>Productos ({cartCount})</dt><dd className="tabular-nums">{money(cartTotal)}</dd></div>
      <div className="flex justify-between gap-3 text-ink-muted"><dt>{checkoutData.type === 'delivery' ? 'Envío' : 'Retiro en el local'}</dt><dd className="text-right">{checkoutData.type === 'delivery' ? 'A confirmar' : 'Sin cargo'}</dd></div>
      <div className="flex items-baseline justify-between pt-2.5 mt-1 border-t border-stone-200">
        <dt className="font-semibold text-ink">Total</dt>
        <dd className="sheet-title font-display font-extrabold tabular-nums">{money(cartTotal)}</dd>
      </div>
    </dl>
  );

  const fieldErr = (k) => showErr(k) && <p className="field-error">{errors[k]}</p>;
  const stepTitle = (title, hint) => (
    <div className="mb-[clamp(1rem,2.5svh,1.5rem)]">
      <h3 className="font-display font-extrabold text-[clamp(1.15rem,0.9rem+0.8vw,1.35rem)] leading-tight">{title}</h3>
      {hint && <p className="text-[0.8125rem] text-ink-muted mt-1">{hint}</p>}
    </div>
  );

  // Línea de progreso (timeline)
  const timeline = (
    <ol className="flex items-start" aria-label="Progreso del pedido">
      {coSteps.map((st, i) => {
        const done = i < coIndex;
        const current = i === coIndex;
        return (
          <li key={st.key} className="flex-1 flex flex-col items-center relative min-w-0" aria-current={current ? 'step' : undefined}>
            {i > 0 && <span className={`absolute top-[calc(clamp(1.625rem,3.6svh,1.875rem)/2)] right-1/2 w-full h-[2px] -translate-y-1/2 ${i <= coIndex ? 'bg-rose-500' : 'bg-stone-200'} transition-colors duration-500`} aria-hidden="true" />}
            <button type="button" disabled={!done} onClick={() => done && goCoStep(i)}
              className={`relative z-[1] w-[clamp(1.625rem,3.6svh,1.875rem)] h-[clamp(1.625rem,3.6svh,1.875rem)] rounded-full grid place-items-center text-[0.75rem] font-bold tabular-nums transition-all duration-300
                ${done ? 'bg-rose-500 text-white hover:bg-rose-600 cursor-pointer' : current ? 'bg-white text-rose-600 ring-2 ring-rose-500 shadow-[0_0_0_4px_rgba(244,63,94,0.12)]' : 'bg-white text-stone-400 ring-1 ring-stone-300'}`}
              aria-label={done ? `Volver a ${st.label}` : st.label}>
              {done ? <I.Check size={13} /> : i + 1}
            </button>
            <span className={`mt-1.5 text-[0.6875rem] leading-tight text-center px-0.5 truncate max-w-full ${current ? 'font-semibold text-ink' : 'text-ink-muted'} ${current ? '' : 'hidden sm:block'}`}>{st.label}</span>
          </li>
        );
      })}
    </ol>
  );

  const stepEntrega = (
    <div>
      {stepTitle('¿Cómo querés recibir tu pedido?')}
      <div className="grid sm:grid-cols-2 gap-3">
        {[['delivery', 'Delivery', 'Te lo llevamos a tu casa', I.Bike], ['pickup', 'Retiro en el local', 'Pasás a buscarlo', I.Store]].map(([v, l, d, Ico]) => {
          const on = checkoutData.type === v;
          return (
            <button key={v} type="button" onClick={() => setCheckoutData(c => ({ ...c, type: v }))} aria-pressed={on}
              className={`rounded-2xl border p-4 text-left flex items-center gap-3.5 transition-all ${on ? 'border-rose-500 bg-rose-50/60 ring-1 ring-rose-500' : 'border-stone-300 bg-white hover:border-stone-400'}`}>
              <span className={`w-11 h-11 rounded-xl grid place-items-center shrink-0 ${on ? 'bg-rose-500 text-white' : 'bg-stone-100 text-ink-soft'}`}><Ico size={20} /></span>
              <span className="min-w-0">
                <span className="block font-semibold text-[0.9375rem]">{l}</span>
                <span className="block text-[0.8125rem] text-ink-muted">{d}</span>
              </span>
              <span className={`ml-auto shrink-0 w-[1.125rem] h-[1.125rem] rounded-full border-2 grid place-items-center ${on ? 'border-rose-500' : 'border-stone-300'}`}>{on && <span className="w-2 h-2 rounded-full bg-rose-500" />}</span>
            </button>
          );
        })}
      </div>
    </div>
  );

  const stepDatos = (
    <div>
      {stepTitle('¿A nombre de quién?', 'Lo usamos para identificar tu pedido y avisarte si hace falta.')}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="co-name" className="field-label">Nombre y apellido</label>
          <input id="co-name" className={`field-input ${showErr('name') ? 'has-error' : ''}`} autoComplete="name" placeholder="Juan Pérez" value={checkoutData.name} onChange={setField('name')} />
          {fieldErr('name')}
        </div>
        <div>
          <label htmlFor="co-phone" className="field-label">Teléfono</label>
          <input id="co-phone" type="tel" inputMode="tel" autoComplete="tel" className={`field-input ${showErr('phone') ? 'has-error' : ''}`} placeholder="11 2345-6789" value={checkoutData.phone} onChange={setField('phone')} />
          {fieldErr('phone')}
        </div>
      </div>
    </div>
  );

  const stepDireccion = (
    <div>
      {stepTitle('¿A dónde te lo llevamos?')}
      <div className="grid gap-4">
        <div className="grid grid-cols-[minmax(0,1fr)_6.5rem] gap-3">
          <div className="min-w-0">
            <label htmlFor="co-address" className="field-label">Calle</label>
            <input id="co-address" className={`field-input ${showErr('address') ? 'has-error' : ''}`} autoComplete="address-line1" placeholder="Av. San Martín" value={checkoutData.address} onChange={setField('address')} />
            {fieldErr('address')}
          </div>
          <div className="min-w-0">
            <label htmlFor="co-number" className="field-label">Altura</label>
            <input id="co-number" inputMode="numeric" className={`field-input ${showErr('number') ? 'has-error' : ''}`} placeholder="1234" value={checkoutData.number} onChange={setField('number')} />
            {fieldErr('number')}
          </div>
        </div>
        <div>
          <label htmlFor="co-cross" className="field-label">Entre calles <span className="font-normal text-ink-muted">(opcional)</span></label>
          <input id="co-cross" className="field-input" placeholder="Belgrano y Moreno" value={checkoutData.crossStreets} onChange={setField('crossStreets')} />
        </div>
      </div>
    </div>
  );

  const stepPago = (
    <div>
      {stepTitle('¿Cómo vas a pagar?', 'Se paga al recibir o retirar el pedido.')}
      <div id="co-paymentMethod" tabIndex={-1} className="grid sm:grid-cols-2 gap-3 focus:outline-none">
        {[['efectivo', 'Efectivo', I.Cash], ['mercadopago', 'MercadoPago', I.Card]].map(([v, l, Ico]) => {
          const on = checkoutData.paymentMethod === v;
          return (
            <button key={v} type="button" onClick={() => setCheckoutData(c => ({ ...c, paymentMethod: v }))} aria-pressed={on}
              className={`h-[clamp(3.25rem,7svh,3.75rem)] rounded-2xl border px-4 flex items-center gap-3 text-left transition-all ${on ? 'border-rose-500 bg-rose-50/60 ring-1 ring-rose-500' : `bg-white ${showErr('paymentMethod') ? 'border-rose-300' : 'border-stone-300'} hover:border-stone-400`}`}>
              <span className={`shrink-0 w-[1.125rem] h-[1.125rem] rounded-full border-2 grid place-items-center ${on ? 'border-rose-500' : 'border-stone-300'}`}>{on && <span className="w-2 h-2 rounded-full bg-rose-500" />}</span>
              <span className="text-[0.9375rem] font-semibold">{l}</span>
              <Ico size={20} className={`ml-auto shrink-0 ${on ? 'text-rose-500' : 'text-ink-muted'}`} />
            </button>
          );
        })}
      </div>
      {fieldErr('paymentMethod')}
      {checkoutData.paymentMethod === 'efectivo' && checkoutData.type === 'delivery' && (
        <div className="mt-4 animate-fade-in">
          <label htmlFor="co-cashAmount" className="field-label">¿Con cuánto pagás? <span className="font-normal text-ink-muted">(opcional, para llevarte el vuelto)</span></label>
          <div className="relative sm:max-w-[14rem]">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted font-semibold">$</span>
            <input id="co-cashAmount" type="number" inputMode="numeric" className={`field-input pl-8 ${showErr('cashAmount') ? 'has-error' : ''}`} placeholder={String(cartTotal)} value={checkoutData.cashAmount} onChange={setField('cashAmount')} />
          </div>
          {fieldErr('cashAmount')}
        </div>
      )}
    </div>
  );

  const reviewRow = (label, value, key) => (
    <div className="flex items-start gap-3 py-3">
      <div className="flex-1 min-w-0">
        <p className="text-[0.75rem] text-ink-muted">{label}</p>
        <p className="text-[0.9375rem] font-semibold mt-0.5 break-words">{value}</p>
      </div>
      <button type="button" onClick={() => goCoStep(coStepIndexOf(key))} className="shrink-0 h-8 px-3 rounded-full text-[0.8125rem] font-semibold text-rose-600 hover:bg-rose-50">Editar</button>
    </div>
  );

  const stepConfirmar = (
    <div>
      {stepTitle('Revisá tu pedido', 'Si está todo bien, envialo por WhatsApp.')}
      <div className="divide-y divide-stone-100 rounded-2xl border border-stone-200 bg-white px-4">
        {reviewRow('Entrega', checkoutData.type === 'delivery' ? 'Delivery' : 'Retiro en el local', 'entrega')}
        {reviewRow('Tus datos', `${checkoutData.name} · ${checkoutData.phone}`, 'datos')}
        {checkoutData.type === 'delivery' && reviewRow('Dirección', `${checkoutData.address} ${checkoutData.number}${checkoutData.crossStreets ? ` (entre ${checkoutData.crossStreets})` : ''}`, 'direccion')}
        {reviewRow('Pago', `${checkoutData.paymentMethod === 'mercadopago' ? 'MercadoPago' : 'Efectivo'}${checkoutData.paymentMethod === 'efectivo' && checkoutData.type === 'delivery' && checkoutData.cashAmount ? ` · paga con ${money(checkoutData.cashAmount)}` : ''}`, 'pago')}
      </div>
    </div>
  );

  const stepContent = { entrega: stepEntrega, datos: stepDatos, direccion: stepDireccion, pago: stepPago, confirmar: stepConfirmar }[coCurrent.key];

  // Botones del asistente (Atrás / Siguiente / Enviar)
  const wizardNav = (onBackFirst, backFirstLabel) => (
    <div className="flex gap-3">
      <button type="button" onClick={coIndex === 0 ? onBackFirst : prevCoStep}
        className="btn-h px-5 rounded-full border border-stone-300 hover:border-ink text-[0.9375rem] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors">
        <I.Back size={18} /> {coIndex === 0 ? backFirstLabel : 'Atrás'}
      </button>
      {isLastCoStep ? (
        <button type="button" onClick={handleCheckout} className="flex-1 btn-h rounded-full bg-wa hover:bg-wa-dark text-white font-bold text-[0.9375rem] inline-flex items-center justify-center gap-2 transition-colors">
          <I.Wa size={20} /> Enviar pedido
        </button>
      ) : (
        <button type="submit" className="flex-1 btn-h rounded-full bg-ink hover:bg-ink-soft text-white font-semibold text-[0.9375rem] inline-flex items-center justify-center gap-2 transition-colors">
          Siguiente <I.Arrow size={18} />
        </button>
      )}
    </div>
  );
  const onWizardSubmit = (e) => { e.preventDefault(); if (!isLastCoStep) nextCoStep(); };

  /* ============================================================
     RENDER
     ============================================================ */
  return (
    <div className="min-h-dvh bg-[#fafaf9] text-ink">

      {/* ---------- PORTADA ---------- */}
      <header className="hero-h relative isolate overflow-hidden bg-ink text-white flex flex-col">
        {HERO_IMAGES.map((img, i) => (
          <img key={img} src={img} alt="" fetchPriority={i === 0 ? 'high' : 'low'}
            className={`absolute inset-0 -z-10 w-full h-full object-cover transition-opacity duration-[1500ms] ${i === heroIndex ? 'opacity-55' : 'opacity-0'}`} />
        ))}
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(27,23,20,0.55)_0%,rgba(27,23,20,0.25)_40%,rgba(27,23,20,0.92)_100%)]" />

        {/* Barra superior */}
        <div className="w-full mx-auto max-w-6xl px-4 md:px-8 pt-[max(1rem,env(safe-area-inset-top))] flex items-center justify-between gap-3">
          <span className="font-display font-extrabold text-xl tracking-tight">AL PASO<span className="text-rose-500">.</span></span>
          <a href={WHATSAPP_HELLO} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 h-10 pl-3 pr-4 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur border border-white/20 text-sm font-semibold transition-colors">
            <I.Wa size={18} className="text-wa" /> <span className="tabular-nums">{WHATSAPP_DISPLAY}</span>
          </a>
        </div>

        {/* Mensaje principal */}
        <div className="w-full flex-1 flex flex-col justify-center mx-auto max-w-6xl px-4 md:px-8 pt-[clamp(1.5rem,5svh,4rem)] pb-[clamp(2.5rem,9svh,6rem)]">
          <p className="rise-in inline-flex items-center gap-2 text-[12px] sm:text-[13px] font-bold uppercase tracking-[0.18em] text-rose-300">
            <span className="w-6 h-px bg-rose-300" /> Rotisería de barrio
          </p>
          <h1 className="rise-in t-hero font-display font-extrabold mt-4" style={{ '--rise-delay': '80ms' }}>
            Al Paso<span className="text-rose-500">.</span>
          </h1>
          <p className="rise-in t-lead text-white/85 max-w-[34ch] mt-[clamp(0.75rem,2svh,1.25rem)] leading-relaxed" style={{ '--rise-delay': '160ms' }}>
            Pizzas, empanadas, milanesas y más. Armá tu pedido acá y lo confirmamos por WhatsApp.
          </p>
          <div className="rise-in flex flex-row gap-2.5 sm:gap-3 mt-[clamp(1.25rem,4svh,2.25rem)]" style={{ '--rise-delay': '240ms' }}>
            <button onClick={() => menuRef.current?.scrollIntoView({ behavior: 'smooth' })} className="h-[clamp(2.875rem,6svh,3.5rem)] px-7 sm:px-8 rounded-full bg-rose-500 hover:bg-rose-400 text-white font-bold text-[15px] inline-flex items-center justify-center gap-2 transition-colors">
              Ver el menú <I.Arrow size={18} />
            </button>
          </div>
          <ul className="rise-in flex flex-wrap gap-x-5 gap-y-2 mt-[clamp(1rem,3svh,1.75rem)] text-[0.8125rem] text-white/75" style={{ '--rise-delay': '320ms' }}>
            <li className="inline-flex items-center gap-1.5"><I.Bike size={16} /> Delivery</li>
            <li className="inline-flex items-center gap-1.5"><I.Store size={16} /> Retiro en el local</li>
            <li className="inline-flex items-center gap-1.5"><I.Card size={16} /> Efectivo o MercadoPago</li>
          </ul>
        </div>

        <button type="button" onClick={() => menuRef.current?.scrollIntoView({ behavior: 'smooth' })}
          className="hero-cue absolute left-1/2 -translate-x-1/2 bottom-[calc(var(--marquee-h,2.75rem)+clamp(0.75rem,2.5svh,1.5rem))] w-10 h-10 rounded-full border border-white/30 text-white/80 hover:text-white hover:bg-white/10 grid place-items-center"
          aria-label="Bajar al menú">
          <I.Back size={18} className="-rotate-90" />
        </button>

        {/* Cinta (se edita desde el admin) */}
        {marqueeText && (
          <div className="bg-rose-500 text-white overflow-hidden whitespace-nowrap py-2.5 text-[13px] font-bold uppercase tracking-wider">
            <div className="animate-marquee inline-flex gap-10 pr-10">
              {[...Array(8)].map((_, i) => <span key={i} className="inline-flex items-center gap-10">{marqueeText}<span aria-hidden="true">✦</span></span>)}
            </div>
          </div>
        )}
      </header>

      {/* ---------- CATEGORÍAS ---------- */}
      <section className="mx-auto max-w-6xl pt-[clamp(2.5rem,7svh,4.5rem)]" aria-labelledby="cats-title">
        <div className="px-4 md:px-8 flex items-end justify-between gap-4 mb-5">
          <Reveal as="h2" id="cats-title" className="t-h2 font-display font-extrabold">¿Qué tenés ganas de comer?</Reveal>
        </div>
        <Reveal className="rail lg:grid lg:grid-cols-6 gap-3 md:gap-4 px-4 md:px-8 pb-2 scroll-px-4 md:scroll-px-8">
          {(categories.length ? categories : Array.from({ length: 6 }, (_, i) => ({ id: `sk${i}` }))).map((cat) => {
            const count = menuProducts.filter(p => p.category === cat.id).length;
            if (!cat.label) return <div key={cat.id} className="shrink-0 w-[42vw] max-w-[190px] sm:w-44 lg:w-auto aspect-[4/5] rounded-2xl bg-stone-200 animate-pulse" />;
            return (
              <div key={cat.id} className="shrink-0 w-[42vw] max-w-[190px] sm:w-44 lg:w-auto lg:max-w-none">
                <button onClick={() => goToCategory(cat.id)} className="group relative block w-full aspect-[4/5] rounded-2xl overflow-hidden bg-stone-200 text-left">
                  <img src={cat.image || FALLBACK_IMG} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  <span className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgba(27,23,20,0.85)_100%)]" />
                  {count > 0 && <span className="absolute top-2.5 left-2.5 text-[11px] font-bold bg-white/90 text-ink px-2 py-0.5 rounded-full tabular-nums">{count} {count === 1 ? 'opción' : 'opciones'}</span>}
                  <span className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
                    <span className="font-display font-extrabold text-white text-lg leading-tight">{cat.label}</span>
                    <span className="shrink-0 w-8 h-8 rounded-full bg-rose-500 text-white grid place-items-center translate-y-1 opacity-0 group-hover:opacity-100 group-hover:translate-y-0 transition-all"><I.Arrow size={16} /></span>
                  </span>
                </button>
              </div>
            );
          })}
        </Reveal>
      </section>

      {/* ---------- MENÚ ---------- */}
      <section ref={menuRef} className="mt-[clamp(2.5rem,7svh,4.5rem)] scroll-mt-0" aria-label="Menú">
        {/* Barra fija: buscador + categorías */}
        <div ref={navRef} className="sticky top-0 z-30 bg-[#fafaf9]/90 backdrop-blur-md border-b border-stone-200/80 pt-[env(safe-area-inset-top)]">
          <div className="mx-auto max-w-6xl px-4 md:px-8 py-[clamp(0.5rem,1.5svh,0.875rem)] flex flex-col md:flex-row md:items-center gap-[clamp(0.5rem,1.5svh,0.75rem)]">
            <label className="relative md:w-72 shrink-0">
              <span className="sr-only">Buscar en el menú</span>
              <I.Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 pointer-events-none" />
              <input type="search" placeholder="Buscar: muzza, milanesa…" value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                className="w-full h-[clamp(2.5rem,5.5svh,2.75rem)] pl-11 pr-10 rounded-full bg-white border border-stone-200 text-base md:text-sm focus:outline-none focus:border-ink focus:ring-4 focus:ring-rose-100" />
              {searchTerm && <button onClick={() => setSearchTerm('')} className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 grid place-items-center rounded-full hover:bg-stone-100" aria-label="Borrar búsqueda"><I.X size={16} /></button>}
            </label>
            <nav ref={chipsRef} className="rail gap-2 -mx-4 px-4 md:mx-0 md:px-0 min-w-0" aria-label="Categorías">
              {grouped.map(({ cat }) => (
                <button key={cat.id} data-chip={cat.id} onClick={() => goToCategory(cat.id)}
                  className={`shrink-0 h-[clamp(2.125rem,4.5svh,2.375rem)] px-4 rounded-full text-[0.8125rem] font-semibold whitespace-nowrap transition-colors ${activeCat === cat.id && !searchResults ? 'bg-ink text-white' : 'bg-white text-ink-soft border border-stone-200 hover:border-stone-400'}`}>
                  {cat.label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        <div className="mx-auto max-w-6xl px-4 md:px-8 pb-36 pt-6">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
              {[...Array(6)].map((_, i) => <div key={i} className="h-[132px] rounded-2xl bg-white border border-stone-200 animate-pulse" />)}
            </div>
          ) : searchResults ? (
            <div>
              <p className="text-sm text-ink-muted mb-4">{searchResults.length} {searchResults.length === 1 ? 'resultado' : 'resultados'} para “{searchTerm.trim()}”</p>
              {searchResults.length ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
                  {searchResults.map(p => (
                    <ProductCard key={p.id} product={p} image={imageFor(p)} qty={qtyOf(p.id)} combos={combosOf(p.id)} onAdd={() => handleAdd(p)} onMinus={() => updateQuantity(p.id, -1)} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-16">
                  <p className="font-display font-extrabold text-2xl">No encontramos eso</p>
                  <p className="text-ink-muted mt-2">Probá con otra palabra o escribinos por WhatsApp.</p>
                  <button onClick={() => setSearchTerm('')} className="mt-5 h-11 px-6 rounded-full bg-ink text-white font-semibold text-sm">Ver todo el menú</button>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-[clamp(2.5rem,6svh,4rem)]">
              {grouped.map(({ cat, items }) => (
                <section key={cat.id} data-cat={cat.id} ref={el => { sectionRefs.current[cat.id] = el; }} className="nav-offset" aria-labelledby={`sec-${cat.id}`}>
                  <Reveal className="flex items-baseline justify-between gap-4 mb-4">
                    <h2 id={`sec-${cat.id}`} className="t-h2 font-display font-extrabold">{cat.label}</h2>
                    <span className="text-[0.8125rem] text-ink-muted tabular-nums">{items.length} {items.length === 1 ? 'opción' : 'opciones'}</span>
                  </Reveal>
                  {cat.id === 'empanadas' && (
                    <Reveal className="mb-4 flex items-center gap-3 rounded-2xl bg-rose-50 border border-rose-100 px-4 py-3 text-[0.8125rem] text-ink">
                      <span className="font-display font-extrabold text-lg text-rose-600">%</span>
                      <span><b>Media docena 10% off</b> y <b>docena 15% off</b>, se aplica solo.</span>
                    </Reveal>
                  )}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
                    {items.map((p, i) => {
                      const open = expanded[cat.id];
                      // Cerrado: 4 en celular, 6 en tablet/escritorio
                      const vis = open || items.length <= SHOW_DESKTOP || i < SHOW_MOBILE ? '' : i < SHOW_DESKTOP ? 'hidden md:block' : 'hidden';
                      return (
                        <Reveal key={p.id} delay={(i % 3) * 70} className={`h-full ${vis}`}>
                          <ProductCard product={p} image={imageFor(p)} qty={qtyOf(p.id)} combos={combosOf(p.id)} onAdd={() => handleAdd(p)} onMinus={() => updateQuantity(p.id, -1)} />
                        </Reveal>
                      );
                    })}
                  </div>
                  {items.length > SHOW_DESKTOP && (
                    <div className="mt-4 flex justify-center">
                      <button type="button" aria-expanded={!!expanded[cat.id]}
                        onClick={() => {
                          const wasOpen = expanded[cat.id];
                          setExpanded(e => ({ ...e, [cat.id]: !e[cat.id] }));
                          if (wasOpen) sectionRefs.current[cat.id]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }}
                        className="h-11 px-6 rounded-full bg-white border border-stone-300 hover:border-ink text-[0.875rem] font-semibold inline-flex items-center gap-2 transition-colors">
                        {expanded[cat.id] ? 'Ver menos' : `Ver ${(cat.label || '').toLowerCase()} (${items.length})`}
                        <I.Back size={16} className={`transition-transform ${expanded[cat.id] ? 'rotate-90' : '-rotate-90'}`} />
                      </button>
                    </div>
                  )}
                </section>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ---------- CÓMO PEDIR + PIE ---------- */}
      <footer className="bg-ink text-white">
        <div className="mx-auto max-w-6xl px-4 md:px-8 py-[clamp(3rem,9svh,6rem)]">
          <Reveal as="h2" className="t-h2 font-display font-extrabold max-w-[18ch]">Pedir es fácil<span className="text-rose-500">.</span></Reveal>
          <ol className="grid sm:grid-cols-3 gap-6 sm:gap-8 mt-8">
            {[
              ['Elegí', 'Sumá lo que quieras al pedido desde el menú.'],
              ['Completá', 'Decinos si es delivery o retiro, y cómo pagás.'],
              ['Enviá', 'Te abrimos WhatsApp con el pedido listo para mandar.'],
            ].map(([t, d], i) => (
              <Reveal as="li" key={t} delay={i * 90} className="border-t border-white/15 pt-5">
                <span className="font-display font-extrabold text-rose-500 text-sm tabular-nums">Paso {i + 1}</span>
                <p className="font-display font-extrabold text-2xl mt-1">{t}</p>
                <p className="text-white/65 text-sm mt-2 leading-relaxed max-w-[32ch]">{d}</p>
              </Reveal>
            ))}
          </ol>

          <div className="mt-14 pt-10 border-t border-white/15 grid gap-8 md:grid-cols-[1.4fr_1fr] md:items-end">
            <div>
              <p className="font-display font-extrabold text-4xl md:text-5xl tracking-tight">AL PASO<span className="text-rose-500">.</span></p>
              <p className="text-white/60 text-sm mt-3">Rotisería de barrio. Delivery y retiro en el local.</p>
            </div>
            <div className="flex flex-col sm:flex-row md:justify-end gap-3">
              <a href={WHATSAPP_HELLO} target="_blank" rel="noopener noreferrer" className="h-12 px-5 rounded-full bg-wa hover:bg-wa-dark text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors">
                <I.Wa size={18} /> <span className="tabular-nums">{WHATSAPP_DISPLAY}</span>
              </a>
              <a href={`https://instagram.com/${INSTAGRAM}`} target="_blank" rel="noopener noreferrer" className="h-12 px-5 rounded-full border border-white/25 hover:bg-white hover:text-ink font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors">
                <I.Insta size={18} /> @{INSTAGRAM}
              </a>
            </div>
          </div>
          <p className="mt-10 text-[12px] text-white/40 inline-flex items-center gap-1.5 pb-[calc(5rem+env(safe-area-inset-bottom))]">
            <I.Code size={14} /> Creado por <span className="text-white/70 font-semibold">Erick Dev</span>
          </p>
        </div>
      </footer>

      {/* ---------- BARRA DEL PEDIDO (abajo) ---------- */}
      <div className="fixed inset-x-0 bottom-0 z-40 pointer-events-none px-3 md:px-8 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto max-w-6xl flex items-end justify-end gap-3">
          {showTop && !isCartOpen && (
            <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Volver arriba"
              className="pointer-events-auto animate-fade-in mr-auto w-[clamp(2.75rem,6svh,3.25rem)] h-[clamp(2.75rem,6svh,3.25rem)] rounded-full bg-white/95 backdrop-blur border border-stone-200 text-ink shadow-lg grid place-items-center hover:bg-white">
              <I.Back size={18} className="rotate-90" />
            </button>
          )}
          {cart.length > 0 && !isCartOpen && (
            <button onClick={openCart} className="pointer-events-auto animate-slide-up h-[clamp(3rem,6.5svh,3.5rem)] pl-1.5 pr-5 rounded-full bg-ink text-white shadow-[0_14px_40px_-10px_rgba(28,25,23,0.6)] inline-flex items-center gap-3 hover:bg-ink-soft transition-colors">
              <span key={cartCount} className="pop w-[2.5rem] h-[2.5rem] rounded-full bg-rose-500 text-white text-sm font-bold grid place-items-center tabular-nums">{cartCount}</span>
              <span className="text-[0.9375rem] font-semibold">Ver pedido</span>
              <span className="w-px h-5 bg-white/20" aria-hidden="true" />
              <span className="text-[0.9375rem] font-bold tabular-nums">{money(cartTotal)}</span>
            </button>
          )}
        </div>
      </div>

      {/* ---------- CARRITO + CHECKOUT ---------- */}
      {isDesktop ? (
        <CheckoutDialog open={isCartOpen} onClose={closeCart}>
          <div className="flex items-center gap-4 px-6 h-[clamp(3.25rem,7svh,4rem)] border-b border-stone-200 shrink-0">
            <button type="button" onClick={closeCart} className="inline-flex items-center gap-1.5 h-9 pl-2 pr-3.5 -ml-2 rounded-full text-[0.875rem] font-semibold text-ink-soft hover:bg-stone-100 transition-colors">
              <I.Back size={18} /> Seguir comprando
            </button>
            <h2 id="checkout-title" className="flex-1 text-center font-display font-extrabold text-[1.125rem]">Finalizar pedido</h2>
            <button type="button" onClick={closeCart} className="w-9 h-9 grid place-items-center rounded-full hover:bg-stone-100" aria-label="Cerrar"><I.X size={18} /></button>
          </div>

          {cart.length === 0 ? (
            <div className="grid place-items-center p-12 text-center">
              <div>
                <div className="w-16 h-16 mx-auto rounded-full bg-stone-100 grid place-items-center text-ink-muted"><I.Bag size={26} /></div>
                <p className="font-display font-extrabold text-xl mt-4">Tu pedido está vacío</p>
                <p className="text-ink-muted text-sm mt-1">Sumá algo rico desde el menú.</p>
                <button onClick={closeCart} className="mt-6 h-11 px-6 rounded-full bg-ink text-white text-sm font-semibold">Ver el menú</button>
              </div>
            </div>
          ) : (
            <div className="flex-1 min-h-0 grid grid-cols-[minmax(0,1fr)_minmax(18rem,21rem)]">
              {/* Asistente por pasos */}
              <form onSubmit={onWizardSubmit} noValidate className="min-h-0 flex flex-col">
                <div className="px-8 pt-6 pb-2">{timeline}</div>
                <div key={coCurrent.key} className="toast-in flex-1 min-h-[clamp(12rem,32svh,19rem)] overflow-y-auto overscroll-contain px-8 py-5">
                  {stepContent}
                </div>
                <div className="px-8 py-5 border-t border-stone-100">
                  {wizardNav(closeCart, 'Menú')}
                </div>
              </form>

              {/* Resumen */}
              <aside className="min-h-0 flex flex-col bg-stone-50 border-l border-stone-200">
                <div className="flex items-center justify-between px-6 pt-5 pb-1">
                  <p className="font-semibold">Tu pedido <span className="text-ink-muted font-normal tabular-nums">({cartCount})</span></p>
                  {clearButton}
                </div>
                <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-6">
                  {cartItemsList}
                </div>
                <div className="px-6 pt-4 pb-5 border-t border-stone-200">
                  {totalsBlock}
                  <p className="text-[0.75rem] text-ink-muted mt-3 leading-snug">El pedido se envía en el último paso, cuando completes todos los datos.</p>
                </div>
              </aside>
            </div>
          )}
        </CheckoutDialog>
      ) : (
        <Sheet open={isCartOpen} onClose={closeCart} labelledBy="cart-title">
          <div className="flex items-center gap-2 sheet-px pt-1 pb-3">
            <div className="flex-1 min-w-0">
              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-rose-500">{step === 'cart' ? 'Tu carrito' : `Paso ${coIndex + 1} de ${coSteps.length}`}</p>
              <h2 id="cart-title" className="sheet-title font-display font-extrabold">{step === 'cart' ? 'Tu pedido' : 'Finalizar pedido'}</h2>
            </div>
            {step === 'cart' && cart.length > 0 && <span className="mr-2">{clearButton}</span>}
            <button onClick={closeCart} className="w-10 h-10 grid place-items-center rounded-full bg-white border border-stone-200 hover:bg-stone-100" aria-label="Cerrar"><I.X size={18} /></button>
          </div>

          {step === 'cart' ? (
            <>
              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain sheet-px pb-5">
                {cart.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 mx-auto rounded-full bg-white border border-stone-200 grid place-items-center text-ink-muted"><I.Bag size={26} /></div>
                    <p className="font-display font-extrabold text-xl mt-4">Tu pedido está vacío</p>
                    <p className="text-ink-muted text-sm mt-1">Sumá algo rico desde el menú.</p>
                  </div>
                ) : <div className="bg-white rounded-2xl border border-stone-200 px-3">{cartItemsList}</div>}
              </div>
              {cart.length > 0 && (
                <div className="border-t border-stone-200 bg-white sheet-px pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                  {totalsBlock}
                  <button onClick={() => { startCheckout(); goCoStep(0); }} className="w-full btn-h mt-3 rounded-full bg-ink hover:bg-ink-soft text-white font-semibold text-[0.9375rem] inline-flex items-center justify-center gap-2 transition-colors">
                    Continuar <I.Arrow size={18} />
                  </button>
                  <button onClick={closeCart} className="w-full h-11 mt-1 text-[0.875rem] font-semibold text-ink-soft hover:text-ink">Seguir comprando</button>
                </div>
              )}
            </>
          ) : (
            <form onSubmit={onWizardSubmit} noValidate className="flex-1 min-h-0 flex flex-col">
              <div className="sheet-px pb-4">{timeline}</div>
              <div key={coCurrent.key} className="toast-in flex-1 min-h-0 overflow-y-auto overscroll-contain sheet-px pb-5">
                {stepContent}
              </div>
              <div className="border-t border-stone-200 bg-white sheet-px pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
                <div className="flex items-baseline justify-between mb-3 text-[0.875rem]">
                  <span className="text-ink-muted">Total ({cartCount} {cartCount === 1 ? 'producto' : 'productos'})</span>
                  <span className="font-display font-extrabold text-[1.25rem] tabular-nums">{money(cartTotal)}</span>
                </div>
                {wizardNav(() => setCartStep('cart'), 'Carrito')}
              </div>
            </form>
          )}
        </Sheet>
      )}

      {/* ---------- COMBOS DE EMPANADAS ---------- */}
      <Sheet open={!!empanadaModal} onClose={closeEmpanada} side={false} labelledBy="emp-title">
        {empanadaModal && (
          <>
            <div className="flex items-start gap-3 sheet-px pt-2 md:pt-6 pb-4">
              <img src={imageFor(empanadaModal)} alt="" className="w-16 h-16 rounded-xl object-cover bg-stone-100 shrink-0" />
              <div className="flex-1 min-w-0">
                <h2 id="emp-title" className="font-display font-extrabold text-xl leading-tight">{empanadaModal.name}</h2>
                <p className="text-sm text-ink-muted mt-0.5 tabular-nums">{money(empanadaModal.price)} c/u</p>
              </div>
              <button onClick={closeEmpanada} className="w-10 h-10 grid place-items-center rounded-full bg-white border border-stone-200 hover:bg-stone-100" aria-label="Cerrar"><I.X size={18} /></button>
            </div>
            <div className="sheet-px pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-2.5 overflow-y-auto">
              <p className="text-sm font-semibold">¿Cuántas querés?</p>
              {EMPANADA_OPTIONS.map(opt => {
                const full = empanadaModal.price * opt.qty;
                const price = opt.discount ? Math.round(full * (1 - opt.discount)) : full;
                return (
                  <button key={opt.key} onClick={() => {
                    addToCart({ ...empanadaModal, id: `${empanadaModal.id}_${opt.key}`, name: empanadaModal.name + opt.suffix, price }, 1);
                    setEmpanadaModal(null);
                  }} className="w-full h-16 px-4 rounded-2xl bg-white border border-stone-200 hover:border-ink flex items-center justify-between gap-3 text-left transition-colors active:scale-[0.99]">
                    <span className="flex items-center gap-3">
                      <span className="font-semibold">{opt.label}</span>
                      {opt.discount > 0 && <span className="text-[11px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">{Math.round(opt.discount * 100)}% off</span>}
                    </span>
                    <span className="flex items-center gap-2">
                      {opt.discount > 0 && <span className="text-xs text-ink-muted line-through tabular-nums">{money(full)}</span>}
                      <span className="font-bold tabular-nums">{money(price)}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </Sheet>
    </div>
  );
}
