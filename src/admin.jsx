import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db, storage, auth } from './firebase.js';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { collection, addDoc, updateDoc, deleteDoc, doc, onSnapshot, setDoc, writeBatch } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useToast } from './ui.jsx';
import { LOGIN_PATH } from './routes.js';

// --- LISTA DE CARGA AUTOMÁTICA (SEED) ---
const INITIAL_CATEGORIES = [
  { id: 'pizzas', label: 'Pizzas', order: 1, image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=600&auto=format&fit=crop' },
  { id: 'empanadas', label: 'Empanadas', order: 2, image: 'https://media.tycsports.com/files/2025/09/18/883995/empanadas_1440x810.webp?v=1' },
  { id: 'milanesas', label: 'Milanesas', order: 3, image: 'https://images.unsplash.com/photo-1599921841143-819065a55cc6?q=80&w=600&auto=format&fit=crop' },
  { id: 'sandwiches', label: 'Sándwiches', order: 4, image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?q=80&w=600&auto=format&fit=crop' },
  { id: 'tortillas', label: 'Tortillas de Papa', order: 5, image: 'https://images.unsplash.com/photo-1525059337994-6f2a1311b4d4?q=80&w=600&auto=format&fit=crop' },
  { id: 'hamburguesas', label: 'Hamburguesas', order: 6, image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=600&auto=format&fit=crop' },
  { id: 'panchos', label: 'Panchos', order: 7, image: 'https://images.unsplash.com/photo-1612392062631-94dd858cba88?q=80&w=600&auto=format&fit=crop' },
  { id: 'fritas', label: 'Papas Fritas', order: 8, image: 'https://images.unsplash.com/photo-1576107232684-1279f390859f?q=80&w=600&auto=format&fit=crop' },
  { id: 'tequenos', label: 'Tequeños', order: 9, image: 'https://prensamercosur.org/wp-content/uploads/2025/01/tequenos-1024x683-1.jpg' },
  { id: 'platos', label: 'Comidas al Plato', order: 10, image: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?q=80&w=600&auto=format&fit=crop' },
  { id: 'bebidas', label: 'Bebidas', order: 11, image: 'https://images.unsplash.com/photo-1556881286-fc6915169721?q=80&w=600&auto=format&fit=crop' },
];

const SEED_PRODUCTS = [
  // Pizzas
  { name: 'Pizza Muzza', category: 'pizzas', price: 5000, description: '', image: '' },
  { name: 'Pizza Jamón y morrones', category: 'pizzas', price: 5000, description: '', image: '' },
  { name: 'Pizza Jamón', category: 'pizzas', price: 5000, description: '', image: '' },
  { name: 'Pizza Huevo', category: 'pizzas', price: 5000, description: '', image: '' },
  { name: 'Pizza Napolitana', category: 'pizzas', price: 5000, description: '', image: '' },
  { name: 'Pizza Calabresa', category: 'pizzas', price: 5000, description: '', image: '' },
  { name: 'Pizza Anchoas', category: 'pizzas', price: 5000, description: '', image: '' },
  { name: 'Pizza Cochina', category: 'pizzas', price: 5000, description: 'Papas fritas y huevo frito', image: '' },
  { name: 'Pizza Jamón y huevo', category: 'pizzas', price: 5000, description: '', image: '' },
  { name: 'Pizza Jamón y tomate', category: 'pizzas', price: 5000, description: '', image: '' },
  { name: 'Pizza Papas y salchichas', category: 'pizzas', price: 5000, description: '', image: '' },
  // Empanadas
  { name: 'Docena de empanadas', category: 'empanadas', price: 5000, description: '', image: '' },
  { name: '1/2 doc. de empanadas', category: 'empanadas', price: 5000, description: '', image: '' },
  { name: 'Empanada de Pollo', category: 'empanadas', price: 5000, description: '', image: '' },
  { name: 'Empanada de Carne', category: 'empanadas', price: 5000, description: '', image: '' },
  { name: 'Empanada de Jamón y queso', category: 'empanadas', price: 5000, description: '', image: '' },
  { name: 'Promo: 1 Muzza y 1/2 de empanadas', category: 'empanadas', price: 5000, description: '', image: '' },
  // Milanesas
  { name: 'Milanesa con fritas', category: 'milanesas', price: 5000, description: '', image: '' },
  { name: 'Milanesa a caballo con fritas', category: 'milanesas', price: 5000, description: '', image: '' },
  { name: 'Milanesa napolitana con fritas', category: 'milanesas', price: 5000, description: '', image: '' },
  { name: 'Napo jamón y tomate con fritas', category: 'milanesas', price: 5000, description: '', image: '' },
  // Sándwiches
  { name: 'Sándwich Simple', category: 'sandwiches', price: 5000, description: 'Lechuga y tomate', image: '' },
  { name: 'Sándwich Completo', category: 'sandwiches', price: 5000, description: 'Lechuga, tomate, jamón, queso y huevo', image: '' },
  { name: 'Sándwich Completo con fritas', category: 'sandwiches', price: 5000, description: '', image: '' },
  // Tortillas
  { name: 'Tortilla simple', category: 'tortillas', price: 5000, description: '', image: '' },
  { name: 'Tortilla rellena jamón y queso', category: 'tortillas', price: 5000, description: '', image: '' },
  // Hamburguesas
  { name: 'Hamburguesa Simple + fritas', category: 'hamburguesas', price: 5000, description: 'Lechuga y tomate', image: '' },
  { name: 'Hamburguesa Completa con fritas', category: 'hamburguesas', price: 5000, description: '', image: '' },
  // Panchos
  { name: 'Pancho', category: 'panchos', price: 5000, description: '', image: '' },
  // Fritas
  { name: 'Cono de fritas', category: 'fritas', price: 5000, description: '', image: '' },
  { name: 'Porción chica de fritas', category: 'fritas', price: 5000, description: '', image: '' },
  { name: 'Porción Grande de fritas', category: 'fritas', price: 5000, description: '', image: '' },
  { name: 'Papas fritas a caballo', category: 'fritas', price: 5000, description: '', image: '' },
  { name: 'Salchipapas', category: 'fritas', price: 5000, description: 'Papas, salchichas y huevo revuelto', image: '' },
  // Tequeños
  { name: 'Tequeños x6 unidades', category: 'tequenos', price: 5000, description: '', image: '' },
  { name: 'Tequeños x3 unidades', category: 'tequenos', price: 5000, description: '', image: '' },
  // Platos
  { name: 'Canelones', category: 'platos', price: 5000, description: '', image: '' },
  { name: 'Ñoquis', category: 'platos', price: 5000, description: '', image: '' },
  { name: 'Ravioles', category: 'platos', price: 5000, description: '', image: '' },
  { name: 'Bomba de papa', category: 'platos', price: 5000, description: '', image: '' },
  // Bebidas
  { name: 'Coca-Cola', category: 'bebidas', price: 5000, description: '', image: '' },
  { name: 'Sprite', category: 'bebidas', price: 5000, description: '', image: '' },
  { name: 'Pepsi', category: 'bebidas', price: 5000, description: '', image: '' },
  { name: 'Manaos', category: 'bebidas', price: 5000, description: '', image: '' },
  { name: 'Placer (saborizada)', category: 'bebidas', price: 5000, description: '', image: '' },
  { name: 'Soda', category: 'bebidas', price: 5000, description: '', image: '' },
  { name: 'Cerveza', category: 'bebidas', price: 5000, description: '', image: '' },
  { name: 'Lata chica de cerveza', category: 'bebidas', price: 5000, description: '', image: '' },
  { name: 'Latón', category: 'bebidas', price: 5000, description: '', image: '' },
];

const Icons = {
  Burger: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11.1 2.2a2 2 0 0 0-1.8 1.1L7 9h10l-2.3-5.7a2 2 0 0 0-1.8-1.1h-1.8z"/><path d="m3 11 1.7 6.9a2 2 0 0 0 2 1.5h10.6a2 2 0 0 0 2-1.5L21 11H3z"/><path d="M5.6 20.3a2 2 0 0 0 1.8 1.1h9.2a2 2 0 0 0 1.8-1.1l.6-2.3H5l.6 2.3z"/></svg>,
  List: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" x2="21" y1="6" y2="6"/><line x1="8" x2="21" y1="12" y2="12"/><line x1="8" x2="21" y1="18" y2="18"/><line x1="3" x2="3.01" y1="6" y2="6"/><line x1="3" x2="3.01" y1="12" y2="12"/><line x1="3" x2="3.01" y1="18" y2="18"/></svg>,
  Megaphone: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/></svg>,
  AdminPlus: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>,
  Edit: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/></svg>,
  Trash: () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>,
  Upload: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>,
  Check: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
  Logout: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>,
  Search: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>,
  Menu: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>,
  ChevronLeft: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>,
  ChevronRight: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>,
  X: () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>,
  Database: () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>
};

function Admin() {
  const navigate = useNavigate();
  const { notify, confirm } = useToast();
  const [activeTab, setActiveTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [marqueeText, setMarqueeText] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [adminCategoryFilter, setAdminCategoryFilter] = useState("all");
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  
  // Modales
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [currentProduct, setCurrentProduct] = useState(null);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [currentCategory, setCurrentCategory] = useState(null);
  
  const [fileToUpload, setFileToUpload] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  useEffect(() => {
    const unsubProd = onSnapshot(collection(db, "products"), (snap) => {
      setProducts(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    const unsubCats = onSnapshot(collection(db, "categories"), (snap) => {
      let cats = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setCategories(cats.sort((a,b) => a.order - b.order));
    });
    const unsubSettings = onSnapshot(doc(db, "settings", "main_settings"), (d) => {
        if(d.exists()) setMarqueeText(d.data().marqueeText);
    });
    return () => { unsubProd(); unsubCats(); unsubSettings(); };
  }, []);

  // --- LÓGICA DE PRODUCTOS ---
  const handleEditProduct = (product) => {
    setCurrentProduct(product);
    setFileToUpload(null);
    setIsProductModalOpen(true);
  };

  const handleCreateProduct = () => {
    setCurrentProduct({ name: '', price: '', category: categories[0]?.id || 'pizzas', description: '', image: '' });
    setFileToUpload(null);
    setIsProductModalOpen(true);
  };

  const handleDeleteProduct = async (id) => {
    const product = products.find(p => p.id === id);
    const ok = await confirm({
      title: 'Eliminar producto',
      message: `"${product?.name || 'Este producto'}" se borra para siempre y deja de verse en la web.`,
      confirmLabel: 'Eliminar',
      danger: true,
    });
    if (!ok) return;
    try {
      await deleteDoc(doc(db, "products", id));
      notify('Producto eliminado.', 'success');
    } catch (error) {
      notify('No se pudo eliminar: ' + error.message, 'error', 6000);
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
        let imageUrl = currentProduct.image;
        if (fileToUpload) {
            const fileRef = ref(storage, `products/${Date.now()}_${fileToUpload.name}`);
            await uploadBytes(fileRef, fileToUpload);
            imageUrl = await getDownloadURL(fileRef);
        }
        const productData = { ...currentProduct, price: Number(currentProduct.price), image: imageUrl };
        if (currentProduct.id) {
            await updateDoc(doc(db, "products", currentProduct.id), productData);
        } else {
            await addDoc(collection(db, "products"), productData);
        }
        setIsProductModalOpen(false);
        notify(currentProduct.id ? 'Producto actualizado.' : 'Producto creado.', 'success');
    } catch (error) {
        notify("Error al guardar: " + error.message, 'error', 6000);
    } finally {
        setIsSaving(false);
    }
  };

  // --- LÓGICA DE CATEGORÍAS ---
  const handleEditCategory = (category) => {
    setCurrentCategory(category);
    setFileToUpload(null);
    setIsCategoryModalOpen(true);
  };

  const handleCreateCategory = () => {
    setCurrentCategory({ id: `cat_${Date.now()}`, label: '', image: '', order: categories.length + 1 });
    setFileToUpload(null);
    setIsCategoryModalOpen(true);
  };

  const handleDeleteCategory = async (id) => {
    const cat = categories.find(c => c.id === id);
    const count = products.filter(p => p.category === id).length;
    const ok = await confirm({
      title: 'Eliminar categoría',
      message: `Se borra "${cat?.label || id}".${count ? ` Tiene ${count} producto(s) que quedarán sin categoría.` : ''}`,
      confirmLabel: 'Eliminar',
      danger: true,
    });
    if (!ok) return;
    try {
      await deleteDoc(doc(db, "categories", id));
      notify('Categoría eliminada.', 'success');
    } catch (error) {
      notify('No se pudo eliminar: ' + error.message, 'error', 6000);
    }
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
        let imageUrl = currentCategory.image;
        if (fileToUpload) {
            const fileRef = ref(storage, `categories/${Date.now()}_${fileToUpload.name}`);
            await uploadBytes(fileRef, fileToUpload);
            imageUrl = await getDownloadURL(fileRef);
        }
        const categoryData = { ...currentCategory, image: imageUrl };
        await setDoc(doc(db, "categories", currentCategory.id), categoryData, { merge: true });
        setIsCategoryModalOpen(false);
        notify('Categoría guardada.', 'success');
    } catch (error) {
        notify("Error al guardar categoría: " + error.message, 'error', 6000);
    } finally {
        setIsSaving(false);
    }
  };

  // --- CARGA AUTOMÁTICA DEL MENÚ (SEED) ---
  const handleSeedData = async () => {
    const ok = await confirm({
      title: 'Cargar menú de prueba',
      message: 'Se agregan las 11 categorías y 49 productos de ejemplo.',
      confirmLabel: 'Cargar',
    });
    if (!ok) return;
    
    setIsSeeding(true);
    try {
      const batch = writeBatch(db);
      
      INITIAL_CATEGORIES.forEach(cat => {
          const catRef = doc(db, "categories", cat.id);
          batch.set(catRef, cat);
      });

      SEED_PRODUCTS.forEach(prod => {
          const prodRef = doc(collection(db, "products"));
          batch.set(prodRef, prod);
      });

      await batch.commit();
      notify("¡Menú cargado! Tenés 49 productos listos.", 'success');
    } catch (error) {
      notify("Error en la carga: " + error.message, 'error', 6000);
    } finally {
      setIsSeeding(false);
    }
  };

  const handleSaveBanner = async () => {
    try {
      await setDoc(doc(db, "settings", "main_settings"), { marqueeText }, { merge: true });
      notify("¡Cinta actualizada!", 'success');
    } catch (error) {
      notify("No se pudo guardar la cinta: " + error.message, 'error', 6000);
    }
  };

  const handleLogout = async () => {
    const ok = await confirm({ title: 'Cerrar sesión', message: '¿Querés salir del panel?', confirmLabel: 'Salir' });
    if (ok) {
        await signOut(auth);
        navigate(LOGIN_PATH, { replace: true });
    }
  };

  const handleImageChange = (e, isCategory = false) => {
    if (e.target.files[0]) {
        setFileToUpload(e.target.files[0]);
        if(isCategory){
           setCurrentCategory({ ...currentCategory, image: URL.createObjectURL(e.target.files[0]) });
        } else {
           setCurrentProduct({ ...currentProduct, image: URL.createObjectURL(e.target.files[0]) });
        }
    }
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = adminCategoryFilter === 'all' || p.category === adminCategoryFilter;
    return matchesSearch && matchesCategory;
  });
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const currentProducts = filteredProducts.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const nextPage = () => setCurrentPage(prev => Math.min(prev + 1, totalPages));
  const prevPage = () => setCurrentPage(prev => Math.max(prev - 1, 1));

  const SidebarItem = ({ id, label, icon: Icon }) => (
    <button onClick={(e) => { e.stopPropagation(); setActiveTab(id); setIsMobileSidebarOpen(false); }} className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all font-medium whitespace-nowrap overflow-hidden z-20 relative ${activeTab === id ? 'bg-rose-50 text-rose-600 shadow-sm' : 'text-stone-500 hover:bg-stone-100 hover:text-stone-800'}`}>
      <div className="min-w-[20px]"><Icon /></div>
      <span className={`transition-opacity duration-300 ${isSidebarExpanded ? 'opacity-100' : 'opacity-0 md:hidden group-hover:block'}`}>{label}</span>
    </button>
  );

  return (
    <div className="flex h-dvh bg-stone-50 font-sans text-stone-800 overflow-hidden relative">
      <aside onClick={() => setIsSidebarExpanded(!isSidebarExpanded)} className={`fixed md:relative inset-y-0 left-0 z-30 bg-white border-r border-stone-200 flex flex-col p-3 shadow-sm transition-all duration-300 ease-in-out cursor-pointer group/sidebar ${isMobileSidebarOpen ? 'translate-x-0 w-64' : '-translate-x-full md:translate-x-0'} ${isSidebarExpanded ? 'md:w-64' : 'md:w-20'}`}>
        <div className="relative z-10 flex flex-col h-full">
            <div className="mb-8 px-2 mt-4 flex items-center justify-between md:justify-center">
                <div className={`overflow-hidden transition-all duration-300 ${isSidebarExpanded ? 'w-full opacity-100' : 'w-0 opacity-0 md:w-auto md:opacity-100'}`}>
                    {isSidebarExpanded || isMobileSidebarOpen ? (
                        <div><h1 className="text-xl font-serif text-stone-800 tracking-tight whitespace-nowrap">AL PASO <span className="text-rose-500 font-sans font-bold text-sm align-top">ADMIN</span></h1></div>
                    ) : (<div className="w-8 h-8 rounded-full bg-rose-500 flex items-center justify-center font-bold text-white shadow-sm">A</div>)}
                </div>
                <button onClick={(e) => { e.stopPropagation(); setIsMobileSidebarOpen(false); }} className="md:hidden text-stone-400 hover:text-stone-600"><Icons.X /></button>
            </div>
            <nav className="space-y-2 flex-grow">
                <SidebarItem id="products" label="Productos" icon={Icons.Burger} />
                <SidebarItem id="categories" label="Categorías" icon={Icons.List} />
                <SidebarItem id="banner" label="Cinta / Banner" icon={Icons.Megaphone} />
            </nav>
            <div className="mt-auto pt-4 border-t border-stone-100 relative z-20">
                <button onClick={(e) => { e.stopPropagation(); handleLogout(); }} className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all font-medium text-rose-400 hover:bg-rose-50 hover:text-rose-600`}>
                    <div className="min-w-[20px]"><Icons.Logout /></div>
                    <span className={`transition-opacity duration-300 whitespace-nowrap ${isSidebarExpanded ? 'opacity-100' : 'opacity-0'}`}>Cerrar Sesión</span>
                </button>
            </div>
        </div>
      </aside>

      {isMobileSidebarOpen && <div className="fixed inset-0 bg-stone-900/20 z-20 md:hidden backdrop-blur-sm" onClick={() => setIsMobileSidebarOpen(false)} />}

      <main className="flex-1 overflow-y-auto relative w-full bg-stone-50">
        <header className="bg-white border-b border-stone-200 sticky top-0 z-10 px-4 md:px-8 py-4 flex justify-between items-center shadow-sm">
            <div className="flex items-center gap-4">
                <button onClick={() => setIsMobileSidebarOpen(true)} className="md:hidden text-stone-600 hover:text-stone-900"><Icons.Menu /></button>
                <h2 className="text-lg md:text-xl font-serif text-stone-800 capitalize truncate">{activeTab === 'products' ? 'Productos' : activeTab === 'categories' ? 'Categorías' : 'Banner'}</h2>
            </div>
            <div className="flex items-center gap-3">
                <div className="hidden md:block text-right"><p className="text-sm font-bold text-stone-800">Admin</p><p className="text-xs text-stone-400">Rotisería Al Paso</p></div>
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-rose-100 flex items-center justify-center text-rose-600 font-bold border border-rose-200">A</div>
            </div>
        </header>

        <div key={activeTab} className="rise-in p-4 md:p-8 max-w-6xl mx-auto pb-[max(6rem,env(safe-area-inset-bottom))]">
            {activeTab === 'products' && (
                <div className="space-y-6">
                    <div className="flex flex-col md:flex-row justify-between gap-4">
                        <div className="flex flex-col md:flex-row gap-2 w-full md:w-auto">
                            <div className="relative w-full md:w-64">
                                <input type="text" placeholder="Buscar..." className="w-full pl-10 pr-4 py-3 bg-white border border-stone-200 rounded-xl focus:ring-2 focus:ring-rose-200 focus:border-rose-400 focus:outline-none shadow-sm text-base md:text-sm" value={searchTerm} onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}/>
                                <div className="absolute left-3 top-3.5 text-stone-400"><Icons.Search /></div>
                            </div>
                            <select 
                                className="w-full md:w-auto p-3 bg-white border border-stone-200 rounded-xl focus:ring-2 focus:ring-rose-200 focus:border-rose-400 focus:outline-none shadow-sm text-base md:text-sm text-stone-600 font-medium"
                                value={adminCategoryFilter}
                                onChange={(e) => { setAdminCategoryFilter(e.target.value); setCurrentPage(1); }}
                            >
                                <option value="all">Todas las categorías</option>
                                {categories.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                            </select>
                        </div>
                        <div className="flex gap-2">
                           <button onClick={handleCreateProduct} className="bg-rose-500 text-white px-6 py-3 rounded-xl font-bold hover:bg-rose-600 transition-colors shadow-sm flex items-center justify-center gap-2 text-sm"><Icons.AdminPlus /> Nuevo</button>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
                        <table className="w-full text-left hidden md:table">
                            <thead className="bg-stone-50 border-b border-stone-200 text-stone-500 text-xs uppercase tracking-wider">
                                <tr><th className="px-6 py-4 font-bold">Producto</th><th className="px-6 py-4 font-bold">Categoría</th><th className="px-6 py-4 font-bold">Precio</th><th className="px-6 py-4 font-bold text-right">Acciones</th></tr>
                            </thead>
                            <tbody className="divide-y divide-stone-100">
                                {currentProducts.map(product => (
                                    <tr key={product.id} className="hover:bg-stone-50 transition-colors group">
                                        <td className="px-6 py-4"><div className="flex items-center gap-4"><img src={product.image || categories.find(c => c.id === product.category)?.image || "https://via.placeholder.com/150"} className="w-12 h-12 rounded-lg object-cover shadow-sm bg-stone-100" /><div><p className="font-bold text-stone-800">{product.name}</p><p className="text-xs text-stone-400 truncate max-w-[200px]">{product.description}</p></div></div></td>
                                        <td className="px-6 py-4"><span className="px-3 py-1 bg-stone-100 text-stone-600 rounded-full text-xs font-bold border border-stone-200">{categories.find(c => c.id === product.category)?.label || product.category}</span></td>
                                        <td className="px-6 py-4 font-medium text-stone-800">${product.price?.toLocaleString('es-AR')}</td>
                                        <td className="px-6 py-4 text-right"><div className="flex justify-end gap-2"><button onClick={() => handleEditProduct(product)} className="p-2 bg-stone-50 hover:bg-rose-50 text-stone-400 hover:text-rose-500 rounded-lg transition-colors"><Icons.Edit /></button><button onClick={() => handleDeleteProduct(product.id)} className="p-2 bg-stone-50 hover:bg-red-50 text-stone-400 hover:text-red-500 rounded-lg transition-colors"><Icons.Trash /></button></div></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <div className="md:hidden divide-y divide-stone-100">
                             {currentProducts.map(product => (
                                <div key={product.id} className="p-4 flex gap-4 items-start">
                                    <img src={product.image || categories.find(c => c.id === product.category)?.image || "https://via.placeholder.com/150"} className="w-20 h-20 rounded-xl object-cover shadow-sm bg-stone-100 flex-shrink-0" />
                                    <div className="flex-grow">
                                        <div className="flex justify-between items-start mb-1"><h3 className="font-bold text-stone-800">{product.name}</h3><span className="font-bold text-rose-500">${product.price?.toLocaleString('es-AR')}</span></div>
                                        <p className="text-xs text-stone-500 line-clamp-2 mb-2">{product.description}</p>
                                        <div className="flex justify-between items-center mt-2"><span className="text-[10px] bg-stone-100 px-2 py-1 rounded text-stone-500 uppercase font-bold">{categories.find(c => c.id === product.category)?.label || product.category}</span><div className="flex gap-2"><button onClick={() => handleEditProduct(product)} className="p-2 bg-stone-50 text-stone-500 rounded-lg hover:text-rose-500"><Icons.Edit /></button><button onClick={() => handleDeleteProduct(product.id)} className="p-2 bg-red-50 text-red-400 rounded-lg"><Icons.Trash /></button></div></div>
                                    </div>
                                </div>
                             ))}
                        </div>
                        {currentProducts.length === 0 && <div className="p-12 text-center text-stone-400 font-light">No hay productos cargados en esta base.</div>}
                    </div>
                    {totalPages > 1 && (
                        <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-stone-200">
                            <button onClick={prevPage} disabled={currentPage === 1} className="flex items-center gap-1 px-4 py-2 text-sm font-bold text-stone-500 bg-stone-50 rounded-lg disabled:opacity-50 hover:bg-stone-100 transition-colors"><Icons.ChevronLeft /> Anterior</button>
                            <span className="text-sm font-medium text-stone-400">Página <span className="text-stone-700 font-bold">{currentPage}</span> de {totalPages}</span>
                            <button onClick={nextPage} disabled={currentPage === totalPages} className="flex items-center gap-1 px-4 py-2 text-sm font-bold text-stone-500 bg-stone-50 rounded-lg disabled:opacity-50 hover:bg-stone-100 transition-colors">Siguiente <Icons.ChevronRight /></button>
                        </div>
                    )}
                </div>
            )}

            {activeTab === 'categories' && (
                <div className="space-y-6">
                    <div className="flex justify-end">
                        <button onClick={handleCreateCategory} className="bg-rose-500 text-white px-6 py-3 rounded-xl font-bold hover:bg-rose-600 transition-colors shadow-sm flex items-center justify-center gap-2 text-sm"><Icons.AdminPlus /> Nueva Categoría</button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {categories.map(cat => (
                            <div key={cat.id} className="bg-white rounded-2xl p-4 shadow-sm border border-stone-200 flex flex-col gap-4 relative group">
                                <div className="absolute top-6 right-6 z-10 flex gap-2 md:opacity-0 md:group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                                    <button onClick={() => handleEditCategory(cat)} className="p-2 bg-white/90 backdrop-blur text-stone-700 hover:text-rose-500 rounded-lg shadow-sm"><Icons.Edit /></button>
                                    <button onClick={() => handleDeleteCategory(cat.id)} className="p-2 bg-white/90 backdrop-blur text-red-500 hover:text-red-700 rounded-lg shadow-sm"><Icons.Trash /></button>
                                </div>
                                <div className="relative h-40 rounded-xl overflow-hidden">
                                    <img src={cat.image || "https://via.placeholder.com/600"} className="w-full h-full object-cover" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-stone-900/60 to-transparent" />
                                </div>
                                <h3 className="font-serif font-bold text-xl text-stone-800 absolute bottom-6 left-6 text-white drop-shadow-md">{cat.label}</h3>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {activeTab === 'banner' && (
                <div className="max-w-2xl mx-auto">
                    <div className="bg-white rounded-2xl shadow-sm border border-stone-200 overflow-hidden">
                        <div className="bg-stone-50 border-b border-stone-200 p-6 text-stone-800"><h3 className="text-xl font-serif font-bold flex items-center gap-2"><Icons.Megaphone /> Editar Cinta Informativa</h3></div>
                        <div className="p-6 md:p-8">
                            <label className="block font-bold text-stone-600 mb-2">Texto del Anuncio</label>
                            <textarea rows="4" className="w-full p-4 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-rose-200 focus:border-rose-400 focus:outline-none font-medium text-stone-700" value={marqueeText} onChange={(e) => setMarqueeText(e.target.value)} />
                            <div className="mt-6 bg-rose-50 p-4 rounded-xl border border-rose-100"><p className="text-xs font-bold text-rose-800 uppercase mb-2">Previsualización:</p><div className="overflow-hidden whitespace-nowrap bg-stone-800 py-2 px-4 rounded text-rose-50 text-xs font-bold">{marqueeText}</div></div>
                            <button onClick={handleSaveBanner} className="w-full mt-6 bg-rose-500 text-white py-4 rounded-xl font-bold hover:bg-rose-600 transition-colors shadow-sm flex justify-center items-center gap-2"><Icons.Check /> Guardar Cambios</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
      </main>

      {/* MODAL PRODUCTO */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-sm overflow-y-auto">
            <div className="bg-white w-full max-w-2xl rounded-3xl shadow-xl overflow-hidden flex flex-col max-h-[90dvh] animate-fade-in my-auto">
                <div className="p-6 border-b border-stone-100 flex justify-between items-center bg-stone-50">
                    <h2 className="text-xl font-serif font-bold text-stone-800">{currentProduct.id ? 'Editar Producto' : 'Nuevo Producto'}</h2>
                    <button onClick={() => setIsProductModalOpen(false)} className="text-stone-400 hover:text-stone-800"><Icons.X /></button>
                </div>
                <form onSubmit={handleSaveProduct} className="p-6 md:p-8 overflow-y-auto space-y-6">
                    <div className="flex flex-col md:flex-row gap-6">
                        <div className="w-full md:w-1/3">
                            <label className="block text-sm font-bold text-stone-600 mb-2">Imagen Local</label>
                            <div className="aspect-square rounded-2xl bg-stone-50 border-2 border-dashed border-stone-200 flex flex-col items-center justify-center overflow-hidden relative group hover:border-rose-400 transition-colors">
                                {currentProduct.image && !currentProduct.image.startsWith('http') ? <img src={currentProduct.image} className="w-full h-full object-cover" /> : <div className="text-stone-400 text-center p-4"><Icons.Upload /><span className="text-xs block mt-2">Subir Foto</span></div>}
                                <input type="file" accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => handleImageChange(e, false)} />
                                <div className="absolute inset-0 bg-stone-900/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none backdrop-blur-sm"><span className="text-white text-xs font-bold">Cambiar</span></div>
                            </div>
                            <div className="mt-4">
                                <label className="block text-xs font-bold text-stone-500 mb-1">O pega una URL (Link):</label>
                                <input type="url" placeholder="https://..." className="w-full p-2.5 text-base md:text-xs bg-stone-50 border border-stone-200 rounded-lg focus:border-rose-400 focus:outline-none" value={currentProduct.image} onChange={(e) => { setFileToUpload(null); setCurrentProduct({...currentProduct, image: e.target.value})}} />
                                {currentProduct.image && currentProduct.image.startsWith('http') && (
                                   <div className="mt-2 text-xs text-green-600 font-bold flex items-center gap-1"><Icons.Check /> Usando imagen por URL</div>
                                )}
                            </div>
                        </div>
                        <div className="w-full md:w-2/3 space-y-4">
                            <div><label className="block text-sm font-bold text-stone-600 mb-1">Nombre</label><input required type="text" className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl focus:border-rose-400 focus:outline-none" value={currentProduct.name} onChange={(e) => setCurrentProduct({...currentProduct, name: e.target.value})} /></div>
                            <div className="grid grid-cols-2 gap-4">
                                <div><label className="block text-sm font-bold text-stone-600 mb-1">Precio ($)</label><input required type="number" className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl focus:border-rose-400 focus:outline-none" value={currentProduct.price} onChange={(e) => setCurrentProduct({...currentProduct, price: e.target.value})} /></div>
                                <div>
                                    <label className="block text-sm font-bold text-stone-600 mb-1">Categoría</label>
                                    <select className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl focus:border-rose-400 focus:outline-none" value={currentProduct.category} onChange={(e) => setCurrentProduct({...currentProduct, category: e.target.value})}>
                                        {categories.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                                    </select>
                                </div>
                            </div>
                            <div><label className="block text-sm font-bold text-stone-600 mb-1">Descripción</label><textarea rows="3" className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl focus:border-rose-400 focus:outline-none" value={currentProduct.description} onChange={(e) => setCurrentProduct({...currentProduct, description: e.target.value})} /></div>
                        </div>
                    </div>
                    <div className="pt-4 border-t border-stone-100 flex gap-4">
                        <button type="button" onClick={() => setIsProductModalOpen(false)} className="flex-1 py-3 font-bold text-stone-500 hover:bg-stone-50 rounded-xl transition-colors">Cancelar</button>
                        <button type="submit" disabled={isSaving} className="flex-1 py-3 bg-rose-500 text-white font-bold rounded-xl hover:bg-rose-600 transition-colors shadow-sm flex items-center justify-center gap-2">{isSaving ? "Guardando..." : 'Guardar'}</button>
                    </div>
                </form>
            </div>
        </div>
      )}

      {/* MODAL CATEGORÍA */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/40 backdrop-blur-sm overflow-y-auto">
            <div className="bg-white w-full max-w-lg rounded-3xl shadow-xl overflow-hidden flex flex-col max-h-[90dvh] animate-fade-in my-auto">
                <div className="p-6 border-b border-stone-100 flex justify-between items-center bg-stone-50">
                    <h2 className="text-xl font-serif font-bold text-stone-800">{currentCategory.id.startsWith('cat_') ? 'Nueva Categoría' : 'Editar Categoría'}</h2>
                    <button onClick={() => setIsCategoryModalOpen(false)} className="text-stone-400 hover:text-stone-800"><Icons.X /></button>
                </div>
                <form onSubmit={handleSaveCategory} className="p-6 md:p-8 overflow-y-auto space-y-6">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-bold text-stone-600 mb-1">Nombre de Categoría</label>
                            <input required type="text" className="w-full p-3 bg-stone-50 border border-stone-200 rounded-xl focus:border-rose-400 focus:outline-none" value={currentCategory.label} onChange={(e) => setCurrentCategory({...currentCategory, label: e.target.value})} />
                        </div>
                        <div className="flex gap-4 items-center">
                            <div className="w-32 aspect-square rounded-xl bg-stone-50 border-2 border-dashed border-stone-200 flex flex-col items-center justify-center overflow-hidden relative group">
                                {currentCategory.image && !currentCategory.image.startsWith('http') ? <img src={currentCategory.image} className="w-full h-full object-cover" /> : <div className="text-stone-400 text-center"><Icons.Upload /></div>}
                                <input type="file" accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => handleImageChange(e, true)} />
                            </div>
                            <div className="flex-1 space-y-2">
                                <label className="block text-xs font-bold text-stone-500">URL de Imagen (Link):</label>
                                <input type="url" placeholder="https://..." className="w-full p-3 text-base md:text-sm bg-stone-50 border border-stone-200 rounded-xl focus:border-rose-400 focus:outline-none" value={currentCategory.image} onChange={(e) => { setFileToUpload(null); setCurrentCategory({...currentCategory, image: e.target.value})}} />
                                {currentCategory.image && currentCategory.image.startsWith('http') && (
                                   <div className="text-xs text-green-600 font-bold flex items-center gap-1"><Icons.Check /> Link activo</div>
                                )}
                            </div>
                        </div>
                    </div>
                    <div className="pt-4 border-t border-stone-100 flex gap-4">
                        <button type="button" onClick={() => setIsCategoryModalOpen(false)} className="flex-1 py-3 font-bold text-stone-500 hover:bg-stone-50 rounded-xl transition-colors">Cancelar</button>
                        <button type="submit" disabled={isSaving} className="flex-1 py-3 bg-rose-500 text-white font-bold rounded-xl hover:bg-rose-600 transition-colors shadow-sm flex items-center justify-center gap-2">{isSaving ? "Guardando..." : 'Guardar Categoría'}</button>
                    </div>
                </form>
            </div>
        </div>
      )}

    </div>
  );
}

// --- GUARDIÁN: solo entra quien inició sesión con Firebase ---
export default function AdminProtegido() {
  const navigate = useNavigate();
  const [status, setStatus] = useState('checking'); // checking | ok

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) setStatus('ok');
      else navigate(LOGIN_PATH, { replace: true });
    });
    return unsub;
  }, [navigate]);

  if (status !== 'ok') {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-stone-50">
        <div className="w-8 h-8 border-2 border-rose-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  return <Admin />;
}
