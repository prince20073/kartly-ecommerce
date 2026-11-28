import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errMsg } from '../services/api';
import OrderTimeline from '../components/OrderTimeline';
import ProductImage from '../components/ProductImage';
import { ConfirmModal } from '../components/Modal';
import { Spinner } from '../components/Skeletons';
import { useToast } from '../context/ToastContext';
import { money, dateTimeFmt, STATUS_COLOR, PAYMENT_LABEL } from '../utils/format';

export default function OrderDetail() {
  const { id } = useParams();
  const toast = useToast();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => { api.get(`/orders/${id}`).then((r) => setOrder(r.data.order)).catch((e) => setError(errMsg(e))); }, [id]);

  if (error) return <div className="container section"><div className="alert alert-danger">{error}</div><Link to="/account?tab=orders">Back to orders</Link></div>;
  if (!order) return <Spinner />;

  const cancel = async () => {
    setBusy(true);
    try { const r = await api.put(`/orders/${id}/cancel`); setOrder({ ...order, ...r.data.order }); toast.success('Order cancelled'); setConfirm(false); }
    catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };
  const canCancel = ['Pending', 'Processing'].includes(order.orderStatus);

  return (
    <div className="container section">
      <Link to="/account?tab=orders" className="small">← Back to my orders</Link>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 my-3">
        <div><h2 className="mb-0">Order {order.orderNumber}</h2><div className="muted">Placed on {dateTimeFmt(order.createdAt)}</div></div>
        <span className={`badge fs-6 text-bg-${STATUS_COLOR[order.orderStatus]}`}>{order.orderStatus}</span>
      </div>
      <div className="card-soft p-3 p-md-4 mb-4"><OrderTimeline status={order.orderStatus} /></div>
      <div className="row g-4">
        <div className="col-lg-8">
          <div className="card-soft">
            {order.products.map((i) => (
              <div className="cart-row align-items-center" key={i.product || i.name}>
                <ProductImage src={i.image} alt={i.name} />
                <div className="flex-grow-1">{i.product ? <Link to={`/products/${i.product}`} className="fw-semibold text-body">{i.name}</Link> : <span className="fw-semibold">{i.name}</span>}<div className="small muted">Qty {i.quantity} × {money(i.price)}</div></div>
                <strong>{money(i.price * i.quantity)}</strong>
              </div>
            ))}
          </div>
        </div>
        <div className="col-lg-4">
          <div className="card-soft p-3 mb-3">
            <h6>Delivery address</h6>
            <div>{order.shippingAddress.fullName}</div>
            <div className="muted small">{order.shippingAddress.address}, {order.shippingAddress.city}, {order.shippingAddress.state} – {order.shippingAddress.pincode}</div>
            <div className="muted small">{order.shippingAddress.phone} · {order.shippingAddress.email}</div>
          </div>
          <div className="card-soft p-3 mb-3">
            <h6>Payment</h6>
            <div className="summary-row"><span className="muted">Method</span><span>{PAYMENT_LABEL[order.paymentMethod]}</span></div>
            <div className="summary-row"><span className="muted">Status</span><span>{order.paymentStatus}</span></div>
            <div className="summary-row"><span className="muted">Subtotal</span><span>{money(order.subtotal)}</span></div>
            <div className="summary-row"><span className="muted">Delivery</span><span>{order.shippingCost ? money(order.shippingCost) : 'Free'}</span></div>
            <div className="summary-row summary-total"><span>Total</span><span>{money(order.totalAmount)}</span></div>
          </div>
          {canCancel && <button className="btn btn-ghost text-danger w-100" onClick={() => setConfirm(true)}>Cancel order</button>}
        </div>
      </div>
      {confirm && <ConfirmModal title="Cancel this order?" message="Items will be returned to stock. This cannot be undone." confirmLabel="Yes, cancel order" busy={busy} onConfirm={cancel} onClose={() => setConfirm(false)} />}
    </div>
  );
}
