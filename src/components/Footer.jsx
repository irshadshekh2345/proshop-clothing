import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div>
          <p className="logo">PRO<span>SHOP</span></p>
          <p>Modern clothing essentials designed in India — bold fits, honest prices, zero fuss.</p>
        </div>
        <div>
          <h4>Shop</h4>
          <Link to="/products">All Products</Link>
          <Link to="/products?category=jackets">Jackets</Link>
          <Link to="/products?category=hoodies">Hoodies</Link>
          <Link to="/products?category=jeans">Jeans</Link>
        </div>
        <div>
          <h4>Help</h4>
          <Link to="/contact">Contact Us</Link>
          <Link to="/shipping-returns">Shipping &amp; Returns</Link>
          <Link to="/orders">Track Orders</Link>
          <Link to="/wishlist">Wishlist</Link>
        </div>
        <div>
          <h4>Company</h4>
          <Link to="/about">About PROSHOP</Link>
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms of Service</Link>
        </div>
      </div>
      <p className="copyright">© {new Date().getFullYear()} PROSHOP Clothing. Demo project — prices in INR.</p>
    </footer>
  );
}
