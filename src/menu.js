// ============================================================
// MENÚ CURADO
// Qué productos se muestran en la web para las categorías largas,
// y los ingredientes de las pizzas cuando no tienen descripción.
// Los demás productos NO se borran: siguen en el panel, pero no
// aparecen en la web. Para mostrar otro, agregá su nombre a la lista.
// ============================================================

export const normalizar = (t) =>
  (t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();

// Nombres exactos (sin importar mayúsculas ni tildes)
export const MENU_CURADO = {
  pizzas: ['Pizza Muzza', 'Pizza Napolitana', 'Pizza Jamón y morrones', 'Pizza Calabresa', 'Pizza Cochina'],
  bebidas: ['Coca-Cola', 'Sprite', 'Manaos', 'Soda', 'Cerveza'],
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

const curados = Object.fromEntries(
  Object.entries(MENU_CURADO).map(([cat, nombres]) => [cat, new Set(nombres.map(normalizar))])
);

// ¿Este producto se muestra en la web?
export function esVisible(product, todos = null) {
  const lista = curados[product.category];
  if (!lista) return true;
  // Si ninguno de la lista existe (por ej. se renombraron), se muestran todos para no dejar la categoría vacía
  if (todos && !todos.some(p => p.category === product.category && lista.has(normalizar(p.name)))) return true;
  return lista.has(normalizar(product.name));
}

// Productos para la web: filtrados y con ingredientes de pizza si faltan
export function curarMenu(products) {
  return products
    .filter(p => esVisible(p, products))
    .map(p => (p.category === 'pizzas' && !(p.description || '').trim())
      ? { ...p, description: sugerirIngredientes(p.name) }
      : p);
}
