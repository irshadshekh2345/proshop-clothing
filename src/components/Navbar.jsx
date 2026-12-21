import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext.jsx';

export default function Navbar() {
  const { totals, wishlist, user, logout, theme, setTheme } = useStore();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const submitSearch = (e) => {
    e.preventDefault();
    navigate(`/products?search=${encodeURIComponent(query.trim())}`);
    setOpen(false);
  };

  return (
    <header className="navbar">
      <div className="announce">Free shipping on orders over ₹999 · COD available across India</div>
      <div className="nav-inner">
        <Link to="/" className="logo">PRO<span>SHOP</span></Link>
        <form className="nav-search" onSubmit={submitSearch}>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search jackets, hoodies, jeans…" aria-label="Search products" />
          <button type="submit" aria-label="Search">⌕</button>
        </form>
        <nav className={`nav-links${open ? ' open' : ''}`}>
          <NavLink to="/" onClick={() => setOpen(false)}>Home</NavLink>
          <NavLink to="/products" onClick={() => setOpen(false)}>Shop</NavLink>
          <NavLink to="/products?gender=Men" onClick={() => setOpen(false)}>Men</NavLink>
          <NavLink to="/products?gender=Women" onClick={() => setOpen(false)}>Women</NavLink>
          <NavLink to="/about" onClick={() => setOpen(false)}>About</NavLink>
          {user?.role === 'admin' && <NavLink to="/admin" onClick={() => setOpen(false)}>Admin</NavLink>}
        </nav>
        <div className="nav-actions">
          <button className="icon-btn" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label="Toggle theme">
            {theme === 'dark' ? '☀' : '☾'}
          </button>
          <Link to="/wishlist" className="icon-btn" aria-label="Wishlist">♥{wishlist.length > 0 && <em>{wishlist.length}</em>}</Link>
          <Link to="/cart" className="icon-btn" aria-label="Cart">Bag{totals.count > 0 && <em>{totals.count}</em>}</Link>
          {user ? (
            <span className="nav-user">
              <Link to="/orders">{user.name.split(' ')[0]}</Link>
              <button onClick={logout}>Logout</button>
            </span>
          ) : (
            <Link to="/login" className="btn small primary">Login</Link>
          )}
          <button className="icon-btn burger" onClick={() => setOpen(!open)} aria-label="Menu">☰</button>
        </div>
      </div>
    </header>
  );
}
