import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp } from "firebase/app";
import { Reveal } from './ui.jsx';
import { getFirestore, collection, onSnapshot, doc } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCiymF8VaRWbKexOpM7kLQvwh7PzP2kgkE",
  authDomain: "rotiserias-react.firebaseapp.com",
  projectId: "rotiserias-react",
  storageBucket: "rotiserias-react.firebasestorage.app",
  messagingSenderId: "113354389545",
  appId: "1:113354389545:web:b3378a1f9f2116b09b8438",
  measurementId: "G-NPS9SJFNX4"
};

const appFirebase = initializeApp(firebaseConfig);
const db = getFirestore(appFirebase);

const WHATSAPP_NUMBER = "5491138768032"; // Número de WhatsApp para pedidos
const WHATSAPP_DISPLAY = "11 3876-8032";   // Cómo se muestra en pantalla
const WHATSAPP_HELLO = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('¡Hola Rotisería Al Paso! Quiero hacer una consulta.')}`;
const HEADER_IMAGES = [
  "https://images.unsplash.com/photo-1495147466023-ac5c588e2e94?q=80&w=2070&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=2070&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?q=80&w=2070&auto=format&fit=crop"
];

// --- NUEVA CONSTANTE PARA EL FOOTER ---
const FOOTER_IMAGE = "https://firebasestorage.googleapis.com/v0/b/pedido-digital-online.firebasestorage.app/o/footer_rotiseria.png?alt=media&token=09c15bf3-0f80-4c7b-8934-a6a038822d25";

const Icons = {
  Cart: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>,
  Search: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>,
  Plus: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>,
  Minus: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/></svg>,
  Close: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>,
  Bike: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5.5 17a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Zm13 0a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z"/><path d="M2 17h1.5"/><path d="M19 17h3"/><path d="M8 17h5.5"/><path d="M16.5 12H8L6 4H3"/><path d="M21 9h-7l-1 3h9l-1 5Z"/></svg>,
  Store: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/><path d="M22 7v3a2 2 0 0 1-2 2v0a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12v0a2 2 0 0 1-2-2V7"/></svg>,
  ArrowRight: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>,
  ArrowLeft: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg>,
  Code: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>,
  Instagram: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>,
  Heart: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>,
  Whatsapp: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.008-.57-.008-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>,
};

const QuantityControl = ({ quantity, onIncrease, onDecrease, size = 'md' }) => {
  const btnClass = `flex items-center justify-center rounded-full bg-stone-100 hover:bg-rose-500 hover:text-white transition-colors ${size === 'sm' ? 'w-6 h-6' : 'w-8 h-8'}`;
  return (
    <div className="flex items-center gap-3 bg-white rounded-full border border-stone-200 px-2 py-1 shadow-sm">
      <button onClick={onDecrease} className={btnClass}><Icons.Minus /></button>
      <span className={`font-bold text-stone-800 ${size === 'sm' ? 'text-sm' : 'text-base'}`}>{quantity}</span>
      <button onClick={onIncrease} className={btnClass}><Icons.Plus /></button>
    </div>
  );
};

export default function App() {
  const [cart, setCart] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortOption, setSortOption] = useState("default");
  const [isMobile, setIsMobile] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [empanadaModal, setEmpanadaModal] = useState(null);
  const [currentHeaderIndex, setCurrentHeaderIndex] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const menuRef = useRef(null);
  
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [marqueeText, setMarqueeText] = useState("Cargando...");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubProd = onSnapshot(collection(db, "products"), (snap) => {
      setProducts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setIsLoading(false);
    });
    // Ahora las categorías vienen de Firebase
    const unsubCats = onSnapshot(collection(db, "categories"), (snap) => {
      let cats = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setCategories(cats.sort((a,b) => a.order - b.order));
    });
    const unsubSett = onSnapshot(doc(db, "settings", "main_settings"), (d) => {
       if(d.exists()) setMarqueeText(d.data().marqueeText);
       else setMarqueeText("✨ Sabores que enamoran • Envíos a todo el barrio");
    });
    return () => { unsubProd(); unsubCats(); unsubSett(); };
  }, []);

  const [checkoutData, setCheckoutData] = useState({
    type: 'delivery', paymentMethod: '', cashAmount: '', name: '', phone: '', address: '', number: '', crossStreets: ''
  });
  const phoneDigits = checkoutData.phone.replace(/\D/g, '');
  const isPhoneValid = phoneDigits.length >= 8;

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const itemsPerPage = isMobile ? 5 : 8;

  useEffect(() => {
    const interval = setInterval(() => setCurrentHeaderIndex(prev => (prev + 1) % HEADER_IMAGES.length), 4000);
    return () => clearInterval(interval);
  }, []);

  // Modificado para aceptar directamente un objeto "producto combo" completo
  const addToCart = (product, quantityToAdd = 1) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + quantityToAdd } : item);
      return [...prev, { ...product, quantity: quantityToAdd }];
    });
  };

  const updateQuantity = (id, delta) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) return { ...item, quantity: Math.max(0, item.quantity + delta) };
      return item;
    }).filter(item => item.quantity > 0));
  };

  const cartTotal = useMemo(() => cart.reduce((total, item) => total + (item.price * item.quantity), 0), [cart]);

  const handleCategorySelect = (catId) => {
    setCategoryFilter(catId);
    setSearchTerm("");
    setCurrentPage(1);
    menuRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const filteredProducts = useMemo(() => {
    let items = products; 
    if (categoryFilter !== 'all') items = items.filter(p => p.category === categoryFilter);
    if (searchTerm) items = items.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
    return items;
  }, [searchTerm, categoryFilter, sortOption, products]);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredProducts.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);

  const handleCheckout = () => {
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

  return (
    <div className="font-sans text-stone-800 bg-stone-50 min-h-dvh overflow-x-clip">
        <style>{`
            /* ESTILO DE SCROLLBAR FINO Y ELEGANTE (Modo Responsive para PC) */
            .scrollbar-thin::-webkit-scrollbar { width: 5px; height: 5px; }
            .scrollbar-thin::-webkit-scrollbar-track { background: transparent; }
            .scrollbar-thin::-webkit-scrollbar-thumb { background: #d6d3d1; border-radius: 10px; }
            .scrollbar-thin::-webkit-scrollbar-thumb:hover { background: #a8a29e; }
            
            .scrollbar-hide::-webkit-scrollbar { display: none; }
            .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
            
            @keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
            .animate-marquee { animation: marquee 20s linear infinite; }
        `}</style>
        
      <section className="relative h-svh min-h-[30rem] overflow-hidden bg-stone-900 flex flex-col">
        <div className="absolute top-0 left-0 right-0 z-20 bg-stone-900/80 text-rose-100 py-2 text-xs md:text-sm font-light tracking-widest uppercase backdrop-blur-md border-b border-white/10 overflow-hidden whitespace-nowrap">
            <div className="animate-marquee flex gap-12">
                {[...Array(5)].map((_, i) => <span key={i}>{marqueeText}</span>)}
            </div>
        </div>
        {HEADER_IMAGES.map((img, index) => (
          <div key={index} className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ease-in-out ${index === currentHeaderIndex ? 'opacity-60' : 'opacity-0'}`} style={{ backgroundImage: `url(${img})` }} />
        ))}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4 z-10 bg-gradient-to-t from-stone-900/60 to-transparent">
          <h1 className="rise-in fluid-hero-title font-serif font-bold text-white tracking-tight drop-shadow-2xl mb-4">
            ROTISERÍA <br className="md:hidden" /><span className="text-rose-400 italic">Al Paso</span>
          </h1>
          <p className="rise-in fluid-hero-sub text-white/90 font-light tracking-widest drop-shadow-md mb-8 md:mb-10" style={{ '--rise-delay': '150ms' }}>SABORES HECHOS CON AMOR</p>
          <div className="rise-in flex flex-col sm:flex-row items-center gap-3 sm:gap-4 w-full sm:w-auto max-w-xs sm:max-w-none" style={{ '--rise-delay': '300ms' }}>
             <button onClick={() => menuRef.current?.scrollIntoView({ behavior: 'smooth' })} className="w-full sm:w-auto bg-rose-500 hover:bg-rose-400 text-white font-bold py-4 px-10 rounded-full transition-all transform hover:scale-105 shadow-xl shadow-rose-500/30 uppercase text-sm tracking-wider">Ver Menú</button>
             <a href={WHATSAPP_HELLO} target="_blank" rel="noopener noreferrer" className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-[#25D366] backdrop-blur-md border border-white/30 hover:border-[#25D366] text-white font-bold py-4 px-8 rounded-full transition-all transform hover:scale-105 text-sm tracking-wide">
               <Icons.Whatsapp /> <span>Pedí al <span className="whitespace-nowrap">{WHATSAPP_DISPLAY}</span></span>
             </a>
          </div>
          <p className="rise-in mt-6 text-white/70 text-xs md:text-sm tracking-wide flex items-center gap-2" style={{ '--rise-delay': '450ms' }}>
            <Icons.Bike /> Delivery o retiro en el local
          </p>
        </div>
      </section>

      <section className="relative min-h-svh bg-stone-50 flex flex-col justify-center fluid-section-y px-4 md:px-8 overflow-hidden">
        <div className="relative z-10 max-w-7xl mx-auto w-full h-full flex flex-col justify-center">
          <Reveal as="h2" className="fluid-h2 font-serif text-stone-800 text-center mb-10 md:mb-14 tracking-tight">Especialidades de la <span className="text-rose-500 italic">casa</span></Reveal>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4 md:gap-6 md:max-h-[62svh] md:auto-rows-[minmax(12rem,1fr)] overflow-y-auto p-1 pb-4 scrollbar-thin">
            {categories.map((cat, i) => (
              <Reveal key={cat.id} variant="zoom" delay={(i % 6) * 70} className="h-44 sm:h-52 md:h-full">
                <button onClick={() => handleCategorySelect(cat.id)} className="group relative w-full h-full rounded-[2rem] overflow-hidden bg-white shadow-sm border border-stone-100 transition-all duration-500 hover:shadow-2xl hover:shadow-rose-500/20 hover:-translate-y-1 focus:outline-none focus-visible:ring-4 focus-visible:ring-rose-200">
                  <img src={cat.image || "https://via.placeholder.com/600"} alt={cat.label} loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-90" />
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-900/80 via-stone-900/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-4 md:p-5 text-center">
                    <h3 className="text-base md:text-lg font-serif font-bold text-white tracking-wide group-hover:text-rose-200 transition-colors">{cat.label}</h3>
                  </div>
                </button>
              </Reveal>
            ))}
          </div>
          <Reveal className="text-center mt-10 md:mt-12">
            <button onClick={() => handleCategorySelect('all')} className="inline-flex items-center gap-2 text-stone-500 hover:text-rose-500 transition-colors border-b border-transparent hover:border-rose-300 pb-1 font-medium">Explorar menú completo <Icons.ArrowRight /></button>
          </Reveal>
        </div>
      </section>

      <div ref={menuRef} className="bg-white pb-12 min-h-svh scroll-mt-0">
        <nav className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl shadow-sm py-4 px-4 md:px-8 border-b border-stone-100 mb-12">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="flex gap-3 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-thin">
                    <button onClick={() => {setCategoryFilter('all'); setCurrentPage(1);}} className={`px-5 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors flex-shrink-0 ${categoryFilter === 'all' ? 'bg-stone-800 text-white shadow-md' : 'bg-stone-50 text-stone-600 hover:bg-stone-100 border border-stone-200'}`}>Todo</button>
                    {categories.map(cat => (
                        <button key={cat.id} onClick={() => {setCategoryFilter(cat.id); setCurrentPage(1);}} className={`px-5 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all flex-shrink-0 ${categoryFilter === cat.id ? 'bg-rose-500 text-white shadow-md shadow-rose-500/30' : 'bg-stone-50 text-stone-600 hover:bg-stone-100 border border-stone-200'}`}>{cat.label}</button>
                    ))}
                </div>
                <div className="flex gap-2 w-full md:w-auto">
                    <div className="relative flex-grow">
                        <input type="text" placeholder="Buscar delicias..." className="w-full pl-11 pr-4 py-2.5 bg-stone-50 border border-stone-200 rounded-full text-base md:text-sm focus:outline-none focus:ring-2 focus:ring-rose-200 focus:border-rose-400 transition-all" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                        <div className="absolute left-4 top-3 text-stone-400"><Icons.Search /></div>
                    </div>
                </div>
            </div>
        </nav>

        <main className="max-w-7xl mx-auto px-4 flex-grow w-full">
            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-8">
                    {[1,2,3,4].map(i => <div key={i} className="h-72 bg-stone-100 animate-pulse rounded-[2rem]"></div>)}
                </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-8">
              {currentItems.map((product, i) => (
                  <Reveal key={product.id} delay={(i % 4) * 90} className="h-full">
                  <div className="bg-white rounded-[2rem] overflow-hidden shadow-sm border border-stone-100 flex flex-col h-full hover:-translate-y-2 hover:shadow-xl hover:shadow-rose-100/50 transition-all duration-300 group">
                  <div className="overflow-hidden relative aspect-[4/3] md:aspect-auto md:h-52 lg:h-56">
                      <img src={product.image || categories.find(c => c.id === product.category)?.image || "https://via.placeholder.com/600"} alt={product.name} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                      <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm text-stone-800 text-sm font-bold px-3 py-1.5 rounded-full shadow-sm">${product.price.toLocaleString('es-AR')}</div>
                  </div>
                  <div className="p-6 flex flex-col flex-grow">
                      <h3 className="text-xl font-serif font-bold text-stone-800 leading-tight mb-2">{product.name}</h3>
                      <p className="text-stone-500 text-sm mb-6 flex-grow leading-relaxed line-clamp-3">{product.description}</p>
                      <button onClick={() => {
                          if (product.category === 'empanadas') {
                              setEmpanadaModal(product);
                          } else {
                              addToCart(product);
                          }
                      }} className="w-full bg-rose-50 text-rose-600 font-bold py-3 rounded-xl hover:bg-rose-500 hover:text-white transition-colors text-sm active:scale-95 shadow-sm">Añadir al Pedido</button>
                  </div>
                  </div>
                  </Reveal>
              ))}
              </div>
            )}

            {totalPages > 1 && (
                <div className="flex justify-center items-center gap-6 mt-16 pb-12">
                    <button onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} disabled={currentPage === 1} className="p-3 rounded-full bg-white border border-stone-200 shadow-sm hover:bg-rose-50 hover:text-rose-500 hover:border-rose-200 transition-colors disabled:opacity-30"><Icons.ArrowLeft /></button>
                    <span className="font-medium text-stone-500 text-sm">Página <span className="text-stone-800 font-bold">{currentPage}</span> / {totalPages}</span>
                    <button onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} disabled={currentPage === totalPages} className="p-3 rounded-full bg-white border border-stone-200 shadow-sm hover:bg-rose-50 hover:text-rose-500 hover:border-rose-200 transition-colors disabled:opacity-30"><Icons.ArrowRight /></button>
                </div>
            )}
            
            {!isLoading && currentItems.length === 0 && (
                <div className="text-center py-20 text-stone-400">
                    <div className="inline-flex justify-center items-center w-16 h-16 rounded-full bg-stone-50 mb-4 text-rose-300"><Icons.Heart /></div>
                    <p className="text-lg font-medium">No encontramos productos aquí.</p>
                    <button onClick={() => handleCategorySelect('all')} className="mt-4 text-rose-500 font-bold hover:text-rose-600 transition-colors border-b border-rose-200">Volver al inicio</button>
                </div>
            )}
        </main>
      </div>

      {/* --- FOOTER ACTUALIZADO CON IMAGEN --- */}
      <footer className="relative pt-24 pb-12 flex flex-col justify-between border-t border-stone-800 overflow-hidden">
        {/* Imagen de fondo */}
        <div 
            className="absolute inset-0 bg-cover bg-center z-0" 
            style={{ backgroundImage: `url(${FOOTER_IMAGE})` }} 
        />
        {/* Filtro oscuro para que se lea el texto */}
        <div className="absolute inset-0 bg-stone-900/80 z-10" />

        <Reveal className="relative z-20 max-w-4xl mx-auto px-6 text-center flex-grow flex flex-col justify-center mb-16">
            <h2 className="fluid-h2 font-serif text-white mb-8 tracking-tight">
                SÍGUENOS EN <span className="text-rose-400 italic">REDES SOCIALES</span>
            </h2>
            <div className="flex flex-col md:flex-row gap-4 justify-center items-center">
                <a href={WHATSAPP_HELLO} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 px-8 py-3.5 bg-[#25D366] text-white border border-[#25D366] rounded-full font-bold text-sm hover:bg-[#20bd5a] transition-all transform hover:-translate-y-1 shadow-lg w-full md:w-auto justify-center">
                    <Icons.Whatsapp /> {WHATSAPP_DISPLAY}
                </a>
                <a href="#" className="flex items-center gap-3 px-8 py-3.5 bg-white/10 backdrop-blur-md text-white border border-white/20 rounded-full font-medium text-sm hover:bg-rose-500 hover:border-rose-500 transition-all transform hover:-translate-y-1 shadow-lg w-full md:w-auto justify-center">
                    <Icons.Instagram /> @rotiseriaalpaso
                </a>
            </div>
        </Reveal>

        <div className="relative z-20 w-full text-center mt-auto">
            <p className="inline-flex items-center gap-2 text-stone-400 text-xs">
                <Icons.Code /> Creado por <span className="text-rose-400 font-bold">Erick Dev</span>
            </p>
        </div>
      </footer>

      {/* BOTÓN FLOTANTE DE WHATSAPP (siempre visible) */}
      <a href={WHATSAPP_HELLO} target="_blank" rel="noopener noreferrer" aria-label={`Escribinos por WhatsApp al ${WHATSAPP_DISPLAY}`} className="fixed z-40 left-4 md:left-6 bottom-[max(1.5rem,env(safe-area-inset-bottom))] h-14 w-14 rounded-full bg-[#25D366] text-white shadow-2xl shadow-[#25D366]/40 flex items-center justify-center hover:scale-110 hover:bg-[#20bd5a] transition-all animate-slide-up">
        <Icons.Whatsapp />
      </a>

      {cart.length > 0 && (
        <div className="fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] right-4 md:right-6 z-40 animate-slide-up">
          <button onClick={() => setIsCartOpen(true)} className="bg-stone-800 text-white h-16 w-16 md:w-auto md:px-6 md:h-14 rounded-full shadow-2xl shadow-stone-900/40 flex items-center justify-center gap-3 hover:scale-105 hover:bg-stone-900 transition-all group">
            <div className="relative"><Icons.Cart /><span className="absolute -top-2 -right-2 bg-rose-500 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full font-bold shadow-sm">{cart.reduce((acc, item) => acc + item.quantity, 0)}</span></div>
            <span className="font-bold text-lg hidden md:block">${cartTotal.toLocaleString('es-AR')}</span>
          </button>
        </div>
      )}

      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm" onClick={() => setIsCartOpen(false)}>
          <div className="bg-white w-full max-w-md rounded-[2rem] shadow-2xl overflow-hidden flex flex-col max-h-[90dvh]" onClick={e => e.stopPropagation()}>
            <div className="p-6 bg-stone-50 border-b border-stone-100 flex justify-between items-center">
              <h2 className="text-xl font-serif font-bold text-stone-800">Tu Pedido</h2>
              <button onClick={() => setIsCartOpen(false)} className="text-stone-400 hover:text-rose-500 transition-colors"><Icons.Close /></button>
            </div>
            <div className="p-6 overflow-y-auto flex-grow space-y-5 scrollbar-thin">
              {cart.map(item => (
                <div key={item.id} className="flex items-center justify-between border-b border-stone-50 pb-5 last:border-0">
                  <div className="flex items-center gap-4">
                    <img src={item.image || categories.find(c => c.id === item.category)?.image} className="w-16 h-16 rounded-2xl object-cover shadow-sm" alt={item.name} />
                    <div><h4 className="font-bold text-stone-800 leading-tight">{item.name}</h4><p className="text-sm text-rose-500 font-bold mt-1">${(item.price * item.quantity).toLocaleString('es-AR')}</p></div>
                  </div>
                  <QuantityControl quantity={item.quantity} size="sm" onIncrease={() => updateQuantity(item.id, 1)} onDecrease={() => updateQuantity(item.id, -1)} />
                </div>
              ))}
            </div>
            {cart.length > 0 && (
              <div className="p-6 bg-white border-t border-stone-100">
                <div className="flex justify-between items-center mb-6"><span className="text-stone-500 font-medium">Total Estimado</span><span className="text-3xl font-serif font-bold text-stone-800">${cartTotal.toLocaleString('es-AR')}</span></div>
                <button onClick={() => { setIsCartOpen(false); setIsCheckoutOpen(true); }} className="w-full bg-rose-500 text-white font-bold py-4 rounded-xl hover:bg-rose-600 transition-colors shadow-md shadow-rose-500/20">Continuar con el pago</button>
              </div>
            )}
          </div>
        </div>
      )}

      {isCheckoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm" onClick={() => setIsCheckoutOpen(false)}>
          <div className="bg-white w-full max-w-lg rounded-[2rem] shadow-2xl overflow-hidden flex flex-col max-h-[90dvh]" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-stone-100 flex justify-between items-center bg-stone-50">
              <h2 className="text-xl font-serif font-bold text-stone-800">Finalizar Pedido</h2>
              <button onClick={() => setIsCheckoutOpen(false)} className="text-stone-400 hover:text-stone-800"><Icons.Close /></button>
            </div>
            <div className="p-6 overflow-y-auto space-y-8 scrollbar-thin">
                <section>
                    <h3 className="text-xs font-bold text-stone-400 uppercase tracking-widest mb-4">1. Tipo de Entrega</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <button onClick={() => setCheckoutData({...checkoutData, type: 'delivery'})} className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all ${checkoutData.type === 'delivery' ? 'border-rose-400 bg-rose-50 text-rose-600' : 'border-stone-100 text-stone-500 hover:border-stone-200'}`}><Icons.Bike /><span className="font-bold text-sm">Delivery</span></button>
                        <button onClick={() => setCheckoutData({...checkoutData, type: 'pickup'})} className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all ${checkoutData.type === 'pickup' ? 'border-rose-400 bg-rose-50 text-rose-600' : 'border-stone-100 text-stone-500 hover:border-stone-200'}`}><Icons.Store /><span className="font-bold text-sm">Retiro</span></button>
                    </div>
                </section>
                <section className="space-y-4">
                    <h3 className="text-xs font-bold text-stone-400 uppercase tracking-widest mb-2">2. {checkoutData.type === 'delivery' ? 'Datos de Envío' : 'Datos de Contacto'}</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="co-name" className="field-label">Nombre y apellido</label>
                            <input id="co-name" type="text" autoComplete="name" placeholder="Ej. Juan Pérez" className="field-input" value={checkoutData.name} onChange={e => setCheckoutData({...checkoutData, name: e.target.value})} />
                        </div>
                        <div>
                            <label htmlFor="co-phone" className="field-label">Teléfono</label>
                            <input id="co-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="Ej. 11 2345-6789" className={`field-input ${checkoutData.phone && !isPhoneValid ? 'border-red-300 focus:border-red-300 focus:ring-red-100' : ''}`} value={checkoutData.phone} onChange={e => setCheckoutData({...checkoutData, phone: e.target.value})} aria-describedby="co-phone-help" />
                            <p id="co-phone-help" className={`text-[11px] mt-1 ml-1 ${checkoutData.phone && !isPhoneValid ? 'text-red-500' : 'text-stone-400'}`}>
                                {checkoutData.phone && !isPhoneValid ? 'Revisá el número (mínimo 8 dígitos).' : 'Por si tenemos que avisarte algo del pedido.'}
                            </p>
                        </div>
                    </div>
                    {checkoutData.type === 'delivery' && (
                        <div className="space-y-4 animate-fade-in">
                            <div className="grid grid-cols-3 gap-4">
                                <div className="col-span-2">
                                    <label htmlFor="co-street" className="field-label">Calle</label>
                                    <input id="co-street" type="text" autoComplete="address-line1" placeholder="Ej. Av. San Martín" className="field-input" value={checkoutData.address} onChange={e => setCheckoutData({...checkoutData, address: e.target.value})} />
                                </div>
                                <div className="col-span-1">
                                    <label htmlFor="co-number" className="field-label">Altura</label>
                                    <input id="co-number" type="text" inputMode="numeric" placeholder="1234" className="field-input" value={checkoutData.number} onChange={e => setCheckoutData({...checkoutData, number: e.target.value})} />
                                </div>
                            </div>
                            <div>
                                <label htmlFor="co-cross" className="field-label">Entre calles <span className="normal-case font-medium text-stone-400 tracking-normal">(opcional)</span></label>
                                <input id="co-cross" type="text" placeholder="Ej. Belgrano y Moreno" className="field-input" value={checkoutData.crossStreets} onChange={e => setCheckoutData({...checkoutData, crossStreets: e.target.value})} />
                            </div>
                        </div>
                    )}
                </section>
                <section>
                    <h3 className="text-xs font-bold text-stone-400 uppercase tracking-widest mb-4">3. Forma de Pago</h3>
                    <div className="space-y-3">
                        <label className={`flex items-center gap-3 p-4 border rounded-2xl cursor-pointer transition-all ${checkoutData.paymentMethod === 'mercadopago' ? 'border-rose-400 bg-rose-50' : 'border-stone-100 hover:border-stone-200'}`}>
                            <input type="radio" name="payment" className="accent-rose-500 w-5 h-5" onChange={() => setCheckoutData({...checkoutData, paymentMethod: 'mercadopago'})} />
                            <span className="font-medium text-stone-800 text-sm">MercadoPago</span>
                        </label>
                        <label className={`flex items-center gap-3 p-4 border rounded-2xl cursor-pointer transition-all ${checkoutData.paymentMethod === 'efectivo' ? 'border-rose-400 bg-rose-50' : 'border-stone-100 hover:border-stone-200'}`}>
                            <input type="radio" name="payment" className="accent-rose-500 w-5 h-5" onChange={() => setCheckoutData({...checkoutData, paymentMethod: 'efectivo'})} />
                            <span className="font-medium text-stone-800 text-sm">Efectivo</span>
                        </label>
                        {checkoutData.paymentMethod === 'efectivo' && checkoutData.type === 'delivery' && (
                            <div className="animate-fade-in pl-10 mt-2">
                                <label htmlFor="co-cash" className="field-label">¿Con cuánto abonás? <span className="normal-case font-medium text-stone-400 tracking-normal">(para llevarte cambio)</span></label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400">$</span>
                                    <input id="co-cash" type="number" inputMode="numeric" placeholder="Ej. 10000" className="field-input pl-8 bg-white border-rose-200" value={checkoutData.cashAmount} onChange={e => setCheckoutData({...checkoutData, cashAmount: e.target.value})} />
                                </div>
                            </div>
                        )}
                    </div>
                </section>
            </div>
            <div className="p-6 border-t border-stone-100 bg-white">
                <button onClick={handleCheckout} disabled={!checkoutData.paymentMethod || !checkoutData.name || !isPhoneValid || (checkoutData.type === 'delivery' && (!checkoutData.address || !checkoutData.number))} className="w-full bg-[#25D366] text-white font-bold py-4 rounded-xl hover:bg-[#20bd5a] transition-colors shadow-lg shadow-[#25D366]/20 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
                    <Icons.Whatsapp /> ENVIAR PEDIDO POR WHATSAPP
                </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL EMPANADAS (COMBOS POR CANTIDAD) */}
      {empanadaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm animate-fade-in" onClick={() => setEmpanadaModal(null)}>
          <div className="bg-white w-full max-w-sm rounded-[2rem] shadow-2xl overflow-hidden flex flex-col animate-slide-up" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-stone-100 flex justify-between items-center bg-stone-50">
              <div>
                 <h2 className="text-xl font-serif font-bold text-stone-800">{empanadaModal.name}</h2>
                 <p className="text-xs text-stone-500 mt-1">Precio base: ${empanadaModal.price.toLocaleString('es-AR')}</p>
              </div>
              <button onClick={() => setEmpanadaModal(null)} className="text-stone-400 hover:text-stone-800"><Icons.Close /></button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-stone-600 text-center font-medium">¿Cuántas unidades deseas llevar?</p>
              <div className="grid grid-cols-2 gap-3">
                 {/* 1 Unidad */}
                 <button onClick={() => { 
                     addToCart({...empanadaModal, id: empanadaModal.id + '_1', name: empanadaModal.name + ' (1 unid.)', price: empanadaModal.price}, 1); 
                     setEmpanadaModal(null); 
                 }} className="py-3 px-4 rounded-xl border-2 border-stone-100 hover:border-rose-400 hover:bg-rose-50 transition-all active:scale-95 flex flex-col items-center justify-center">
                     <span className="font-bold text-stone-800">1 unidad</span>
                     <span className="text-sm text-rose-500 font-bold mt-0.5">${empanadaModal.price.toLocaleString('es-AR')}</span>
                 </button>
                 
                 {/* 3 Unidades (Sin descuento) */}
                 <button onClick={() => { 
                     const precio3 = empanadaModal.price * 3;
                     addToCart({...empanadaModal, id: empanadaModal.id + '_3', name: empanadaModal.name + ' (3 unid.)', price: precio3}, 1); 
                     setEmpanadaModal(null); 
                 }} className="py-3 px-4 rounded-xl border-2 border-stone-100 hover:border-rose-400 hover:bg-rose-50 transition-all active:scale-95 flex flex-col items-center justify-center">
                     <span className="font-bold text-stone-800">3 unidades</span>
                     <span className="text-sm text-rose-500 font-bold mt-0.5">${(empanadaModal.price * 3).toLocaleString('es-AR')}</span>
                 </button>
                 
                 {/* Media Docena (10% descuento) */}
                 <button onClick={() => { 
                     const precio6 = Math.round((empanadaModal.price * 6) * 0.90);
                     addToCart({...empanadaModal, id: empanadaModal.id + '_6', name: empanadaModal.name + ' (Media Doc.)', price: precio6}, 1); 
                     setEmpanadaModal(null); 
                 }} className="py-3 px-4 rounded-xl border-2 border-stone-100 hover:border-rose-400 hover:bg-rose-50 transition-all active:scale-95 flex flex-col items-center justify-center">
                     <span className="font-bold text-stone-800">Media Doc. (6)</span>
                     <span className="text-sm text-rose-500 font-bold mt-0.5">${Math.round((empanadaModal.price * 6) * 0.90).toLocaleString('es-AR')}</span>
                 </button>
                 
                 {/* 1 Docena (15% descuento) */}
                 <button onClick={() => { 
                     const precio12 = Math.round((empanadaModal.price * 12) * 0.85);
                     addToCart({...empanadaModal, id: empanadaModal.id + '_12', name: empanadaModal.name + ' (1 Docena)', price: precio12}, 1); 
                     setEmpanadaModal(null); 
                 }} className="py-3 px-4 rounded-xl border-2 border-stone-100 hover:border-rose-400 hover:bg-rose-50 transition-all active:scale-95 flex flex-col items-center justify-center">
                     <span className="font-bold text-stone-800">1 Docena (12)</span>
                     <span className="text-sm text-rose-500 font-bold mt-0.5">${Math.round((empanadaModal.price * 12) * 0.85).toLocaleString('es-AR')}</span>
                 </button>
              </div>
              <p className="text-[10px] text-stone-400 text-center leading-tight pt-2">*Los combos de Media Docena y 1 Docena aplican un porcentaje de descuento automático sobre el precio unitario.</p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}