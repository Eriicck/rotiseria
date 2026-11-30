// ============================================================
// MENÚ CURADO
// - Qué productos se muestran en la web (y en qué orden) por categoría.
// - Descripciones / ingredientes para los productos que no tienen una cargada.
// Los demás productos NO se borran: siguen en el panel ("Oculto en la web").
// Para mostrar otro, agregá su nombre exacto a la lista de su categoría.
// Si una categoría no está en la lista, se muestran todos sus productos.
// ============================================================

export const normalizar = (t) =>
  (t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();

export const MENU_CURADO = {
  pizzas: ['Pizza Muzza', 'Pizza Napolitana', 'Pizza Jamón y morrones', 'Pizza Calabresa', 'Pizza Cochina'],
  // Las docenas y medias docenas ya se eligen dentro de cada gusto
  empanadas: ['Empanada de Carne', 'Empanada de Pollo', 'Empanada de Jamón y queso', 'Promo: 1 Muzza y 1/2 de empanadas'],
  // "Napo jamón y tomate" repetía a la napolitana
  milanesas: ['Milanesa con fritas', 'Milanesa napolitana con fritas', 'Milanesa a caballo con fritas'],
  sandwiches: ['Sándwich Simple', 'Sándwich Completo', 'Sándwich Completo con fritas'],
  // "Cono" repetía a la porción chica
  fritas: ['Porción chica de fritas', 'Porción Grande de fritas', 'Papas fritas a caballo', 'Salchipapas'],
  hamburguesas: ['Hamburguesa Simple + fritas', 'Hamburguesa Completa con fritas'],
  tortillas: ['Tortilla simple', 'Tortilla rellena jamón y queso'],
  tequenos: ['Tequeños x3 unidades', 'Tequeños x6 unidades'],
  platos: ['Ravioles', 'Ñoquis', 'Canelones', 'Bomba de papa'],
  bebidas: ['Coca-Cola', 'Sprite', 'Manaos', 'Soda', 'Cerveza'],
};

// Descripciones que se muestran si el producto no tiene una cargada en el panel
const DESCRIPCIONES = {
  // Empanadas
  'empanada de carne': 'Carne, cebolla, huevo duro y aceitunas',
  'empanada de pollo': 'Pollo, cebolla y morrón',
  'empanada de jamon y queso': 'Jamón cocido y muzzarella',
  'promo: 1 muzza y 1/2 de empanadas': '1 pizza muzza + media docena de empanadas',
  // Milanesas
  'milanesa con fritas': 'Milanesa de carne con papas fritas',
  'milanesa napolitana con fritas': 'Con salsa de tomate, jamón y muzzarella gratinada. Con papas fritas',
  'milanesa a caballo con fritas': 'Con dos huevos fritos arriba. Con papas fritas',
  // Sándwiches
  'sandwich completo con fritas': 'Lechuga, tomate, jamón, queso y huevo. Con papas fritas',
  // Papas fritas
  'porcion chica de fritas': 'Porción individual de papas fritas',
  'porcion grande de fritas': 'Porción para compartir',
  'papas fritas a caballo': 'Papas fritas con huevos fritos arriba',
  // Hamburguesas
  'hamburguesa simple + fritas': 'Lechuga y tomate. Con papas fritas',
  'hamburguesa completa con fritas': 'Lechuga, tomate, jamón, queso y huevo. Con papas fritas',
  // Otros
  'pancho': 'Salchicha en pan con aderezos',
  'tortilla simple': 'Tortilla de papa y huevo',
  'tortilla rellena jamon y queso': 'Tortilla de papa rellena de jamón y queso',
  'tequenos x3 unidades': 'Bastones de masa rellenos de queso',
  'tequenos x6 unidades': 'Bastones de masa rellenos de queso',
  'ravioles': 'Ravioles con salsa',
  'noquis': 'Ñoquis de papa con salsa',
  'canelones': 'Canelones gratinados con salsa',
  'bomba de papa': 'Bola de puré de papa rellena y frita',
};

const INGREDIENTES_PIZZA = [
  ['jamon y morrones', 'Salsa de tomate, muzzarella, jamón y morrones'],
  ['jamon y huevo', 'Salsa de tomate, muzzarella, jamón y huevo duro'],
  ['jamon y tomate', 'Salsa de tomate, muzzarella, jamón y rodajas de tomate'],
  ['papas y salchichas', 'Salsa de tomate, muzzarella, papas fritas y salchichas'],
  ['napolitana', 'Salsa de tomate, muzzarella, rodajas de tomate, ajo y orégano'],
  ['calabresa', 'Salsa de tomate, muzzarella y longaniza calabresa'],
  ['anchoas', 'Salsa de tomate, muzzarella y anchoas'],
  ['muzza', 'Salsa de tomate, muzzarella, orégano y aceitunas'],
  ['huevo', 'Salsa de tomate, muzzarella y huevo duro'],
  ['jamon', 'Salsa de tomate, muzzarella y jamón'],
];

export function sugerirIngredientes(nombre) {
  const n = normalizar(nombre);
  const hit = INGREDIENTES_PIZZA.find(([clave]) => n.includes(clave));
  return hit ? hit[1] : '';
}

export function descripcionSugerida(product) {
  if (product.category === 'pizzas') return sugerirIngredientes(product.name);
  return DESCRIPCIONES[normalizar(product.name)] || '';
}

// Solo los gustos de empanada ("Empanada de ...") se venden por unidad / media docena / docena
export const esEmpanadaPorUnidad = (product) =>
  product.category === 'empanadas' && normalizar(product.name).startsWith('empanada de');

const curados = Object.fromEntries(
  Object.entries(MENU_CURADO).map(([cat, nombres]) => [cat, nombres.map(normalizar)])
);

// ¿Este producto se muestra en la web?
export function esVisible(product, todos = null) {
  const lista = curados[product.category];
  if (!lista) return true;
  // Si ninguno de la lista existe (por ej. se renombraron), se muestran todos para no dejar la categoría vacía
  if (todos && !todos.some(p => p.category === product.category && lista.includes(normalizar(p.name)))) return true;
  return lista.includes(normalizar(product.name));
}

// Productos para la web: filtrados, ordenados como en MENU_CURADO y con descripción si falta
export function curarMenu(products) {
  const orden = (p) => {
    const lista = curados[p.category];
    const i = lista ? lista.indexOf(normalizar(p.name)) : -1;
    return i === -1 ? 999 : i;
  };
  return products
    .filter(p => esVisible(p, products))
    .sort((a, b) => orden(a) - orden(b))
    .map(p => (!(p.description || '').trim() && descripcionSugerida(p))
      ? { ...p, description: descripcionSugerida(p) }
      : p);
}
