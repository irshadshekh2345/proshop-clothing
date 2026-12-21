import { useState } from 'react';
import { Link } from 'react-router-dom';

function Page({ title, children }) {
  return (
    <main className="section prose">
      <h1 className="page-title">{title}</h1>
      {children}
    </main>
  );
}

export const About = () => (
  <Page title="About PROSHOP">
    <p>PROSHOP started with a simple frustration: good-looking clothing in India was either overpriced or poorly made. We set out to fix both.</p>
    <p>Every PROSHOP piece is designed around real Indian weather, real body types and real budgets — breathable fabrics, honest stitching and fits that work from college to office to evening plans.</p>
    <h3>What we stand for</h3>
    <ul>
      <li><strong>Honest pricing</strong> — no fake MRPs, no endless sale theatre.</li>
      <li><strong>Quality first</strong> — pre-shrunk, bio-washed fabrics checked piece by piece.</li>
      <li><strong>Made for India</strong> — COD, UPI and easy size exchanges, because that is how India shops.</li>
    </ul>
    <Link to="/products" className="btn primary big">Shop the collection</Link>
  </Page>
);

export function Contact() {
  const [sent, setSent] = useState(false);
  return (
    <Page title="Contact Us">
      <p>Questions about an order, sizing or returns? We reply within one business day.</p>
      <ul>
        <li>Email: support@proshop.example</li>
        <li>Phone/WhatsApp: +91 90000 00000 (Mon–Sat, 10am–7pm IST)</li>
        <li>Studio: Mumbai, Maharashtra, India</li>
      </ul>
      {sent ? <p className="success">Message sent — we will get back to you soon.</p> : (
        <form className="form-card" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
          <label>Your name<input required /></label>
          <label>Email<input required type="email" /></label>
          <label>Message<textarea required rows={4} /></label>
          <button className="btn primary big">Send message</button>
        </form>
      )}
    </Page>
  );
}

export const Privacy = () => (
  <Page title="Privacy Policy">
    <p>Last updated: December 2026. This is a demo policy for the PROSHOP project — replace it with reviewed legal text before commercial launch.</p>
    <h3>What we collect</h3>
    <p>Account details (name, email), delivery address and order history. Passwords are stored only as salted hashes, never in plain text.</p>
    <h3>How we use it</h3>
    <p>To process orders, arrange delivery, handle returns and send order updates. We do not sell personal data.</p>
    <h3>Your choices</h3>
    <p>You may request access, correction or deletion of your data by writing to support@proshop.example.</p>
  </Page>
);

export const Terms = () => (
  <Page title="Terms of Service">
    <p>Last updated: December 2026. Demo terms for the PROSHOP project — replace with reviewed legal text before commercial launch.</p>
    <h3>Orders &amp; pricing</h3>
    <p>All prices are in INR and inclusive of taxes. An order is confirmed once you receive an order number at checkout.</p>
    <h3>Payments</h3>
    <p>Cash on Delivery and UPI are supported. UPI in this demo is a placeholder and does not move real money.</p>
    <h3>Liability</h3>
    <p>Product colours may vary slightly from screen to fabric. Our liability is limited to the value of the affected order.</p>
  </Page>
);

export const ShippingReturns = () => (
  <Page title="Shipping & Returns">
    <h3>Shipping</h3>
    <ul>
      <li>Dispatch within 24 hours on business days.</li>
      <li>Delivery in 2–5 business days across India.</li>
      <li>Free shipping on orders over ₹999; otherwise a flat ₹79.</li>
    </ul>
    <h3>Returns &amp; exchanges</h3>
    <ul>
      <li>7-day return window from delivery, tags intact and unworn.</li>
      <li>Free size exchange, subject to stock.</li>
      <li>COD refunds are processed to your UPI/bank within 5–7 business days.</li>
    </ul>
    <p>Start a return from <Link to="/orders">My Orders</Link> or write to support@proshop.example.</p>
  </Page>
);

export const NotFound = () => (
  <main className="section empty">
    <h1>404 — Page not found</h1>
    <p>This fit does not exist. The good ones are in the shop.</p>
    <Link to="/products" className="btn primary big">Go shopping</Link>
  </main>
);
