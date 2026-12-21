import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import ProductCard from '../components/ProductCard.jsx';
import { categories as seedCategories } from '../data.js';

export default function Products() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const search = params.get('search') || '';
  const category = params.get('category') || '';
  const gender = params.get('gender') || '';
  const sort = params.get('sort') || 'featured';
  const maxPrice = params.get('maxPrice') || '';

  useEffect(() => {
    setLoading(true);
    const query = {};
    if (search) query.search = search;
    if (category) query.category = category;
    if (gender) query.gender = gender;
    if (sort) query.sort = sort;
    if (maxPrice) query.maxPrice = maxPrice;
    api.getProducts(query).then(setProducts).catch(() => setProducts([])).finally(() => setLoading(false));
  }, [search, category, gender, sort, maxPrice]);

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next);
  };

  const title = search ? `Results for “${search}”`
    : category ? seedCategories.find((c) => c.id === category)?.name || 'Products'
    : gender ? `${gender}'s Collection` : 'All Products';

  return (
    <main className="section">
      <h1 className="page-title">{title}</h1>
      <div className="filters">
        <input
          placeholder="Search products…"
          value={search}
          onChange={(e) => update('search', e.target.value)}
          aria-label="Search products"
        />
        <select value={category} onChange={(e) => update('category', e.target.value)} aria-label="Category">
          <option value="">All categories</option>
          {seedCategories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={gender} onChange={(e) => update('gender', e.target.value)} aria-label="Gender">
          <option value="">Everyone</option>
          <option>Men</option><option>Women</option><option>Unisex</option>
        </select>
        <select value={maxPrice} onChange={(e) => update('maxPrice', e.target.value)} aria-label="Max price">
          <option value="">Any price</option>
          <option value="999">Under ₹999</option>
          <option value="1499">Under ₹1,499</option>
          <option value="1999">Under ₹1,999</option>
          <option value="2999">Under ₹2,999</option>
        </select>
        <select value={sort} onChange={(e) => update('sort', e.target.value)} aria-label="Sort">
          <option value="featured">Sort: Featured</option>
          <option value="newest">Sort: Newest</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
          <option value="rating">Sort: Top Rated</option>
        </select>
      </div>
      {loading ? <p className="muted">Loading products…</p>
        : products.length === 0 ? (
          <div className="empty"><h3>Nothing matched</h3><p>Try a different search or clear the filters.</p>
            <button className="btn primary" onClick={() => setParams({})}>Clear filters</button></div>
        ) : (
          <>
            <p className="muted">{products.length} product{products.length !== 1 ? 's' : ''}</p>
            <div className="product-grid">{products.map((p) => <ProductCard key={p.id} product={p} />)}</div>
          </>
        )}
    </main>
  );
}
