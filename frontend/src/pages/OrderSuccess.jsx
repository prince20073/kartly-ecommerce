import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { FiCheck } from 'react-icons/fi';
import api, { errMsg } from '../services/api';
import { Spinner } from '../components/Skeletons';
import { money, PAYMENT_LABEL, dateTimeFmt } from '../utils/format';

export default function OrderSuccess() {
  const { id } = useParams();
  const { state } = useLocation();
  const [order, setOrder] = useState(state?.order || null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!order) api.get(`/orders/${id}`).then((r) => setOrder(r.data.order)).catch((e) => setError(errMsg(e)));
  }, [id]); // eslint-disable-line

  if (error) return <div className="container section"><div className="alert alert-danger">{error}</div></div>;
  if (!order) return <Spinner />;

  return (
    <div className="container section">
      <div className="card-soft mx-auto text-center p-4 p-md-5" style={{ maxWidth: 680 }}>
        <div className="mx-auto mb-3 d-grid" style={{ width: 84, height: 84, borderRadius: '50%', background: '#dcf5e7', color: '#12a150', placeItems: 'center' }}><FiCheck size={44} /></div>
        <h2 className="mb-1">Order placed successfully!</h2>
        <p className="muted">Thank you for shopping with Kartly. A confirmation has been saved to your account.</p>
        <div className="demo-box d-inline-block mb-4"><span className="muted">Order ID</span> <strong className="ms-2 fs-5">{order.orderNumber}</strong></div>
        <div className="row text-start g-3 mb-4">
          <div className="col-sm-6"><div className="small muted">Total paid / payable</div><div className="fw-bold fs-5">{money(order.totalAmount)}</div></div>
          <div className="col-sm-6"><div className="small muted">Payment</div><div className="fw-semibold">{PAYMENT_LABEL[order.paymentMethod]} ({order.paymentStatus})</div></div>
          <div className="col-sm-6"><div className="small muted">Placed on</div><div className="fw-semibold">{dateTimeFmt(order.createdAt)}</div></div>
          <div className="col-sm-6"><div className="small muted">Delivering to</div><div className="fw-semibold">{order.shippingAddress.fullName}, {order.shippingAddress.city} {order.shippingAddress.pincode}</div></div>
        </div>
        <div className="d-flex flex-wrap gap-2 justify-content-center">
          <Link to={`/orders/${order._id}`} className="btn btn-brand">Track order</Link>
          <Link to="/products" className="btn btn-ghost">Continue shopping</Link>
        </div>
      </div>
    </div>
  );
}
