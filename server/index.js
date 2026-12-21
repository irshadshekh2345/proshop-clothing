import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { categories, products as seedProducts } from './data.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 5000;
const SECRET = process.env.JWT_SECRET || 'proshop-dev-secret-change-me';

app.use(express.json({ limit: '1mb' }));

// Minimal CORS (no extra dependency)
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', process.env.CLIENT_ORIGIN || '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// ---------- In-memory store (swap with a real DB for production) ----------
let products = structuredClone(seedProducts);
let nextProductId = Math.max(...products.map((p) => p.id)) + 1;
const users = [];
const orders = [];
let nextOrderId = 1001;

// ---------- Password hashing + JWT-like tokens (node:crypto only) ----------
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}
function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(':');
  const candidate = crypto.scryptSync(password, salt, 64);
  return crypto.timingSafeEqual(candidate, Buffer.from(hash, 'hex'));
}
const b64url = (obj) => Buffer.from(JSON.stringify(obj)).toString('base64url');
function signToken(user) {
  const header = b64url({ alg: 'HS256', typ: 'JWT' });
  const payload = b64url({
    sub: user.id, email: user.email, role: user.role,
    exp: Math.floor(Date.now() / 1000) + 7 * 24 * 3600,
  });
  const sig = crypto.createHmac('sha256', SECRET).update(`${header}.${payload}`).digest('base64url');
  return `${header}.${payload}.${sig}`;
}
function verifyToken(token) {
  const [header, payload, sig] = String(token || '').split('.');
  if (!header || !payload || !sig) return null;
  const expected = crypto.createHmac('sha256', SECRET).update(`${header}.${payload}`).digest('base64url');
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
  if (data.exp < Math.floor(Date.now() / 1000)) return null;
  return data;
}
function auth(req, res, next) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  const data = verifyToken(token);
  if (!data) return res.status(401).json({ error: 'Login required' });
  req.user = data;
  next();
}
function adminOnly(req, res, next) {
  if (req.user?.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
  next();
}
const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, role: u.role });

// Seed demo admin (change/remove before real production use)
users.push({
  id: 1, name: 'PROSHOP Admin', email: 'admin@proshop.test',
  passwordHash: hashPassword('Admin@123'), role: 'admin',
});

// ---------- Health & catalog ----------
app.get('/api/health', (req, res) => res.json({ ok: true, service: 'PROSHOP API', time: new Date().toISOString() }));
app.get('/api/categories', (req, res) => res.json(categories));

app.get('/api/products', (req, res) => {
  const { search = '', category = '', gender = '', sort = 'featured', maxPrice } = req.query;
  let list = [...products];
  if (search) {
    const q = search.toLowerCase();
    list = list.filter((p) => `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(q));
  }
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
  list.sort(sorters[sort] || sorters.featured);
  res.json(list);
});

app.get('/api/products/:slug', (req, res) => {
  const product = products.find((p) => p.slug === req.params.slug || String(p.id) === req.params.slug);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  const related = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);
  res.json({ ...product, related });
});

// ---------- Auth ----------
app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password || password.length < 6) {
    return res.status(400).json({ error: 'Name, email and a 6+ character password are required' });
  }
  if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    return res.status(409).json({ error: 'An account with this email already exists' });
  }
  const user = { id: users.length + 1, name, email, passwordHash: hashPassword(password), role: 'user' };
  users.push(user);
  res.status(201).json({ user: publicUser(user), token: signToken(user) });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  const user = users.find((u) => u.email.toLowerCase() === String(email || '').toLowerCase());
  if (!user || !verifyPassword(password || '', user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  res.json({ user: publicUser(user), token: signToken(user) });
});

app.get('/api/auth/me', auth, (req, res) => {
  const user = users.find((u) => u.id === req.user.sub);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(publicUser(user));
});

// ---------- Orders ----------
app.post('/api/orders', auth, (req, res) => {
  const { items, address, paymentMethod = 'COD' } = req.body || {};
  if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ error: 'Cart is empty' });
  if (!address?.name || !address?.phone || !address?.line || !address?.city || !address?.pincode) {
    return res.status(400).json({ error: 'Complete delivery address is required' });
  }
  if (!['COD', 'UPI'].includes(paymentMethod)) return res.status(400).json({ error: 'Payment must be COD or UPI' });

  const orderItems = [];
  for (const item of items) {
    const product = products.find((p) => p.id === Number(item.productId));
    if (!product) return res.status(400).json({ error: `Unknown product: ${item.productId}` });
    const qty = Math.max(1, Number(item.qty) || 1);
    if (qty > product.stock) return res.status(400).json({ error: `Only ${product.stock} left of ${product.name}` });
    product.stock -= qty;
    orderItems.push({ productId: product.id, name: product.name, price: product.price, qty, size: item.size || product.sizes[0] });
  }
  const subtotal = orderItems.reduce((sum, i) => sum + i.price * i.qty, 0);
  const shipping = subtotal >= 999 ? 0 : 79;
  const order = {
    id: nextOrderId++, userId: req.user.sub, items: orderItems, address,
    paymentMethod,
    paymentStatus: paymentMethod === 'COD' ? 'Pay on delivery' : 'UPI pending (placeholder — integrate a gateway)',
    subtotal, shipping, total: subtotal + shipping,
    status: 'Placed', createdAt: new Date().toISOString(),
  };
  orders.push(order);
  res.status(201).json(order);
});

app.get('/api/orders/mine', auth, (req, res) => {
  res.json(orders.filter((o) => o.userId === req.user.sub).reverse());
});

// ---------- Admin ----------
app.get('/api/admin/orders', auth, adminOnly, (req, res) => res.json([...orders].reverse()));
app.patch('/api/admin/orders/:id', auth, adminOnly, (req, res) => {
  const order = orders.find((o) => o.id === Number(req.params.id));
  if (!order) return res.status(404).json({ error: 'Order not found' });
  if (req.body.status) order.status = req.body.status;
  res.json(order);
});

const slugify = (s) => String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

app.post('/api/admin/products', auth, adminOnly, (req, res) => {
  const { name, category, price } = req.body || {};
  if (!name || !category || !price) return res.status(400).json({ error: 'name, category and price are required' });
  const product = {
    id: nextProductId++, slug: slugify(name), name, category,
    gender: req.body.gender || 'Unisex', price: Number(price), mrp: Number(req.body.mrp || price),
    rating: 4.0, reviews: 0, stock: Number(req.body.stock ?? 10),
    sizes: req.body.sizes?.length ? req.body.sizes : ['S', 'M', 'L', 'XL'],
    colors: req.body.colors?.length ? req.body.colors : ['Black'],
    badge: req.body.badge || 'New', hue: Number(req.body.hue ?? 0),
    description: req.body.description || 'A new PROSHOP essential.',
  };
  products.push(product);
  res.status(201).json(product);
});

app.put('/api/admin/products/:id', auth, adminOnly, (req, res) => {
  const product = products.find((p) => p.id === Number(req.params.id));
  if (!product) return res.status(404).json({ error: 'Product not found' });
  const allowed = ['name', 'category', 'gender', 'price', 'mrp', 'stock', 'sizes', 'colors', 'badge', 'hue', 'description'];
  for (const key of allowed) if (req.body[key] !== undefined) product[key] = req.body[key];
  if (req.body.name) product.slug = slugify(req.body.name);
  res.json(product);
});

app.delete('/api/admin/products/:id', auth, adminOnly, (req, res) => {
  const before = products.length;
  products = products.filter((p) => p.id !== Number(req.params.id));
  if (products.length === before) return res.status(404).json({ error: 'Product not found' });
  res.json({ ok: true });
});

// ---------- Serve built frontend in production ----------
const distDir = path.join(__dirname, '..', 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.use('/api', (req, res) => res.status(404).json({ error: 'API route not found' }));

app.listen(PORT, () => console.log(`PROSHOP API running on http://localhost:${PORT}`));
