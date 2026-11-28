import { Link, useNavigate } from 'react-router-dom';
import { FiShoppingCart, FiTrash2 } from 'react-icons/fi';
import ProductImage from '../components/ProductImage';
import EmptyState from '../components/EmptyState';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { money, FREE_SHIPPING_THRESHOLD } from '../utils/format';

export function Summary({ cart, children }) {
  return (
    <div className="card-soft p-3 p-md-4">
      <h5 className="mb-3">Order summary</h5>
      <div className="summary-row"><span className="muted">Price ({cart.count} item{cart.count === 1 ? '' : 's'})</span><span>{money(cart.mrp)}</span></div>
      <div className="summary-row"><span className="muted">Discount</span><span className="text-success">− {money(cart.discount)}</span></div>
      <div className="summary-row"><span className="muted">Subtotal</span><span>{money(cart.subtotal)}</span></div>
      <div className="summary-row"><span className="muted">Delivery charges</span>{cart.shipping === 0 ? <span className="text-success">Free</span> : <span>{money(cart.shipping)}</span>}</div>
      <div className="summary-row summary-total"><span>Total amount</span><span>{money(cart.total)}</span></div>
      {cart.discount > 0 && <div className="small text-success mt-2">You will save {money(cart.discount)} on this order</div>}
      {children}
    </div>
  );
}

export default function Cart() {
  const cart = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  if (cart.items.length === 0) {
    return <div className="container section"><EmptyState icon={FiShoppingCart} title="Your cart is empty" text="Looks like you haven't added anything yet. Explore our collection and find something you love." actionLabel="Start shopping" to="/products" /></div>;
  }

  const remaining = FREE_SHIPPING_THRESHOLD - cart.subtotal;
  const checkout = () => navigate(user ? '/checkout' : '/login', { state: { from: '/checkout' } });

  return (
    <div className="container section">
      <h2 className="mb-1">Shopping cart</h2>
      <p className="muted mb-4">{cart.count} item{cart.count === 1 ? '' : 's'} in your cart</p>
      <div className="row g-4">
        <div className="col-lg-8">
          {remaining > 0 && <div className="alert alert-primary py-2">Add {money(remaining)} more to get free delivery.</div>}
          <div className="card-soft">
            {cart.items.map((i) => (
              <div className="cart-row" key={i._id}>
                <Link to={`/products/${i._id}`}><ProductImage src={i.image} alt={i.name} /></Link>
                <div className="flex-grow-1">
                  <div className="d-flex justify-content-between gap-2">
                    <Link to={`/products/${i._id}`} className="fw-semibold text-body">{i.name}</Link>
                    <strong className="text-nowrap">{money(i.price * i.quantity)}</strong>
                  </div>
                  <div className="small muted mb-2">{money(i.price)} each {i.originalPrice > i.price && <span className="mrp">{money(i.originalPrice)}</span>}</div>
                  <div className="d-flex align-items-center gap-3 flex-wrap">
                    <div className="qty">
                      <button onClick={() => cart.setQty(i._id, i.quantity - 1)} disabled={i.quantity <= 1} aria-label="Decrease quantity">−</button>
                      <span>{i.quantity}</span>
                      <button onClick={() => cart.setQty(i._id, i.quantity + 1)} disabled={i.quantity >= Math.min(i.stock, 20)} aria-label="Increase quantity">+</button>
                    </div>
                    <button className="btn btn-sm btn-ghost text-danger d-flex align-items-center gap-1" onClick={() => { cart.remove(i._id); toast.info('Item removed'); }}><FiTrash2 /> Remove</button>
                    {i.quantity >= i.stock && <span className="small text-warning">Max stock reached</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="d-flex justify-content-between mt-3">
            <Link to="/products" className="btn btn-ghost">Continue shopping</Link>
            <button className="btn btn-ghost text-danger" onClick={() => { cart.clear(); toast.info('Cart cleared'); }}>Clear cart</button>
          </div>
        </div>
        <div className="col-lg-4">
          <Summary cart={cart}><button className="btn btn-brand w-100 btn-lg mt-3" onClick={checkout}>Proceed to checkout</button></Summary>
        </div>
      </div>
    </div>
  );
}
