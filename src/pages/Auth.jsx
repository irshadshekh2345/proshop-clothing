import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api.js';
import { useStore } from '../context/StoreContext.jsx';

function AuthForm({ mode }) {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { loginUser, showToast } = useStore();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get('next') || '/';

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const result = mode === 'register' ? await api.register(form) : await api.login(form);
      loginUser(result);
      showToast(`Welcome${mode === 'register' ? ' to PROSHOP' : ' back'}, ${result.user.name.split(' ')[0]}`);
      navigate(next);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="section auth-wrap">
      <form className="form-card auth" onSubmit={submit}>
        <p className="logo center">PRO<span>SHOP</span></p>
        <h1>{mode === 'register' ? 'Create account' : 'Welcome back'}</h1>
        {mode === 'register' && (
          <label>Full name
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" />
          </label>
        )}
        <label>Email
          <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
        </label>
        <label>Password
          <input required type="password" minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Minimum 6 characters" />
        </label>
        {error && <p className="error">{error}</p>}
        <button className="btn primary big block" disabled={busy}>
          {busy ? 'Please wait…' : mode === 'register' ? 'Create Account' : 'Login'}
        </button>
        <p className="muted center">
          {mode === 'register'
            ? <>Already have an account? <Link to="/login">Login</Link></>
            : <>New to PROSHOP? <Link to="/register">Create account</Link></>}
        </p>
        {mode === 'login' && <p className="muted center small">Demo admin: admin@proshop.test / Admin@123</p>}
      </form>
    </main>
  );
}

export const Login = () => <AuthForm mode="login" />;
export const Register = () => <AuthForm mode="register" />;
