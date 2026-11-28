import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { FiCreditCard, FiDollarSign, FiInfo } from 'react-icons/fi';
import api, { errMsg } from '../services/api';
import ProductImage from '../components/ProductImage';
import { Summary } from './Cart';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { INDIAN_STATES, FIELD, money } from '../utils/format';

export default function Checkout() {
  const cart = useCart();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const placed = useRef(false);
  const def = user.addresses?.find((a) => a.isDefault) || user.addresses?.[0];

  const [form, setForm] = useState({
    fullName: def?.fullName || user.name || '',
    email: user.email || '',
    phone: def?.phone || user.phone || '',
    address: def?.address || '',
    city: def?.city || '',
    state: def?.state || '',
    pincode: def?.pincode || '',
  });
  const [payment, setPayment] = useState('COD');
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState('');
  const [serverError, setServerError] = useState('');

  useEffect(() => { document.title = 'Checkout | Kartly'; return () => { document.title = 'Kartly | Shop smarter'; }; }, []);

  if (cart.items.length === 0 && !placed.current) return <Navigate to="/cart" replace />;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const applyAddr = (a) => setForm({ ...form, fullName: a.fullName, phone: a.phone, address: a.address, city: a.city, state: a.state, pincode: a.pincode });

  const validate = () => {
    const e = {};
    if (form.fullName.trim().length < 2) e.fullName = 'Enter your full name';
    if (!FIELD.email.test(form.email)) e.email = 'Enter a valid email';
    if (!FIELD.phone.test(form.phone)) e.phone = 'Phone must be a 10-digit number';
    if (form.address.trim().length < 5) e.address = 'Enter your full address';
    if (!form.city.trim()) e.city = 'Enter your city';
    if (!form.state) e.state = 'Choose your state';
    if (!FIELD.pin.test(form.pincode)) e.pincode = 'PIN code must be 6 digits';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const place = async (ev) => {
    ev.preventDefault();
    setServerError('');
    if (!validate()) { toast.error('Please fix the highlighted fields'); return; }
    setBusy(true);
    try {
      if (payment === 'DEMO_ONLINE') { setStage('Processing demo payment…'); await new Promise((r) => setTimeout(r, 1500)); }
      setStage('Placing your order…');
      const { data } = await api.post('/orders', {
        items: cart.items.map((i) => ({ product: i._id, quantity: i.quantity })),
        shippingAddress: Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim()])),
        paymentMethod: payment,
      });
      placed.current = true;
      cart.clear();
      navigate(`/order-success/${data.order._id}`, { replace: true, state: { order: data.order } });
    } catch (e) { setServerError(errMsg(e)); } finally { setBusy(false); setStage(''); }
  };

  const Input = ({ id, label, col = 'col-md-6', ...rest }) => (
    <div className={col}>
      <label className="form-label" htmlFor={id}>{label}</label>
      <input id={id} className={`form-control ${errors[id] ? 'is-invalid' : ''}`} value={form[id]} onChange={set(id)} {...rest} />
      {errors[id] && <div className="form-text-error">{errors[id]}</div>}
    </div>
  );

  return (
    <div className="container section">
      <h2 className="mb-4">Checkout</h2>
      <form onSubmit={place} noValidate>
        <div className="row g-4">
          <div className="col-lg-7">
            <div className="card-soft p-3 p-md-4 mb-4">
              <h5 className="mb-3">Delivery details</h5>
              {user.addresses?.length > 0 && (
                <div className="mb-3 d-flex flex-wrap gap-2 align-items-center">
                  <span className="small muted">Saved addresses:</span>
                  {user.addresses.map((a) => <button type="button" key={a._id} className="chip" onClick={() => applyAddr(a)}>{a.label} · {a.city}</button>)}
                </div>
              )}
              <div className="row g-3">
                {Input({ id: 'fullName', label: 'Full name', autoComplete: 'name' })}
                {Input({ id: 'email', label: 'Email', type: 'email', autoComplete: 'email' })}
                {Input({ id: 'phone', label: 'Phone', type: 'tel', maxLength: 10, autoComplete: 'tel' })}
                {Input({ id: 'pincode', label: 'PIN code', maxLength: 6, inputMode: 'numeric', autoComplete: 'postal-code' })}
                <div className="col-12">
                  <label className="form-label" htmlFor="address">Address</label>
                  <textarea id="address" rows="2" className={`form-control ${errors.address ? 'is-invalid' : ''}`} value={form.address} onChange={set('address')} placeholder="House no., street, area" />
                  {errors.address && <div className="form-text-error">{errors.address}</div>}
                </div>
                {Input({ id: 'city', label: 'City', autoComplete: 'address-level2' })}
                <div className="col-md-6">
                  <label className="form-label" htmlFor="state">State</label>
                  <select id="state" className={`form-select ${errors.state ? 'is-invalid' : ''}`} value={form.state} onChange={set('state')}>
                    <option value="">Select state</option>
                    {INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                  {errors.state && <div className="form-text-error">{errors.state}</div>}
                </div>
              </div>
            </div>

            <div className="card-soft p-3 p-md-4">
              <h5 className="mb-3">Payment method</h5>
              <div className="d-grid gap-2">
                <label className={`pay-option ${payment === 'COD' ? 'selected' : ''}`}>
                  <input type="radio" className="form-check-input mt-1" name="pay" checked={payment === 'COD'} onChange={() => setPayment('COD')} />
                  <div><div className="fw-semibold d-flex align-items-center gap-2"><FiDollarSign /> Cash on Delivery</div><div className="small muted">Pay in cash when your order arrives.</div></div>
                </label>
                <label className={`pay-option ${payment === 'DEMO_ONLINE' ? 'selected' : ''}`}>
                  <input type="radio" className="form-check-input mt-1" name="pay" checked={payment === 'DEMO_ONLINE'} onChange={() => setPayment('DEMO_ONLINE')} />
                  <div><div className="fw-semibold d-flex align-items-center gap-2"><FiCreditCard /> Demo online payment</div><div className="small muted">Simulated payment for demonstration. No card details are collected and no money moves.</div></div>
                </label>
              </div>
              {payment === 'DEMO_ONLINE' && <div className="alert alert-info d-flex gap-2 align-items-start mt-3 mb-0 py-2"><FiInfo className="mt-1 flex-none" /> This is a demo. The order will be marked “Paid” without any real transaction.</div>}
            </div>
          </div>

          <div className="col-lg-5">
            <div className="card-soft p-3 p-md-4 mb-3">
              <h5 className="mb-3">Your items</h5>
              {cart.items.map((i) => (
                <div key={i._id} className="d-flex gap-3 align-items-center mb-3">
                  <ProductImage src={i.image} alt={i.name} style={{ width: 56, height: 56, borderRadius: 10, objectFit: 'cover' }} />
                  <div className="flex-grow-1 small"><div className="fw-semibold">{i.name}</div><div className="muted">Qty {i.quantity}</div></div>
                  <strong>{money(i.price * i.quantity)}</strong>
                </div>
              ))}
            </div>
            <Summary cart={cart}>
              {serverError && <div className="alert alert-danger py-2 mt-3 mb-0" role="alert">{serverError}</div>}
              <button className="btn btn-brand btn-lg w-100 mt-3" disabled={busy}>
                {busy ? stage || 'Please wait…' : `Place order · ${money(cart.total)}`}
              </button>
            </Summary>
          </div>
        </div>
      </form>
    </div>
  );
}
