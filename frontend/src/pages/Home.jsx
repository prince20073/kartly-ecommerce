import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiTruck, FiShield, FiRefreshCw, FiHeadphones, FiArrowRight, FiZap, FiPercent, FiStar, FiAward } from 'react-icons/fi';
import api, { errMsg } from '../services/api';
import ProductCard from '../components/ProductCard';
import ProductImage from '../components/ProductImage';
import { GridSkeleton } from '../components/Skeletons';
import { useToast } from '../context/ToastContext';

const testimonials = [
  { name: 'Ananya Mishra', city: 'Lucknow', text: 'Checkout was quick and the headphones arrived two days early. The order tracking page is really clear.' },
  { name: 'Karan Singh', city: 'Kanpur', text: 'Prices are fair and the filters make it easy to compare. I found the exact running shoes I wanted in minutes.' },
  { name: 'Sneha Gupta', city: 'Varanasi', text: 'Loved the wishlist and cart. Everything is simple, and the site looks great on my phone.' },
];

function Section({ title, subtitle, to, children }) {
  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>
          {to && <Link to={to} className="fw-semibold d-inline-flex align-items-center gap-1">View all <FiArrowRight /></Link>}
        </div>
        {children}
      </div>
    </section>
  );
}

export default function Home() {
  const [data, setData] = useState({ cats: [], trending: [], best: [], deals: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');
  const [sub, setSub] = useState(false);
  const toast = useToast();

  const load = async () => {
    setLoading(true); setError('');
    try {
      const [c, t, b, d] = await Promise.all([
        api.get('/categories'),
        api.get('/products', { params: { featured: true, limit: 8, sort: 'rating' } }),
        api.get('/products', { params: { sort: 'popularity', limit: 8 } }),
        api.get('/products', { params: { sort: 'discount', limit: 4 } }),
      ]);
      setData({ cats: c.data.categories, trending: t.data.products, best: b.data.products, deals: d.data.products });
    } catch (e) { setError(errMsg(e)); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const subscribe = async (e) => {
    e.preventDefault();
    setSub(true);
    try { const r = await api.post('/newsletter', { email }); toast.success(r.data.message); setEmail(''); }
    catch (err) { toast.error(errMsg(err)); } finally { setSub(false); }
  };

  const heroImgs = data.best.slice(0, 3);

  return (
    <>
      <section className="container pt-4">
        <div className="hero p-4 p-md-5">
          <div className="row align-items-center">
            <div className="col-lg-6 position-relative">
              <span className="pill mb-3"><FiZap /> Season sale is live: up to 45% off</span>
              <h1 className="mb-3">Everything you need, delivered with care.</h1>
              <p className="mb-4">Discover electronics, fashion, footwear and home essentials from brands we trust, at prices that make sense.</p>
              <div className="d-flex flex-wrap gap-2">
                <Link to="/products" className="btn btn-light btn-lg fw-semibold" style={{ color: 'var(--navy)' }}>Shop now</Link>
                <Link to="/products?sort=discount" className="btn btn-lg fw-semibold" style={{ border: '1px solid rgba(255,255,255,.35)', color: '#fff' }}>See top deals</Link>
              </div>
              <div className="d-flex gap-4 mt-4 pt-2 small" style={{ color: '#c9d7f7' }}>
                <span><strong className="d-block fs-5 text-white">24+</strong>Products</span>
                <span><strong className="d-block fs-5 text-white">6</strong>Categories</span>
                <span><strong className="d-block fs-5 text-white">4.4★</strong>Avg. rating</span>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="hero-stack">
                <div className="hero-chip">Free delivery over ₹999</div>
                {heroImgs[0] && <div className="ph a"><ProductImage src={heroImgs[0].image} alt={heroImgs[0].name} /></div>}
                {heroImgs[1] && <div className="ph b"><ProductImage src={heroImgs[1].image} alt={heroImgs[1].name} /></div>}
                {heroImgs[2] && <div className="ph c"><ProductImage src={heroImgs[2].image} alt={heroImgs[2].name} /></div>}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container pt-4">
        <div className="value-strip">
          {[[FiTruck, 'Fast delivery', 'Across India in 3–5 days'], [FiShield, 'Secure shopping', 'JWT-protected accounts'], [FiRefreshCw, 'Easy cancellation', 'Cancel before it ships'], [FiHeadphones, 'Friendly support', 'We reply within a day']].map(([I, t, s]) => (
            <div key={t} className="card-soft value-item"><span className="ic"><I size={20} /></span><div><div className="fw-semibold">{t}</div><div className="small muted">{s}</div></div></div>
          ))}
        </div>
      </section>

      {error && (
        <div className="container mt-4">
          <div className="alert alert-danger d-flex justify-content-between align-items-center">
            <span>{error}</span><button className="btn btn-sm btn-danger" onClick={load}>Try again</button>
          </div>
        </div>
      )}

      <Section title="Shop by category" subtitle="Find what you need faster">
        {loading ? <div className="row g-3">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="col-6 col-md-4 col-lg-2"><div className="skeleton" style={{ aspectRatio: '4/3.3', borderRadius: 18 }} /></div>)}</div> : (
          <div className="row g-3">
            {data.cats.map((c) => (
              <div key={c._id} className="col-6 col-md-4 col-lg-2">
                <Link to={`/products?category=${c.slug}`} className="cat-tile">
                  <ProductImage src={c.image} alt={c.name} />
                  <div className="label"><strong>{c.name}</strong><span>{c.productCount} products</span></div>
                </Link>
              </div>
            ))}
          </div>
        )}
      </Section>

      <Section title="Trending products" subtitle="Highly rated picks from our featured collection" to="/products?featured=true&sort=rating">
        {loading ? <GridSkeleton n={4} cols="col-6 col-lg-3" /> : <div className="row g-3">{data.trending.slice(0, 4).map((p) => <div key={p._id} className="col-6 col-lg-3"><ProductCard p={p} /></div>)}</div>}
      </Section>

      <section className="container">
        <div className="row g-3">
          <div className="col-md-4"><div className="promo-card p1"><FiPercent className="ghost-ic" /><div><div className="small mb-1" style={{ opacity: .8 }}>Electronics</div><h3>Up to 40% off on audio &amp; wearables</h3></div><Link to="/products?category=electronics" className="btn btn-light align-self-start fw-semibold" style={{ color: 'var(--navy)' }}>Shop electronics</Link></div></div>
          <div className="col-md-4"><div className="promo-card p2"><FiStar className="ghost-ic" /><div><div className="small mb-1" style={{ opacity: .8 }}>Fashion</div><h3>New season styles, now from ₹599</h3></div><Link to="/products?category=fashion" className="btn btn-light align-self-start fw-semibold" style={{ color: 'var(--navy)' }}>Explore fashion</Link></div></div>
          <div className="col-md-4"><div className="promo-card p3"><FiAward className="ghost-ic" /><div><div className="small mb-1" style={{ opacity: .8 }}>Beauty</div><h3>Gift sets for every occasion</h3></div><Link to="/products?category=beauty" className="btn btn-light align-self-start fw-semibold" style={{ color: 'var(--navy)' }}>Browse beauty</Link></div></div>
        </div>
      </section>

      <Section title="Best sellers" subtitle="What everyone is buying right now" to="/products?sort=popularity">
        {loading ? <GridSkeleton n={4} cols="col-6 col-lg-3" /> : <div className="row g-3">{data.best.slice(0, 8).map((p) => <div key={p._id} className="col-6 col-lg-3"><ProductCard p={p} /></div>)}</div>}
      </Section>

      <Section title="Special offers" subtitle="Biggest discounts this week" to="/products?sort=discount">
        {loading ? <GridSkeleton n={4} cols="col-6 col-lg-3" /> : <div className="row g-3">{data.deals.map((p) => <div key={p._id} className="col-6 col-lg-3"><ProductCard p={p} /></div>)}</div>}
      </Section>

      <Section title="What shoppers say" subtitle="Sample testimonials for demonstration">
        <div className="row g-3">
          {testimonials.map((t) => (
            <div key={t.name} className="col-md-4">
              <div className="card-soft testimonial">
                <div className="stars mb-2">{'★★★★★'}</div>
                <p className="mb-3">“{t.text}”</p>
                <div className="d-flex align-items-center gap-2"><span className="avatar">{t.name[0]}</span><div><div className="fw-semibold">{t.name}</div><div className="small muted">{t.city}</div></div></div>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <section className="container pb-2">
        <div className="newsletter">
          <div className="row align-items-center g-3">
            <div className="col-lg-6"><h3 className="mb-1">Get deals before everyone else</h3><p className="mb-0" style={{ color: '#c9d7f7' }}>Join our newsletter for new arrivals and member-only offers.</p></div>
            <div className="col-lg-6">
              <form className="search-box" onSubmit={subscribe}>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email address" aria-label="Email address" />
                <button type="submit" disabled={sub}>{sub ? 'Joining…' : 'Subscribe'}</button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
