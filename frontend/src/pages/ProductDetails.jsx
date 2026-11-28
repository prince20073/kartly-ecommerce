import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FaHeart, FaRegHeart, FaStar } from 'react-icons/fa';
import { FiShoppingCart, FiZap, FiTruck, FiShield, FiRefreshCw } from 'react-icons/fi';
import api, { errMsg } from '../services/api';
import ProductImage from '../components/ProductImage';
import ProductCard from '../components/ProductCard';
import Rating from '../components/Rating';
import { Spinner } from '../components/Skeletons';
import EmptyState from '../components/EmptyState';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { money, dateFmt } from '../utils/format';

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { add } = useCart();
  const { has, toggle } = useWishlist();
  const { user } = useAuth();
  const toast = useToast();
  const [p, setP] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState('description');
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    let live = true;
    setLoading(true); setError(''); setQty(1); setTab('description');
    Promise.all([api.get(`/products/${id}`), api.get(`/products/${id}/related`)])
      .then(([a, b]) => { if (live) { setP(a.data.product); setRelated(b.data.products); } })
      .catch((e) => live && setError(errMsg(e)))
      .finally(() => live && setLoading(false));
    return () => { live = false; };
  }, [id]);

  if (loading) return <Spinner />;
  if (error || !p) return <div className="container section"><EmptyState icon={FiShoppingCart} title="Product not available" text={error || 'We could not find this product.'} actionLabel="Browse products" to="/products" /></div>;

  const out = p.stock < 1;
  const liked = has(p._id);

  const submitReview = async (e) => {
    e.preventDefault();
    setPosting(true);
    try {
      const { data } = await api.post(`/products/${p._id}/reviews`, review);
      setP(data.product);
      setReview({ rating: 5, comment: '' });
      toast.success('Thanks for your review!');
    } catch (err) { toast.error(errMsg(err)); } finally { setPosting(false); }
  };

  return (
    <div className="container section">
      <nav className="small muted mb-3">
        <Link to="/">Home</Link> / <Link to="/products">Products</Link> / <Link to={`/products?category=${p.category?.slug}`}>{p.category?.name}</Link> / <span>{p.name}</span>
      </nav>
      <div className="row g-4 g-xl-5">
        <div className="col-lg-6"><div className="detail-img"><ProductImage src={p.image} alt={p.name} loading="eager" /></div></div>
        <div className="col-lg-6">
          <div className="muted small mb-1">{p.brand} · {p.category?.name}</div>
          <h1 className="h2 mb-2">{p.name}</h1>
          <div className="d-flex align-items-center gap-3 mb-3">
            <span className="rate-pill">{p.rating.toFixed(1)} <FaStar size={10} /></span>
            <Rating value={p.rating} count={p.numReviews} />
          </div>
          <div className="d-flex align-items-baseline flex-wrap gap-2 mb-1">
            <span className="display-font fs-2 fw-bold">{money(p.price)}</span>
            {p.originalPrice > p.price && <><span className="mrp fs-6 ms-0">{money(p.originalPrice)}</span><span className="off-txt fs-6">{p.discountPercent}% off</span></>}
          </div>
          <div className="small muted mb-3">Inclusive of all taxes. {p.price >= 999 ? 'Free delivery.' : 'Delivery ₹49 (free above ₹999).'}</div>
          <p className="mb-3">{p.description}</p>
          <div className={`mb-3 fw-semibold ${out ? 'text-danger' : p.stock <= 5 ? 'text-warning' : 'text-success'}`}>
            {out ? 'Out of stock' : p.stock <= 5 ? `Hurry! Only ${p.stock} left` : `In stock (${p.stock} available)`}
          </div>
          <div className="d-flex flex-wrap align-items-center gap-3 mb-3">
            <div className="qty">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1 || out} aria-label="Decrease quantity">−</button>
              <span>{qty}</span>
              <button onClick={() => setQty((q) => Math.min(p.stock, 20, q + 1))} disabled={out || qty >= Math.min(p.stock, 20)} aria-label="Increase quantity">+</button>
            </div>
            <button className={`btn btn-ghost d-flex align-items-center gap-2 ${liked ? 'text-danger' : ''}`} onClick={() => toggle(p._id)}>{liked ? <FaHeart /> : <FaRegHeart />} {liked ? 'Wishlisted' : 'Wishlist'}</button>
          </div>
          <div className="d-flex flex-wrap gap-2 mb-4">
            <button className="btn btn-brand btn-lg d-flex align-items-center gap-2 flex-fill" disabled={out} onClick={() => { add(p, qty); toast.success(`${qty} item(s) added to cart`); }}><FiShoppingCart /> Add to cart</button>
            <button className="btn btn-navy btn-lg d-flex align-items-center gap-2 flex-fill justify-content-center" disabled={out} onClick={() => { add(p, qty); navigate('/checkout'); }}><FiZap /> Buy now</button>
          </div>
          <div className="row g-2 small">
            {[[FiTruck, 'Delivery in 3–5 days'], [FiRefreshCw, 'Cancel before shipping'], [FiShield, 'Genuine product']].map(([I, t]) => (
              <div className="col-4" key={t}><div className="card-soft p-2 text-center h-100"><I className="mb-1 text-primary" size={18} /><div>{t}</div></div></div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5">
        <div className="tabs-line">
          {[['description', 'Specifications'], ['reviews', `Reviews (${p.numReviews})`]].map(([k, l]) => <button key={k} className={tab === k ? 'active' : ''} onClick={() => setTab(k)}>{l}</button>)}
        </div>
        {tab === 'description' ? (
          <div className="card-soft p-3">
            {p.specifications?.length ? (
              <table className="table spec-table mb-0"><tbody>{p.specifications.map((s) => <tr key={s.key}><th>{s.key}</th><td>{s.value}</td></tr>)}</tbody></table>
            ) : <p className="muted mb-0">No specifications listed for this product.</p>}
          </div>
        ) : (
          <div className="row g-4">
            <div className="col-lg-7">
              {p.reviews.length === 0 ? <p className="muted">No written reviews yet. Be the first to review this product.</p> : p.reviews.map((r) => (
                <div key={r._id} className="card-soft p-3 mb-3">
                  <div className="d-flex justify-content-between align-items-center mb-1"><div className="d-flex align-items-center gap-2"><span className="avatar">{r.name[0]}</span><strong>{r.name}</strong></div><span className="small muted">{dateFmt(r.createdAt)}</span></div>
                  <Rating value={r.rating} />
                  <p className="mb-0 mt-2">{r.comment}</p>
                </div>
              ))}
            </div>
            <div className="col-lg-5">
              <div className="card-soft p-3">
                <h5>Write a review</h5>
                {user ? (
                  <form onSubmit={submitReview}>
                    <label className="form-label" htmlFor="rv-rating">Rating</label>
                    <select id="rv-rating" className="form-select mb-3" value={review.rating} onChange={(e) => setReview({ ...review, rating: Number(e.target.value) })}>
                      {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n > 1 ? 's' : ''}</option>)}
                    </select>
                    <label className="form-label" htmlFor="rv-comment">Your review</label>
                    <textarea id="rv-comment" className="form-control mb-3" rows="4" required minLength={3} maxLength={1000} value={review.comment} onChange={(e) => setReview({ ...review, comment: e.target.value })} placeholder="What did you like or dislike?" />
                    <button className="btn btn-brand" disabled={posting}>{posting ? 'Posting…' : 'Submit review'}</button>
                  </form>
                ) : <p className="muted mb-0"><Link to="/login" state={{ from: `/products/${p._id}` }}>Log in</Link> to write a review.</p>}
              </div>
            </div>
          </div>
        )}
      </div>

      {related.length > 0 && (
        <section className="mt-5">
          <div className="section-head"><h2>You may also like</h2></div>
          <div className="row g-3">{related.map((r) => <div key={r._id} className="col-6 col-lg-3"><ProductCard p={r} /></div>)}</div>
        </section>
      )}
    </div>
  );
}
