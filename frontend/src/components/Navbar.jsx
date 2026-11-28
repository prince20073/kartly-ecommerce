import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { FiSearch, FiShoppingCart, FiHeart, FiUser, FiMenu, FiX, FiSun, FiMoon, FiLogOut, FiPackage, FiGrid, FiTruck } from 'react-icons/fi';
import api from '../services/api';
import ProductImage from './ProductImage';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { money } from '../utils/format';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { count } = useCart();
  const { ids } = useWishlist();
  const { theme, toggle } = useTheme();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();

  const [q, setQ] = useState('');
  const [suggest, setSuggest] = useState([]);
  const [showSuggest, setShowSuggest] = useState(false);
  const [menu, setMenu] = useState(false);
  const [userMenu, setUserMenu] = useState(false);
  const [cats, setCats] = useState([]);
  const box = useRef(null);
  const userBox = useRef(null);

  useEffect(() => { api.get('/categories').then((r) => setCats(r.data.categories)).catch(() => {}); }, []);
  useEffect(() => { setMenu(false); setUserMenu(false); setShowSuggest(false); }, [location.pathname, location.search]);
  useEffect(() => { if (location.pathname === '/products') setQ(params.get('search') || ''); }, [location.pathname, params]);

  useEffect(() => {
    if (q.trim().length < 2) { setSuggest([]); return; }
    const t = setTimeout(() => {
      api.get('/products', { params: { search: q.trim(), limit: 5, sort: 'popularity' } })
        .then((r) => setSuggest(r.data.products)).catch(() => setSuggest([]));
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    const close = (e) => {
      if (box.current && !box.current.contains(e.target)) setShowSuggest(false);
      if (userBox.current && !userBox.current.contains(e.target)) setUserMenu(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const submit = (e) => {
    e.preventDefault();
    setShowSuggest(false);
    navigate(`/products${q.trim() ? `?search=${encodeURIComponent(q.trim())}` : ''}`);
  };

  const doLogout = () => { logout(); toast.info('You have been logged out'); navigate('/'); };
  const activeCat = params.get('category');

  return (
    <>
      <div className="top-strip d-none d-md-block">
        <div className="container d-flex justify-content-between">
          <span className="d-inline-flex align-items-center gap-2"><FiTruck /> Free delivery on orders above ₹999</span>
          <span>Demo store: orders and payments are simulated</span>
        </div>
      </div>
      <header className="site-nav">
        <div className="container py-3 d-flex align-items-center gap-3">
          <button className="icon-btn d-lg-none" onClick={() => setMenu((m) => !m)} aria-label="Menu">{menu ? <FiX /> : <FiMenu />}</button>
          <Link to="/" className="brand"><span className="brand-mark"><FiShoppingCart size={19} /></span><span className="d-none d-sm-inline">Kartly</span></Link>

          <div className="search-wrap d-none d-md-block ms-lg-3" ref={box}>
            <form className="search-box" onSubmit={submit} role="search">
              <input value={q} onChange={(e) => { setQ(e.target.value); setShowSuggest(true); }} onFocus={() => setShowSuggest(true)} placeholder="Search for headphones, sneakers, sofas…" aria-label="Search products" />
              <button type="submit" aria-label="Search"><FiSearch size={18} /></button>
            </form>
            {showSuggest && suggest.length > 0 && (
              <div className="suggest">
                {suggest.map((p) => (
                  <Link key={p._id} to={`/products/${p._id}`}>
                    <ProductImage src={p.image} alt={p.name} />
                    <div className="flex-grow-1 text-truncate"><div className="fw-semibold text-truncate">{p.name}</div><div className="small muted">{p.category?.name}</div></div>
                    <strong>{money(p.price)}</strong>
                  </Link>
                ))}
                <Link to={`/products?search=${encodeURIComponent(q)}`} className="justify-content-center text-primary fw-semibold">See all results</Link>
              </div>
            )}
          </div>

          <div className="ms-auto d-flex align-items-center gap-2">
            <button className="icon-btn" onClick={toggle} aria-label="Toggle dark mode" title="Toggle theme">{theme === 'light' ? <FiMoon /> : <FiSun />}</button>
            <Link to="/wishlist" className="icon-btn d-none d-sm-inline-grid" aria-label="Wishlist"><FiHeart />{ids.length > 0 && <span className="count-badge">{ids.length}</span>}</Link>
            <Link to="/cart" className="icon-btn" aria-label="Cart"><FiShoppingCart />{count > 0 && <span className="count-badge">{count}</span>}</Link>
            {user ? (
              <div className="position-relative" ref={userBox}>
                <button className="icon-btn" onClick={() => setUserMenu((m) => !m)} aria-label="Account"><FiUser /></button>
                {userMenu && (
                  <div className="dropdown-menu-custom">
                    <div className="px-3 py-2 border-bottom mb-1"><div className="fw-semibold text-truncate">{user.name}</div><div className="small muted text-truncate">{user.email}</div></div>
                    {isAdmin && <Link to="/admin"><FiGrid /> Admin dashboard</Link>}
                    <Link to="/account"><FiUser /> My profile</Link>
                    <Link to="/account?tab=orders"><FiPackage /> My orders</Link>
                    <Link to="/wishlist"><FiHeart /> Wishlist</Link>
                    <button onClick={doLogout}><FiLogOut /> Log out</button>
                  </div>
                )}
              </div>
            ) : (
              <div className="d-none d-sm-flex gap-2 ms-1">
                <Link to="/login" className="btn btn-ghost">Log in</Link>
                <Link to="/register" className="btn btn-brand">Register</Link>
              </div>
            )}
          </div>
        </div>

        <div className="container d-md-none pb-3">
          <form className="search-box" onSubmit={submit} role="search">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products…" aria-label="Search products" />
            <button type="submit" aria-label="Search"><FiSearch size={18} /></button>
          </form>
        </div>

        <nav className="cat-nav d-none d-lg-block" aria-label="Categories">
          <div className="container inner">
            <NavLink to="/products" end className={() => (location.pathname === '/products' && !activeCat ? 'active' : '')}>All products</NavLink>
            {cats.map((c) => (
              <Link key={c._id} to={`/products?category=${c.slug}`} className={activeCat === c.slug ? 'active' : ''}>{c.name}</Link>
            ))}
            <Link to="/products?sort=discount" className="ms-auto text-primary fw-semibold">Top deals</Link>
          </div>
        </nav>

        {menu && (
          <div className="mobile-menu d-lg-none">
            <div className="container">
              <Link to="/products">All products</Link>
              {cats.map((c) => <Link key={c._id} to={`/products?category=${c.slug}`}>{c.name}</Link>)}
              <Link to="/products?sort=discount">Top deals</Link>
              <Link to="/wishlist">Wishlist</Link>
              {!user && (
                <div className="d-flex gap-2 mt-2">
                  <Link to="/login" className="btn btn-ghost flex-fill">Log in</Link>
                  <Link to="/register" className="btn btn-brand flex-fill">Register</Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
}
