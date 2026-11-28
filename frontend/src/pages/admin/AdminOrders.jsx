import { useEffect, useState } from 'react';
import { FiEye } from 'react-icons/fi';
import api, { errMsg } from '../../services/api';
import Modal, { ConfirmModal } from '../../components/Modal';
import OrderTimeline from '../../components/OrderTimeline';
import ProductImage from '../../components/ProductImage';
import { Spinner } from '../../components/Skeletons';
import { useToast } from '../../context/ToastContext';
import { money, dateFmt, dateTimeFmt, STATUS_COLOR, PAYMENT_LABEL } from '../../utils/format';

const STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

export default function AdminOrders() {
  const toast = useToast();
  const [orders, setOrders] = useState(null);
  const [filter, setFilter] = useState('');
  const [selected, setSelected] = useState(null);
  const [confirmCancel, setConfirmCancel] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => api.get('/orders', { params: filter ? { status: filter } : {} }).then((r) => setOrders(r.data.orders)).catch((e) => toast.error(errMsg(e)));
  useEffect(() => { setOrders(null); load(); }, [filter]); // eslint-disable-line

  const update = async (order, status) => {
    setBusy(true);
    try {
      const { data } = await api.put(`/orders/${order._id}/status`, { status });
      setOrders((l) => l.map((o) => (o._id === order._id ? data.order : o)));
      if (selected?._id === order._id) setSelected(data.order);
      toast.success(`Order marked ${status.toLowerCase()}`);
    } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); setConfirmCancel(null); }
  };

  const locked = (o) => ['Delivered', 'Cancelled'].includes(o.orderStatus);

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div><h3 className="mb-1">Orders</h3><div className="muted">Review and update customer orders</div></div>
        <select className="form-select" style={{ width: 190 }} value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter by status">
          <option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div className="card-soft">
        {!orders ? <Spinner /> : (
          <div className="table-responsive">
            <table className="table mb-0">
              <thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Payment</th><th style={{ width: 170 }}>Status</th><th className="text-end">View</th></tr></thead>
              <tbody>
                {orders.length === 0 && <tr><td colSpan="7" className="text-center muted py-4">No orders found.</td></tr>}
                {orders.map((o) => (
                  <tr key={o._id}>
                    <td className="fw-semibold">{o.orderNumber}</td>
                    <td><div>{o.user?.name || o.shippingAddress.fullName}</div><div className="small muted">{o.user?.email}</div></td>
                    <td>{dateFmt(o.createdAt)}</td>
                    <td>{money(o.totalAmount)}</td>
                    <td><div className="small">{PAYMENT_LABEL[o.paymentMethod]}</div><span className={`badge ${o.paymentStatus === 'Paid' ? 'text-bg-success' : 'text-bg-secondary'}`}>{o.paymentStatus}</span></td>
                    <td>
                      <select className="form-select form-select-sm" value={o.orderStatus} disabled={busy || locked(o)} aria-label={`Status for ${o.orderNumber}`}
                        onChange={(e) => (e.target.value === 'Cancelled' ? setConfirmCancel(o) : update(o, e.target.value))}>
                        {STATUSES.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    </td>
                    <td className="text-end"><button className="btn btn-sm btn-ghost" onClick={() => setSelected(o)} aria-label={`View ${o.orderNumber}`}><FiEye /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <Modal title={`Order ${selected.orderNumber}`} onClose={() => setSelected(null)}
          footer={!locked(selected) && <button className="btn btn-ghost text-danger" onClick={() => setConfirmCancel(selected)}>Cancel order</button>}>
          <div className="d-flex justify-content-between align-items-center mb-2"><span className="muted">{dateTimeFmt(selected.createdAt)}</span><span className={`badge text-bg-${STATUS_COLOR[selected.orderStatus]}`}>{selected.orderStatus}</span></div>
          <OrderTimeline status={selected.orderStatus} />
          <div className="row g-3 my-1">
            <div className="col-md-6"><div className="small muted">Customer</div><div className="fw-semibold">{selected.shippingAddress.fullName}</div><div className="small">{selected.shippingAddress.email} · {selected.shippingAddress.phone}</div></div>
            <div className="col-md-6"><div className="small muted">Ship to</div><div className="small">{selected.shippingAddress.address}, {selected.shippingAddress.city}, {selected.shippingAddress.state} – {selected.shippingAddress.pincode}</div></div>
          </div>
          <div className="border rounded-3 mt-2">
            {selected.products.map((i, idx) => (
              <div key={idx} className="d-flex align-items-center gap-3 p-2 border-bottom"><ProductImage src={i.image} alt={i.name} className="thumb" /><div className="flex-grow-1 small"><div className="fw-semibold">{i.name}</div><div className="muted">Qty {i.quantity} × {money(i.price)}</div></div><strong>{money(i.price * i.quantity)}</strong></div>
            ))}
            <div className="p-2 small">
              <div className="summary-row py-0"><span className="muted">Subtotal</span><span>{money(selected.subtotal)}</span></div>
              <div className="summary-row py-0"><span className="muted">Shipping</span><span>{selected.shippingCost ? money(selected.shippingCost) : 'Free'}</span></div>
              <div className="summary-row py-0 fw-bold"><span>Total ({PAYMENT_LABEL[selected.paymentMethod]}, {selected.paymentStatus})</span><span>{money(selected.totalAmount)}</span></div>
            </div>
          </div>
        </Modal>
      )}
      {confirmCancel && <ConfirmModal title="Cancel this order?" message={`Order ${confirmCancel.orderNumber} will be cancelled and its items returned to stock. This cannot be undone.`} confirmLabel="Cancel order" busy={busy} onConfirm={() => update(confirmCancel, 'Cancelled')} onClose={() => setConfirmCancel(null)} />}
    </>
  );
}
