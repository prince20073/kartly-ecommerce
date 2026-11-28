import { useEffect, useState } from 'react';
import { FiEye, FiSearch } from 'react-icons/fi';
import api, { errMsg } from '../../services/api';
import Modal from '../../components/Modal';
import { Spinner } from '../../components/Skeletons';
import { useToast } from '../../context/ToastContext';
import { money, dateFmt, STATUS_COLOR } from '../../utils/format';

export default function AdminCustomers() {
  const toast = useToast();
  const [users, setUsers] = useState(null);
  const [q, setQ] = useState('');
  const [detail, setDetail] = useState(null);

  useEffect(() => { api.get('/users').then((r) => setUsers(r.data.users)).catch((e) => toast.error(errMsg(e))); }, []); // eslint-disable-line

  const open = async (id) => {
    try { const { data } = await api.get(`/users/${id}`); setDetail(data); } catch (e) { toast.error(errMsg(e)); }
  };

  const list = (users || []).filter((u) => `${u.name} ${u.email} ${u.phone}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <div className="mb-4"><h3 className="mb-1">Customers</h3><div className="muted">{users ? `${users.length} registered customers` : 'Loading…'}</div></div>
      <div className="card-soft">
        <div className="p-3 border-bottom"><div className="search-box" style={{ maxWidth: 380 }}><input placeholder="Search by name, email or phone…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search customers" /><button type="button" tabIndex={-1} aria-hidden><FiSearch /></button></div></div>
        {!users ? <Spinner /> : (
          <div className="table-responsive">
            <table className="table mb-0">
              <thead><tr><th>Customer</th><th>Phone</th><th>Joined</th><th>Orders</th><th>Total spent</th><th className="text-end">View</th></tr></thead>
              <tbody>
                {list.length === 0 && <tr><td colSpan="6" className="text-center muted py-4">No customers found.</td></tr>}
                {list.map((u) => (
                  <tr key={u._id}>
                    <td><div className="d-flex align-items-center gap-2"><span className="avatar">{u.name[0]}</span><div><div className="fw-semibold">{u.name}</div><div className="small muted">{u.email}</div></div></div></td>
                    <td>{u.phone}</td><td>{dateFmt(u.createdAt)}</td><td>{u.orderCount}</td><td>{money(u.totalSpent)}</td>
                    <td className="text-end"><button className="btn btn-sm btn-ghost" onClick={() => open(u._id)} aria-label={`View ${u.name}`}><FiEye /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {detail && (
        <Modal title="Customer details" onClose={() => setDetail(null)}>
          <div className="d-flex align-items-center gap-3 mb-3"><span className="avatar" style={{ width: 56, height: 56, fontSize: '1.3rem' }}>{detail.user.name[0]}</span><div><h5 className="mb-0">{detail.user.name}</h5><div className="muted">{detail.user.email} · {detail.user.phone}</div><div className="small muted">Joined {dateFmt(detail.user.createdAt)}</div></div></div>
          <h6>Saved addresses</h6>
          {detail.user.addresses?.length ? detail.user.addresses.map((a) => <div key={a._id} className="small muted mb-1">{a.label}: {a.address}, {a.city}, {a.state} – {a.pincode}</div>) : <div className="small muted">None saved.</div>}
          <h6 className="mt-3">Recent orders</h6>
          {detail.orders.length === 0 ? <div className="small muted">No orders yet.</div> : (
            <table className="table table-sm mb-0"><thead><tr><th>Order</th><th>Date</th><th>Total</th><th>Status</th></tr></thead><tbody>
              {detail.orders.map((o) => <tr key={o._id}><td>{o.orderNumber}</td><td>{dateFmt(o.createdAt)}</td><td>{money(o.totalAmount)}</td><td><span className={`badge text-bg-${STATUS_COLOR[o.orderStatus]}`}>{o.orderStatus}</span></td></tr>)}
            </tbody></table>
          )}
        </Modal>
      )}
    </>
  );
}
