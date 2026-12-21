import { categories as seedCategories, products as seedProducts } from './data.js';

const BASE = import.meta.env.VITE_API_URL || '';

async function request(path, options = {}) {
  const token = localStorage.getItem('proshop-token');
  const res = await fetch(`${BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const api = {
  // Catalog falls back to bundled seed data so the static (Vercel) build
  // still works when the Express API is not deployed alongside it.
  async getProducts(params = {}) {
    const qs = new URLSearchParams(params).toString();
    try {
      return await request(`/api/products${qs ? `?${qs}` : ''}`);
    } catch {
      let list = [...seedProducts];
      const { search = '', category = '', gender = '', sort = 'featured', maxPrice } = params;
      if (search) list = list.filter((p) => `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(search.toLowerCase()));
      if (category) list = list.filter((p) => p.category === category);
      if (gender) list = list.filter((p) => p.gender === gender);
      if (maxPrice) list = list.filter((p) => p.price <= Number(maxPrice));
      const sorters = {
        'price-low': (a, b) => a.price - b.price,
        'price-high': (a, b) => b.price - a.price,
        rating: (a, b) => b.rating - a.rating,
        newest: (a, b) => b.id - a.id,
        featured: (a, b) => b.reviews - a.reviews,
      };
      return list.sort(sorters[sort] || sorters.featured);
    }
  },
  async getProduct(slug) {
    try {
      return await request(`/api/products/${slug}`);
    } catch {
      const product = seedProducts.find((p) => p.slug === slug);
      if (!product) throw new Error('Product not found');
      return { ...product, related: seedProducts.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4) };
    }
  },
  async getCategories() {
    try { return await request('/api/categories'); } catch { return seedCategories; }
  },
  register: (body) => request('/api/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  createOrder: (body) => request('/api/orders', { method: 'POST', body: JSON.stringify(body) }),
  myOrders: () => request('/api/orders/mine'),
  adminCreateProduct: (body) => request('/api/admin/products', { method: 'POST', body: JSON.stringify(body) }),
  adminUpdateProduct: (id, body) => request(`/api/admin/products/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  adminDeleteProduct: (id) => request(`/api/admin/products/${id}`, { method: 'DELETE' }),
  adminOrders: () => request('/api/admin/orders'),
  adminUpdateOrder: (id, status) => request(`/api/admin/orders/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
};
