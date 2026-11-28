import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { FiShoppingCart } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { errMsg } from '../services/api';
import { FIELD } from '../utils/format';

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState('');
  const from = location.state?.from;

  if (user) return <Navigate to={from || '/'} replace />;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = 'Enter your full name';
    if (!FIELD.email.test(form.email)) e.email = 'Enter a valid email address';
    if (!FIELD.phone.test(form.phone)) e.phone = 'Phone must be a 10-digit number';
    if (form.password.length < 6) e.password = 'Password must be at least 6 characters';
    if (form.confirm !== form.password) e.confirm = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    setServerError('');
    if (!validate()) return;
    setBusy(true);
    try {
      await register({ name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), password: form.password });
      toast.success('Account created. Welcome aboard!');
      navigate(from || '/', { replace: true });
    } catch (e) { setServerError(errMsg(e)); } finally { setBusy(false); }
  };

  const Field = ({ id, label, type = 'text', ...rest }) => (
    <div className="mb-3">
      <label className="form-label" htmlFor={id}>{label}</label>
      <input id={id} type={type} className={`form-control ${errors[id] ? 'is-invalid' : ''}`} value={form[id]} onChange={set(id)} {...rest} />
      {errors[id] && <div className="form-text-error">{errors[id]}</div>}
    </div>
  );

  return (
    <div className="container auth-shell">
      <div className="card-soft auth-card" style={{ maxWidth: 520 }}>
        <div className="text-center mb-4">
          <span className="brand-mark mx-auto mb-3" style={{ width: 52, height: 52, borderRadius: 15 }}><FiShoppingCart size={24} /></span>
          <h3 className="mb-1">Create your account</h3>
          <p className="muted mb-0">Track orders, save addresses and build a wishlist</p>
        </div>
        {serverError && <div className="alert alert-danger py-2" role="alert">{serverError}</div>}
        <form onSubmit={submit} noValidate>
          {Field({ id: 'name', label: 'Full name', placeholder: 'Aditi Verma', autoComplete: 'name' })}
          {Field({ id: 'email', label: 'Email', type: 'email', placeholder: 'you@example.com', autoComplete: 'email' })}
          {Field({ id: 'phone', label: 'Phone', type: 'tel', placeholder: '10-digit mobile number', maxLength: 10, autoComplete: 'tel' })}
          <div className="row">
            <div className="col-sm-6">{Field({ id: 'password', label: 'Password', type: 'password', placeholder: 'Min. 6 characters', autoComplete: 'new-password' })}</div>
            <div className="col-sm-6">{Field({ id: 'confirm', label: 'Confirm password', type: 'password', placeholder: 'Repeat password', autoComplete: 'new-password' })}</div>
          </div>
          <button className="btn btn-brand w-100 btn-lg" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}</button>
        </form>
        <p className="text-center mt-3 mb-0">Already registered? <Link to="/login" state={{ from }} className="fw-semibold">Log in</Link></p>
      </div>
    </div>
  );
}
