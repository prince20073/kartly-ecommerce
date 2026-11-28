import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { FiShoppingCart } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { errMsg } from '../services/api';
import { FIELD } from '../utils/format';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState('');
  const from = location.state?.from;

  if (user) return <Navigate to={from || (user.role === 'admin' ? '/admin' : '/')} replace />;

  const validate = () => {
    const e = {};
    if (!FIELD.email.test(form.email)) e.email = 'Enter a valid email address';
    if (!form.password) e.password = 'Password is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    setServerError('');
    if (!validate()) return;
    setBusy(true);
    try {
      const u = await login(form.email.trim(), form.password);
      toast.success(`Welcome back, ${u.name.split(' ')[0]}!`);
      navigate(from || (u.role === 'admin' ? '/admin' : '/'), { replace: true });
    } catch (e) { setServerError(errMsg(e)); } finally { setBusy(false); }
  };

  const fill = (email, password) => setForm({ email, password });

  return (
    <div className="container auth-shell">
      <div className="card-soft auth-card">
        <div className="text-center mb-4">
          <span className="brand-mark mx-auto mb-3" style={{ width: 52, height: 52, borderRadius: 15 }}><FiShoppingCart size={24} /></span>
          <h3 className="mb-1">Welcome back</h3>
          <p className="muted mb-0">Log in to continue shopping</p>
        </div>
        {serverError && <div className="alert alert-danger py-2" role="alert">{serverError}</div>}
        <form onSubmit={submit} noValidate>
          <div className="mb-3">
            <label className="form-label" htmlFor="email">Email</label>
            <input id="email" type="email" className={`form-control ${errors.email ? 'is-invalid' : ''}`} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" autoComplete="email" />
            {errors.email && <div className="form-text-error">{errors.email}</div>}
          </div>
          <div className="mb-3">
            <label className="form-label" htmlFor="password">Password</label>
            <input id="password" type="password" className={`form-control ${errors.password ? 'is-invalid' : ''}`} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Your password" autoComplete="current-password" />
            {errors.password && <div className="form-text-error">{errors.password}</div>}
          </div>
          <button className="btn btn-brand w-100 btn-lg" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
        </form>
        <p className="text-center mt-3 mb-3">New here? <Link to="/register" state={{ from }} className="fw-semibold">Create an account</Link></p>
        <div className="demo-box">
          <div className="fw-semibold mb-1">Demo accounts (local seeded data)</div>
          <div className="d-flex flex-wrap gap-2">
            <button type="button" className="btn btn-sm btn-light-brand" onClick={() => fill('customer@example.com', 'Customer123!')}>Use customer</button>
            <button type="button" className="btn btn-sm btn-light-brand" onClick={() => fill('admin@example.com', 'Admin123!')}>Use admin</button>
          </div>
        </div>
      </div>
    </div>
  );
}
