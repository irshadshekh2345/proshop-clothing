import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import ProductCard from '../components/ProductCard.jsx';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    api.getProducts({ sort: 'featured' }).then(setProducts).catch(() => setProducts([]));
    api.getCategories().then(setCategories).catch(() => setCategories([]));
  }, []);

  return (
    <main>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">New season drop</p>
          <h1>Wear the<br />confidence.</h1>
          <p>Jackets, hoodies, denim and everyday essentials — designed to be lived in, priced to be owned.</p>
          <div className="hero-cta">
            <Link to="/products" className="btn primary big">Shop Now</Link>
            <Link to="/products?category=hoodies" className="btn ghost big">Explore Hoodies</Link>
          </div>
          <ul className="hero-stats">
            <li><strong>50K+</strong><span>happy customers</span></li>
            <li><strong>4.7★</strong><span>average rating</span></li>
            <li><strong>COD</strong><span>available</span></li>
          </ul>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-card one">PROSHOP<br /><span>FW Collection</span></div>
          <div className="hero-card two">Up to<br /><strong>40% OFF</strong></div>
          <div className="hero-card three">New<br /><span>Denim Edit</span></div>
        </div>
      </section>

      <section className="section">
        <div className="section-head"><h2>Shop by category</h2><Link to="/products">View all →</Link></div>
        <div className="category-grid">
          {categories.map((c, i) => (
            <Link key={c.id} to={`/products?category=${c.id}`} className="category-tile" style={{ '--hue': i * 42 }}>
              <strong>{c.name}</strong>
              <span>{c.tagline}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head"><h2>Trending now</h2><Link to="/products?sort=rating">Top rated →</Link></div>
        <div className="product-grid">
          {products.slice(0, 8).map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      <section className="perks">
        <div><strong>Free shipping</strong><span>On all orders over ₹999</span></div>
        <div><strong>Easy 7-day returns</strong><span>No-questions size exchange</span></div>
        <div><strong>COD + UPI</strong><span>Pay your way at checkout</span></div>
        <div><strong>Quality checked</strong><span>Every piece inspected before dispatch</span></div>
      </section>

      <section className="newsletter">
        <h2>Get 10% off your first order</h2>
        <p>Join the PROSHOP list for drops, restocks and members-only prices.</p>
        {subscribed ? (
          <p className="success">Welcome aboard — check your inbox for the code.</p>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); if (email.includes('@')) setSubscribed(true); }}>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            <button className="btn primary" type="submit">Subscribe</button>
          </form>
        )}
      </section>
    </main>
  );
}
