import { useEffect, useState } from 'react';
import { NavLink, Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { FiGrid, FiBox, FiTag, FiShoppingBag, FiUsers, FiMenu, FiArrowLeft, FiShoppingCart, FiSun, FiMoon, FiLogOut } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const links = [
  { to: '/admin', label: 'Dashboard', icon: FiGrid, end: true },
  { to: '/admin/products', label: 'Products', icon: FiBox },
  { to: '/admin/categories', label: 'Categories', icon: FiTag },
  { to: '/admin/orders', label: 'Orders', icon: FiShoppingBag },
  { to: '/admin/customers', label: 'Customers', icon: FiUsers },
];

export default function AdminLayout() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  useEffect(() => setOpen(false), [pathname]);

  return (
    <div className="admin-shell">
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <Link to="/admin" className="brand"><span className="brand-mark"><FiShoppingCart size={19} /></span>Kartly Admin</Link>
        <nav className="flex-grow-1">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <l.icon size={18} /> {l.label}
            </NavLink>
          ))}
        </nav>
        <Link to="/" className="nav-item d-flex align-items-center gap-2 p-2 text-decoration-none" style={{ color: '#c0cff0' }}><FiArrowLeft /> Back to store</Link>
      </aside>
      <div className={`sidebar-scrim ${open ? 'open' : ''}`} onClick={() => setOpen(false)} />
      <div className="admin-main">
        <div className="admin-top">
          <button className="icon-btn d-lg-none" onClick={() => setOpen(true)} aria-label="Open menu"><FiMenu /></button>
          <div className="d-none d-lg-block fw-semibold">Welcome back, {user?.name?.split(' ')[0]}</div>
          <div className="d-flex align-items-center gap-2">
            <button className="icon-btn" onClick={toggle} aria-label="Toggle theme">{theme === 'light' ? <FiMoon /> : <FiSun />}</button>
            <button className="btn btn-ghost d-flex align-items-center gap-2" onClick={() => { logout(); navigate('/login'); }}><FiLogOut /> Log out</button>
          </div>
        </div>
        <div className="admin-body"><Outlet /></div>
      </div>
    </div>
  );
}
