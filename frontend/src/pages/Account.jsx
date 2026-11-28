import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FiUser, FiPackage, FiMapPin, FiSettings, FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import api, { errMsg } from '../services/api';
import Modal, { ConfirmModal } from '../components/Modal';
import EmptyState from '../components/EmptyState';
import { Spinner } from '../components/Skeletons';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { money, dateFmt, STATUS_COLOR, FIELD, INDIAN_STATES } from '../utils/format';

const TABS = [['profile', 'Profile', FiUser], ['orders', 'Order history', FiPackage], ['addresses', 'Addresses', FiMapPin], ['settings', 'Settings', FiSettings]];

function Profile() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ name: user.name, phone: user.phone || '' });
  const [busy, setBusy] = useState(false);
  const save = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return toast.error('Enter your name');
    if (!FIELD.phone.test(form.phone)) return toast.error('Phone must be a 10-digit number');
    setBusy(true);
    try { const r = await api.put('/auth/profile', form); setUser(r.data.user); toast.success('Profile updated'); }
    catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  return (
    <div className="card-soft p-3 p-md-4">
      <h5 className="mb-3">Profile information</h5>
      <form onSubmit={save} className="row g-3" style={{ maxWidth: 560 }}>
        <div className="col-12"><label className="form-label" htmlFor="pn">Full name</label><input id="pn" className="form-control" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
        <div className="col-12"><label className="form-label" htmlFor="pe">Email</label><input id="pe" className="form-control" value={user.email} disabled /></div>
        <div className="col-12"><label className="form-label" htmlFor="pp">Phone</label><input id="pp" className="form-control" maxLength={10} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
        <div className="col-12 small muted">Member since {dateFmt(user.createdAt)} · Role: {user.role}</div>
        <div className="col-12"><button className="btn btn-brand" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button></div>
      </form>
    </div>
  );
}

function Orders() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/orders').then((r) => setOrders(r.data.orders)).catch((e) => setError(errMsg(e))); }, []);
  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!orders) return <Spinner />;
  if (orders.length === 0) return <div className="card-soft"><EmptyState icon={FiPackage} title="No orders yet" text="When you place an order it will show up here." actionLabel="Start shopping" to="/products" /></div>;
  return (
    <div className="d-grid gap-3">
      {orders.map((o) => (
        <Link key={o._id} to={`/orders/${o._id}`} className="card-soft p-3 text-body d-block">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div><div className="fw-semibold">{o.orderNumber}</div><div className="small muted">{dateFmt(o.createdAt)} · {o.products.reduce((s, i) => s + i.quantity, 0)} item(s)</div></div>
            <div className="text-end"><div className="fw-bold">{money(o.totalAmount)}</div><span className={`badge text-bg-${STATUS_COLOR[o.orderStatus]}`}>{o.orderStatus}</span></div>
          </div>
          <div className="small muted mt-2 text-truncate">{o.products.map((i) => i.name).join(', ')}</div>
        </Link>
      ))}
    </div>
  );
}

const blank = { label: 'Home', fullName: '', phone: '', address: '', city: '', state: '', pincode: '', isDefault: false };

function Addresses() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [editing, setEditing] = useState(null); // {index, data}
  const [removing, setRemoving] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const persist = async (list, msg) => {
    setBusy(true);
    try { const r = await api.put('/users/addresses', { addresses: list }); setUser({ ...user, addresses: r.data.addresses }); toast.success(msg); return true; }
    catch (e) { toast.error(errMsg(e)); return false; } finally { setBusy(false); }
  };

  const save = async (e) => {
    e.preventDefault();
    const d = editing.data;
    if (!d.fullName.trim() || d.address.trim().length < 5 || !d.city.trim() || !d.state) return setErr('Please fill in all address fields');
    if (!FIELD.phone.test(d.phone)) return setErr('Phone must be a 10-digit number');
    if (!FIELD.pin.test(d.pincode)) return setErr('PIN code must be 6 digits');
    let list = [...user.addresses];
    if (d.isDefault) list = list.map((a) => ({ ...a, isDefault: false }));
    if (editing.index === -1) list.push(d); else list[editing.index] = d;
    if (await persist(list, editing.index === -1 ? 'Address added' : 'Address updated')) setEditing(null);
  };

  const set = (k) => (e) => setEditing({ ...editing, data: { ...editing.data, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value } });

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h5 className="mb-0">Saved addresses</h5>
        <button className="btn btn-brand d-flex align-items-center gap-2" onClick={() => { setErr(''); setEditing({ index: -1, data: { ...blank, fullName: user.name, phone: user.phone || '' } }); }}><FiPlus /> Add address</button>
      </div>
      {user.addresses.length === 0 ? <div className="card-soft"><EmptyState icon={FiMapPin} title="No saved addresses" text="Add an address to check out faster next time." /></div> : (
        <div className="row g-3">
          {user.addresses.map((a, i) => (
            <div className="col-md-6" key={a._id || i}>
              <div className="card-soft p-3 h-100">
                <div className="d-flex justify-content-between mb-1"><strong>{a.label}</strong>{a.isDefault && <span className="badge text-bg-primary">Default</span>}</div>
                <div>{a.fullName} · {a.phone}</div>
                <div className="muted small mb-3">{a.address}, {a.city}, {a.state} – {a.pincode}</div>
                <div className="d-flex gap-2">
                  <button className="btn btn-sm btn-ghost d-flex align-items-center gap-1" onClick={() => { setErr(''); setEditing({ index: i, data: { ...a } }); }}><FiEdit2 /> Edit</button>
                  <button className="btn btn-sm btn-ghost text-danger d-flex align-items-center gap-1" onClick={() => setRemoving(i)}><FiTrash2 /> Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      {editing && (
        <Modal title={editing.index === -1 ? 'Add address' : 'Edit address'} onClose={() => setEditing(null)} footer={<><button className="btn btn-ghost" onClick={() => setEditing(null)}>Cancel</button><button className="btn btn-brand" form="addr-form" disabled={busy}>{busy ? 'Saving…' : 'Save address'}</button></>}>
          <form id="addr-form" onSubmit={save} className="row g-3">
            {err && <div className="col-12"><div className="alert alert-danger py-2 mb-0">{err}</div></div>}
            <div className="col-md-4"><label className="form-label">Label</label><select className="form-select" value={editing.data.label} onChange={set('label')}><option>Home</option><option>Work</option><option>Other</option></select></div>
            <div className="col-md-8"><label className="form-label">Full name</label><input className="form-control" value={editing.data.fullName} onChange={set('fullName')} /></div>
            <div className="col-md-6"><label className="form-label">Phone</label><input className="form-control" maxLength={10} value={editing.data.phone} onChange={set('phone')} /></div>
            <div className="col-md-6"><label className="form-label">PIN code</label><input className="form-control" maxLength={6} value={editing.data.pincode} onChange={set('pincode')} /></div>
            <div className="col-12"><label className="form-label">Address</label><textarea rows="2" className="form-control" value={editing.data.address} onChange={set('address')} /></div>
            <div className="col-md-6"><label className="form-label">City</label><input className="form-control" value={editing.data.city} onChange={set('city')} /></div>
            <div className="col-md-6"><label className="form-label">State</label><select className="form-select" value={editing.data.state} onChange={set('state')}><option value="">Select state</option>{INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}</select></div>
            <div className="col-12"><div className="form-check"><input id="isdef" type="checkbox" className="form-check-input" checked={!!editing.data.isDefault} onChange={set('isDefault')} /><label htmlFor="isdef" className="form-check-label">Make this my default address</label></div></div>
          </form>
        </Modal>
      )}
      {removing !== null && <ConfirmModal title="Delete address?" message="This saved address will be removed from your account." busy={busy} onClose={() => setRemoving(null)} onConfirm={async () => { await persist(user.addresses.filter((_, i) => i !== removing), 'Address deleted'); setRemoving(null); }} />}
    </div>
  );
}

function Settings() {
  const { theme, toggle } = useTheme();
  const toast = useToast();
  const [f, setF] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    if (f.newPassword.length < 6) return toast.error('New password must be at least 6 characters');
    if (f.newPassword !== f.confirm) return toast.error('Passwords do not match');
    setBusy(true);
    try { await api.put('/auth/password', { currentPassword: f.currentPassword, newPassword: f.newPassword }); toast.success('Password updated'); setF({ currentPassword: '', newPassword: '', confirm: '' }); }
    catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  return (
    <div className="d-grid gap-4">
      <div className="card-soft p-3 p-md-4">
        <h5 className="mb-3">Appearance</h5>
        <div className="form-check form-switch"><input id="dm" className="form-check-input" type="checkbox" role="switch" checked={theme === 'dark'} onChange={toggle} /><label htmlFor="dm" className="form-check-label">Dark mode</label></div>
      </div>
      <div className="card-soft p-3 p-md-4">
        <h5 className="mb-3">Change password</h5>
        <form onSubmit={submit} className="row g-3" style={{ maxWidth: 560 }}>
          <div className="col-12"><label className="form-label" htmlFor="cp">Current password</label><input id="cp" type="password" className="form-control" value={f.currentPassword} onChange={(e) => setF({ ...f, currentPassword: e.target.value })} autoComplete="current-password" /></div>
          <div className="col-sm-6"><label className="form-label" htmlFor="np">New password</label><input id="np" type="password" className="form-control" value={f.newPassword} onChange={(e) => setF({ ...f, newPassword: e.target.value })} autoComplete="new-password" /></div>
          <div className="col-sm-6"><label className="form-label" htmlFor="cf">Confirm new password</label><input id="cf" type="password" className="form-control" value={f.confirm} onChange={(e) => setF({ ...f, confirm: e.target.value })} autoComplete="new-password" /></div>
          <div className="col-12"><button className="btn btn-brand" disabled={busy}>{busy ? 'Updating…' : 'Update password'}</button></div>
        </form>
      </div>
    </div>
  );
}

export default function Account() {
  const [params, setParams] = useSearchParams();
  const tab = TABS.some(([k]) => k === params.get('tab')) ? params.get('tab') : 'profile';
  return (
    <div className="container section">
      <h2 className="mb-4">My account</h2>
      <div className="row g-4">
        <div className="col-lg-3">
          <div className="card-soft p-2 acc-nav">
            {TABS.map(([k, l, I]) => <button key={k} className={tab === k ? 'active' : ''} onClick={() => setParams({ tab: k })}><I /> {l}</button>)}
          </div>
        </div>
        <div className="col-lg-9">
          {tab === 'profile' && <Profile />}
          {tab === 'orders' && <Orders />}
          {tab === 'addresses' && <Addresses />}
          {tab === 'settings' && <Settings />}
        </div>
      </div>
    </div>
  );
}
