import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import ProductCard from '../components/ProductCard.jsx';
import { inr, useStore } from '../context/StoreContext.jsx';

export function Wishlist() {
  const { wishlist } = useStore();
  return (
    <main className="section">
      <h1 className="page-title">Wishlist</h1>
      {wishlist.length === 0 ? (
        <div className="empty"><h3>Nothing saved yet</h3><p>Tap the heart on any product to save it here.</p>
          <Link to="/products" className="btn primary big">Browse products</Link></div>
      ) : (
        <div className="product-grid">{wishlist.map((p) => <ProductCard key={p.id} product={p} />)}</div>
      )}
    </main>
  );
}

export function Orders() {
  const { user } = useStore();
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    api.myOrders().then(setOrders).catch((e) => setError(e.message));
  }, [user]);

  if (!user) {
    return <main className="section empty"><h1>Login to see your orders</h1>
      <Link to="/login?next=/orders" className="btn primary big">Login</Link></main>;
  }
  return (
    <main className="section">
      <h1 className="page-title">My Orders</h1>
      {error && <p className="error">{error}</p>}
      {orders === null && !error && <p className="muted">Loading orders…</p>}
      {orders?.length === 0 && (
        <div className="empty"><h3>No orders yet</h3><Link to="/products" className="btn primary big">Shop now</Link></div>
      )}
      <div className="order-list">
        {orders?.map((order) => (
          <article key={order.id} className="order-card">
            <header>
              <strong>Order #{order.id}</strong>
              <span className="status">{order.status}</span>
            </header>
            <p className="muted">{new Date(order.createdAt).toLocaleString('en-IN')} · {order.paymentMethod} · {order.paymentStatus}</p>
            <ul>
              {order.items.map((i, idx) => (
                <li key={idx}>{i.name} <span className="muted">(Size {i.size} × {i.qty})</span> — {inr(i.price * i.qty)}</li>
              ))}
            </ul>
            <p><span>Shipping</span> {order.shipping === 0 ? 'FREE' : inr(order.shipping)} · <strong>Total {inr(order.total)}</strong></p>
            <p className="muted">Deliver to: {order.address.name}, {order.address.line}, {order.address.city} — {order.address.pincode}</p>
          </article>
        ))}
      </div>
    </main>
  );
}
