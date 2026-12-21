import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import ProductCard, { ProductVisual } from '../components/ProductCard.jsx';
import { inr, useStore } from '../context/StoreContext.jsx';

export default function ProductDetail() {
  const { slug } = useParams();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState('');
  const [size, setSize] = useState('');
  const [qty, setQty] = useState(1);
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const navigate = useNavigate();

  useEffect(() => {
    api.getProduct(slug)
      .then((p) => { setProduct(p); setSize(p.sizes[0]); })
      .catch((e) => setError(e.message));
  }, [slug]);

  if (error) return <main className="section empty"><h2>{error}</h2><Link className="btn primary" to="/products">Back to shop</Link></main>;
  if (!product) return <main className="section"><p className="muted">Loading…</p></main>;

  const off = product.mrp > product.price ? Math.round((1 - product.price / product.mrp) * 100) : 0;

  return (
    <main className="section">
      <p className="crumbs"><Link to="/">Home</Link> / <Link to="/products">Shop</Link> / {product.name}</p>
      <div className="detail">
        <div className="detail-media">
          <ProductVisual product={product} large />
          {product.badge && <span className="badge">{product.badge}</span>}
        </div>
        <div className="detail-info">
          <p className="card-cat">{product.gender} · {product.category.replace('-', ' ')}</p>
          <h1>{product.name}</h1>
          <p className="rating">★ {product.rating} <span>({product.reviews} reviews)</span></p>
          <p className="price big">{inr(product.price)} {off > 0 && <><s>{inr(product.mrp)}</s> <span className="off-text">{off}% OFF</span></>}</p>
          <p className="muted">MRP inclusive of all taxes. {product.stock <= 15 ? `Hurry — only ${product.stock} left.` : 'In stock, ships in 24 hours.'}</p>
          <p>{product.description}</p>

          <h4>Select size</h4>
          <div className="chips">
            {product.sizes.map((s) => (
              <button key={s} className={`chip${size === s ? ' active' : ''}`} onClick={() => setSize(s)}>{s}</button>
            ))}
          </div>
          <h4>Colours</h4>
          <div className="chips">{product.colors.map((c) => <span key={c} className="chip static">{c}</span>)}</div>

          <div className="detail-actions">
            <div className="qty">
              <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease">−</button>
              <span>{qty}</span>
              <button onClick={() => setQty(Math.min(product.stock, qty + 1))} aria-label="Increase">+</button>
            </div>
            <button className="btn primary big" onClick={() => addToCart(product, size, qty)}>Add to Cart</button>
            <button className="btn ghost big" onClick={() => { addToCart(product, size, qty); navigate('/checkout'); }}>Buy Now</button>
            <button className={`btn ghost big${isWishlisted(product.id) ? ' active-heart' : ''}`} onClick={() => toggleWishlist(product)}>
              {isWishlisted(product.id) ? '♥ Saved' : '♡ Wishlist'}
            </button>
          </div>

          <ul className="detail-perks">
            <li>Free shipping over ₹999</li>
            <li>7-day easy returns &amp; size exchange</li>
            <li>Cash on Delivery available</li>
          </ul>
        </div>
      </div>

      {product.related?.length > 0 && (
        <>
          <div className="section-head"><h2>You may also like</h2></div>
          <div className="product-grid">{product.related.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        </>
      )}
    </main>
  );
}
