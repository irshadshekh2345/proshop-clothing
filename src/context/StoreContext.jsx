import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const StoreContext = createContext(null);

function load(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }) {
  const [cart, setCart] = useState(() => load('proshop-cart', []));
  const [wishlist, setWishlist] = useState(() => load('proshop-wishlist', []));
  const [user, setUser] = useState(() => load('proshop-user', null));
  const [theme, setTheme] = useState(() => localStorage.getItem('proshop-theme') || 'dark');
  const [toast, setToast] = useState('');

  useEffect(() => localStorage.setItem('proshop-cart', JSON.stringify(cart)), [cart]);
  useEffect(() => localStorage.setItem('proshop-wishlist', JSON.stringify(wishlist)), [wishlist]);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('proshop-theme', theme);
  }, [theme]);

  const showToast = (message) => {
    setToast(message);
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => setToast(''), 2600);
  };

  const addToCart = (product, size = product.sizes?.[0] || 'M', qty = 1) => {
    setCart((prev) => {
      const key = `${product.id}-${size}`;
      const existing = prev.find((i) => i.key === key);
      if (existing) return prev.map((i) => (i.key === key ? { ...i, qty: i.qty + qty } : i));
      return [...prev, { key, productId: product.id, slug: product.slug, name: product.name, price: product.price, mrp: product.mrp, hue: product.hue, size, qty }];
    });
    showToast(`${product.name} added to cart`);
  };

  const updateQty = (key, qty) =>
    setCart((prev) => prev.map((i) => (i.key === key ? { ...i, qty } : i)).filter((i) => i.qty > 0));
  const removeFromCart = (key) => setCart((prev) => prev.filter((i) => i.key !== key));
  const clearCart = () => setCart([]);

  const toggleWishlist = (product) => {
    setWishlist((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      showToast(exists ? 'Removed from wishlist' : `${product.name} saved to wishlist`);
      return exists ? prev.filter((p) => p.id !== product.id) : [...prev, product];
    });
  };
  const isWishlisted = (id) => wishlist.some((p) => p.id === id);

  const loginUser = ({ user: u, token }) => {
    setUser(u);
    localStorage.setItem('proshop-user', JSON.stringify(u));
    localStorage.setItem('proshop-token', token);
  };
  const logout = () => {
    setUser(null);
    localStorage.removeItem('proshop-user');
    localStorage.removeItem('proshop-token');
    showToast('Logged out');
  };

  const totals = useMemo(() => {
    const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
    const mrpTotal = cart.reduce((sum, i) => sum + (i.mrp || i.price) * i.qty, 0);
    const shipping = subtotal === 0 || subtotal >= 999 ? 0 : 79;
    return { subtotal, mrpTotal, savings: mrpTotal - subtotal, shipping, total: subtotal + shipping, count: cart.reduce((s, i) => s + i.qty, 0) };
  }, [cart]);

  const value = {
    cart, wishlist, user, theme, toast, totals,
    setTheme, addToCart, updateQty, removeFromCart, clearCart,
    toggleWishlist, isWishlisted, loginUser, logout, showToast,
  };
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export const useStore = () => useContext(StoreContext);
export const inr = (n) => `₹${Number(n).toLocaleString('en-IN')}`;
