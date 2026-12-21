import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { categories } from '../data.js';
import { inr, useStore } from '../context/StoreContext.jsx';

const emptyForm = { name: '', category: 't-shirts', gender: 'Unisex', price: '', mrp: '', stock: 10, badge: 'New', description: '' };

export default function Admin() {
  const { user, showToast } = useStore();
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  const load = () => {
    api.getProducts({ sort: 'newest' }).then(setProducts).catch(() => {});
    api.adminOrders().then(setOrders).catch((e) => setError(e.message));
  };
  useEffect(() => { if (user?.role === 'admin') load(); }, [user]);

  if (!user) return <main className="section empty"><h1>Admin login required</h1><Link to="/login?next=/admin" className="btn primary big">Login</Link></main>;
  if (user.role !== 'admin') return <main className="section empty"><h1>Admins only</h1><p className="muted">Demo admin: admin@proshop.test / Admin@123</p></main>;

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    const body = { ...form, price: Number(form.price), mrp: Number(form.mrp || form.price), stock: Number(form.stock) };
    try {
      if (editingId) await api.adminUpdateProduct(editingId, body);
      else await api.adminCreateProduct(body);
      showToast(editingId ? 'Product updated' : 'Product created');
      setForm(emptyForm);
      setEditingId(null);
      load();
    } catch (err) { setError(err.message); }
  };

  const edit = (p) => {
    setEditingId(p.id);
    setForm({ name: p.name, category: p.category, gender: p.gender, price: p.price, mrp: p.mrp, stock: p.stock, badge: p.badge || '', description: p.description });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const remove = async (p) => {
    if (!window.confirm(`Delete ${p.name}?`)) return;
    try { await api.adminDeleteProduct(p.id); showToast('Product deleted'); load(); }
    catch (err) { setError(err.message); }
  };

  const setStatus = async (order, status) => {
    try { await api.adminUpdateOrder(order.id, status); load(); }
    catch (err) { setError(err.message); }
  };

  const field = (key, label, props = {}) => (
    <label>{label}<input value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} {...props} /></label>
  );

  return (
    <main className="section">
      <h1 className="page-title">Admin Dashboard</h1>
      {error && <p className="error">{error}</p>}
      <div className="stats-row">
        <div><strong>{products.length}</strong><span>Products</span></div>
        <div><strong>{orders.length}</strong><span>Orders</span></div>
        <div><strong>{inr(orders.reduce((s, o) => s + o.total, 0))}</strong><span>Revenue</span></div>
        <div><strong>{products.reduce((s, p) => s + p.stock, 0)}</strong><span>Units in stock</span></div>
      </div>

      <form className="form-card" onSubmit={submit}>
        <h3>{editingId ? 'Edit product' : 'Add product'}</h3>
        <div className="form-row">
          {field('name', 'Name', { required: true })}
          <label>Category
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label>Gender
            <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
              <option>Men</option><option>Women</option><option>Unisex</option>
            </select>
          </label>
        </div>
        <div className="form-row">
          {field('price', 'Price (₹)', { type: 'number', required: true, min: 1 })}
          {field('mrp', 'MRP (₹)', { type: 'number', min: 0 })}
          {field('stock', 'Stock', { type: 'number', min: 0 })}
          {field('badge', 'Badge')}
        </div>
        <label>Description
          <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </label>
        <button className="btn primary">{editingId ? 'Save changes' : 'Create product'}</button>
        {editingId && <button type="button" className="btn ghost" onClick={() => { setEditingId(null); setForm(emptyForm); }}>Cancel</button>}
      </form>

      <h2>Products</h2>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Rating</th><th>Actions</th></tr></thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>{p.name}</td><td>{p.category}</td><td>{inr(p.price)}</td><td>{p.stock}</td><td>★ {p.rating}</td>
                <td>
                  <button className="btn small ghost" onClick={() => edit(p)}>Edit</button>{' '}
                  <button className="btn small danger" onClick={() => remove(p)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Orders</h2>
      {orders.length === 0 ? <p className="muted">No orders yet.</p> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>#{o.id}</td><td>{o.address.name}</td>
                  <td>{o.items.reduce((s, i) => s + i.qty, 0)}</td>
                  <td>{inr(o.total)}</td><td>{o.paymentMethod}</td>
                  <td>
                    <select value={o.status} onChange={(e) => setStatus(o, e.target.value)}>
                      {['Placed', 'Packed', 'Shipped', 'Delivered', 'Cancelled'].map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
