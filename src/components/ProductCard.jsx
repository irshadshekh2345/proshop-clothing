import { Link } from 'react-router-dom';
import { inr, useStore } from '../context/StoreContext.jsx';

export function ProductVisual({ product, large = false }) {
  const initials = product.name.split(' ').map((w) => w[0]).slice(0, 2).join('');
  return (
    <div
      className={`product-visual${large ? ' large' : ''}`}
      style={{ '--hue': product.hue ?? 0 }}
      role="img"
      aria-label={product.name}
    >
      <span className="visual-ring" />
      <span className="visual-initials">{initials}</span>
      <span className="visual-brand">PROSHOP</span>
    </div>
  );
}

export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const off = product.mrp > product.price ? Math.round((1 - product.price / product.mrp) * 100) : 0;
  return (
    <article className="card">
      <Link to={`/product/${product.slug}`} className="card-media">
        <ProductVisual product={product} />
        {product.badge && <span className="badge">{product.badge}</span>}
        {off > 0 && <span className="badge off">{off}% OFF</span>}
      </Link>
      <button
        className={`heart${isWishlisted(product.id) ? ' active' : ''}`}
        onClick={() => toggleWishlist(product)}
        aria-label="Toggle wishlist"
      >
        ♥
      </button>
      <div className="card-body">
        <p className="card-cat">{product.gender} · {product.category.replace('-', ' ')}</p>
        <Link to={`/product/${product.slug}`} className="card-title">{product.name}</Link>
        <p className="rating">★ {product.rating} <span>({product.reviews} reviews)</span></p>
        <p className="price">{inr(product.price)} {off > 0 && <s>{inr(product.mrp)}</s>}</p>
        <button className="btn primary block" onClick={() => addToCart(product)} disabled={product.stock === 0}>
          {product.stock === 0 ? 'Out of stock' : 'Add to Cart'}
        </button>
      </div>
    </article>
  );
}
