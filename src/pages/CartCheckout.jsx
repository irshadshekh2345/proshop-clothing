import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { inr, useStore } from '../context/StoreContext.jsx';

function Summary() {
  const { totals } = useStore();
  return (
    <aside className="summary">
      <h3>Order summary</h3>
      <p><span>Subtotal</span><strong>{inr(totals.subtotal)}</strong></p>
      {totals.savings > 0 && <p className="success"><span>You save</span><strong>−{inr(totals.savings)}</strong></p>}
      <p><span>Shipping</span><strong>{totals.shipping === 0 ? 'FREE' : inr(totals.shipping)}</strong></p>
      <hr />
      <p className="grand"><span>Total</span><strong>{inr(totals.total)}</strong></p>
      {totals.subtotal > 0 && totals.subtotal < 999 && (
        <p className="muted">Add {inr(999 - totals.subtotal)} more for free shipping.</p>
      )}
    </aside>
  );
}

export function Cart() {
  const { cart, updateQty, removeFromCart } = useStore();
  if (cart.length === 0) {
    return (
      <main className="section empty">
        <h1>Your cart is empty</h1>
        <p>Good fits are waiting.</p>
        <Link to="/products" className="btn primary big">Start shopping</Link>
      </main>
    );
  }
  return (
    <main className="section">
      <h1 className="page-title">Your Cart</h1>
      <div className="two-col">
        <div className="cart-list">
          {cart.map((item) => (
            <div key={item.key} className="cart-item">
              <div className="cart-thumb" style={{ '--hue': item.hue ?? 0 }}>{item.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</div>
              <div className="cart-info">
                <Link to={`/product/${item.slug}`}><strong>{item.name}</strong></Link>
                <p className="muted">Size {item.size} · {inr(item.price)}</p>
                <div className="qty">
                  <button onClick={() => updateQty(item.key, item.qty - 1)} aria-label="Decrease">−</button>
                  <span>{item.qty}</span>
                  <button onClick={() => updateQty(item.key, item.qty + 1)} aria-label="Increase">+</button>
                </div>
              </div>
              <div className="cart-side">
                <strong>{inr(item.price * item.qty)}</strong>
                <button className="link-danger" onClick={() => removeFromCart(item.key)}>Remove</button>
              </div>
            </div>
          ))}
        </div>
        <div>
          <Summary />
          <Link to="/checkout" className="btn primary big block">Proceed to Checkout</Link>
          <Link to="/products" className="btn ghost block">Continue shopping</Link>
        </div>
      </div>
    </main>
  );
}

export function Checkout() {
  const { cart, user, clearCart, showToast } = useStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: user?.name || '', phone: '', line: '', city: '', state: '', pincode: '' });
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [error, setError] = useState('');
  const [placing, setPlacing] = useState(false);
  const [placed, setPlaced] = useState(null);

  if (placed) {
    return (
      <main className="section empty">
        <h1>Order placed</h1>
        <p>Order <strong>#{placed.id}</strong> · {inr(placed.total)} · {placed.paymentMethod}</p>
        <p className="muted">{placed.paymentStatus}. We will dispatch within 24 hours.</p>
        <Link to="/orders" className="btn primary big">View my orders</Link>
      </main>
    );
  }
  if (cart.length === 0) {
    return <main className="section empty"><h1>Nothing to check out</h1><Link to="/products" className="btn primary big">Shop now</Link></main>;
  }
  if (!user) {
    return (
      <main className="section empty">
        <h1>Login to place your order</h1>
        <p>Your cart is saved — login and come right back.</p>
        <Link to="/login?next=/checkout" className="btn primary big">Login</Link>
      </main>
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setPlacing(true);
    try {
      const order = await api.createOrder({
        items: cart.map((i) => ({ productId: i.productId, qty: i.qty, size: i.size })),
        address: form,
        paymentMethod,
      });
      clearCart();
      setPlaced(order);
      showToast('Order placed successfully');
    } catch (err) {
      setError(err.message);
    } finally {
      setPlacing(false);
    }
  };

  const field = (key, label, props = {}) => (
    <label>{label}
      <input required value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} {...props} />
    </label>
  );

  return (
    <main className="section">
      <h1 className="page-title">Checkout</h1>
      <div className="two-col">
        <form className="form-card" onSubmit={submit}>
          <h3>Delivery address</h3>
          {field('name', 'Full name')}
          {field('phone', 'Phone (10 digits)', { pattern: '[0-9]{10}', inputMode: 'numeric' })}
          {field('line', 'Address line')}
          <div className="form-row">
            {field('city', 'City')}
            {field('state', 'State')}
            {field('pincode', 'PIN code', { pattern: '[0-9]{6}', inputMode: 'numeric' })}
          </div>
          <h3>Payment method</h3>
          <label className="radio-card">
            <input type="radio" name="pay" checked={paymentMethod === 'COD'} onChange={() => setPaymentMethod('COD')} />
            <span><strong>Cash on Delivery</strong><small>Pay when your order arrives</small></span>
          </label>
          <label className="radio-card">
            <input type="radio" name="pay" checked={paymentMethod === 'UPI'} onChange={() => setPaymentMethod('UPI')} />
            <span><strong>UPI</strong><small>Placeholder — connect Razorpay/PhonePe to go live</small></span>
          </label>
          {error && <p className="error">{error}</p>}
          <button className="btn primary big block" disabled={placing}>{placing ? 'Placing order…' : 'Place Order'}</button>
          <button type="button" className="btn ghost block" onClick={() => navigate('/cart')}>Back to cart</button>
        </form>
        <Summary />
      </div>
    </main>
  );
}
