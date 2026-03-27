// Inject products-data.js at build time. Vite will inline it.
// The file sets window.PRODUCTS_DATA — we re-export it as a module.
let _data = null;

export function getProducts() {
  if (_data) return _data;
  if (typeof window !== 'undefined' && window.PRODUCTS_DATA) {
    _data = window.PRODUCTS_DATA;
    return _data;
  }
  return [];
}

export function getProductBySku(sku) {
  return getProducts().find(p => p.sku === sku) || null;
}

export function getCategories() {
  const cats = {};
  getProducts().forEach(p => {
    if (!cats[p.category]) cats[p.category] = { name: p.category, icon: p.category_icon, count: 0 };
    cats[p.category].count++;
  });
  return Object.values(cats).sort((a, b) => b.count - a.count);
}

export function getRelated(product, limit = 6) {
  return getProducts()
    .filter(p => p.sku !== product.sku && p.category === product.category)
    .slice(0, limit);
}
