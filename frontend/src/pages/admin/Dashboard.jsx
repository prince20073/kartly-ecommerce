import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiDollarSign, FiShoppingBag, FiBox, FiUsers, FiDatabase } from 'react-icons/fi';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, BarChart, Bar, Legend } from 'recharts';
import api, { errMsg } from '../../services/api';
import { Spinner } from '../../components/Skeletons';
import ProductImage from '../../components/ProductImage';
import { money, dateFmt, STATUS_COLOR } from '../../utils/format';

const PIE = { Pending: '#f5a524', Processing: '#38bdf8', Shipped: '#2563eb', Delivered: '#12a150', Cancelled: '#dc2626' };
const compact = (n) => (n >= 100000 ? `₹${(n / 100000).toFixed(1)}L` : n >= 1000 ? `₹${(n / 1000).toFixed(0)}k` : `₹${n}`);

export default function Dashboard() {
  const [d, setD] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/admin/dashboard').then((r) => setD(r.data)).catch((e) => setError(errMsg(e))); }, []);

  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!d) return <Spinner />;

  const stats = [
    ['Total revenue', money(d.stats.revenue), FiDollarSign, 'ic-green'],
    ['Total orders', d.stats.orders, FiShoppingBag, 'ic-blue'],
    ['Total products', d.stats.products, FiBox, 'ic-amber'],
    ['Customers', d.stats.customers, FiUsers, 'ic-violet'],
  ];
  const tip = { contentStyle: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, color: 'var(--text)' } };

  return (
    <>
      <div className="mb-4"><h3 className="mb-1">Dashboard</h3><div className="muted">Store performance at a glance</div></div>
      <div className="row g-3 mb-4">
        {stats.map(([l, v, I, c]) => (
          <div className="col-sm-6 col-xl-3" key={l}><div className="card-soft stat-card"><span className={`ic ${c}`}><I /></span><div><div className="muted small">{l}</div><div className="val">{v}</div></div></div></div>
        ))}
      </div>

      <div className="row g-3 mb-4">
        <div className="col-xl-8">
          <div className="card-soft p-3 h-100">
            <h5 className="mb-3">Monthly revenue</h5>
            <div style={{ height: 300 }}>
              <ResponsiveContainer>
                <AreaChart data={d.monthlyRevenue} margin={{ left: 0, right: 10, top: 5 }}>
                  <defs><linearGradient id="rev" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2563eb" stopOpacity={0.35} /><stop offset="100%" stopColor="#2563eb" stopOpacity={0} /></linearGradient></defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="month" stroke="var(--muted)" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--muted)" fontSize={12} tickFormatter={compact} tickLine={false} axisLine={false} width={55} />
                  <Tooltip {...tip} formatter={(v) => [money(v), 'Revenue']} />
                  <Area type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={3} fill="url(#rev)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
        <div className="col-xl-4">
          <div className="card-soft p-3 h-100">
            <h5 className="mb-3">Order statistics</h5>
            <div style={{ height: 300 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={d.orderStats} dataKey="count" nameKey="status" innerRadius={60} outerRadius={95} paddingAngle={3}>
                    {d.orderStats.map((s) => <Cell key={s.status} fill={PIE[s.status] || '#94a3b8'} />)}
                  </Pie>
                  <Tooltip {...tip} />
                  <Legend iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-xl-6">
          <div className="card-soft p-3 h-100">
            <h5 className="mb-3">Sales overview by category</h5>
            <div style={{ height: 280 }}>
              <ResponsiveContainer>
                <BarChart data={d.categorySales} margin={{ left: 0, right: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="category" stroke="var(--muted)" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--muted)" fontSize={12} tickFormatter={compact} tickLine={false} axisLine={false} width={55} />
                  <Tooltip {...tip} formatter={(v) => [money(v), 'Sales']} cursor={{ fill: 'var(--surface-2)' }} />
                  <Bar dataKey="revenue" fill="#1d4ed8" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
        <div className="col-xl-6">
          <div className="card-soft p-3 h-100">
            <h5 className="mb-3">Orders per month</h5>
            <div style={{ height: 280 }}>
              <ResponsiveContainer>
                <BarChart data={d.monthlyRevenue} margin={{ left: 0, right: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="month" stroke="var(--muted)" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--muted)" fontSize={12} allowDecimals={false} tickLine={false} axisLine={false} width={35} />
                  <Tooltip {...tip} formatter={(v) => [v, 'Orders']} cursor={{ fill: 'var(--surface-2)' }} />
                  <Bar dataKey="orders" fill="#60a5fa" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-xl-8">
          <div className="card-soft p-3">
            <div className="d-flex justify-content-between align-items-center mb-2"><h5 className="mb-0">Recent orders</h5><Link to="/admin/orders" className="small fw-semibold">View all</Link></div>
            <div className="table-responsive">
              <table className="table mb-0">
                <thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th></tr></thead>
                <tbody>{d.recentOrders.map((o) => (
                  <tr key={o._id}><td className="fw-semibold">{o.orderNumber}</td><td>{o.user?.name || o.shippingAddress.fullName}</td><td>{dateFmt(o.createdAt)}</td><td>{money(o.totalAmount)}</td><td><span className={`badge text-bg-${STATUS_COLOR[o.orderStatus]}`}>{o.orderStatus}</span></td></tr>
                ))}</tbody>
              </table>
            </div>
          </div>
        </div>
        <div className="col-xl-4">
          <div className="card-soft p-3 mb-3">
            <h5 className="mb-3">Low stock alerts</h5>
            {d.lowStock.length === 0 ? <div className="muted small">All products are well stocked.</div> : d.lowStock.map((p) => (
              <div key={p._id} className="d-flex align-items-center gap-2 mb-2"><ProductImage src={p.image} alt={p.name} className="thumb" /><div className="flex-grow-1 small text-truncate">{p.name}</div><span className="badge text-bg-warning">{p.stock} left</span></div>
            ))}
          </div>
          <div className="card-soft p-3">
            <h5 className="mb-3">Top sellers</h5>
            {d.topProducts.map((p) => (
              <div key={p._id} className="d-flex align-items-center gap-2 mb-2"><ProductImage src={p.image} alt={p.name} className="thumb" /><div className="flex-grow-1 small text-truncate">{p.name}</div><span className="small muted">{p.sold} sold</span></div>
            ))}
          </div>
        </div>
      </div>

      <div className="card-soft p-3">
        <div className="d-flex align-items-center gap-2 mb-2"><FiDatabase /><h5 className="mb-0">MySQL reporting module</h5>
          <span className={`badge ${d.mysql?.connected ? 'text-bg-success' : 'text-bg-secondary'}`}>{d.mysql?.connected ? 'Connected' : d.mysql?.enabled ? 'Unreachable' : 'Not enabled'}</span></div>
        {d.mysql?.connected ? (
          <div className="row g-3 mt-1">
            <div className="col-lg-6">
              <div className="small muted mb-1">Top products (SQL: JOIN + GROUP BY on order_items)</div>
              <table className="table table-sm mb-0"><thead><tr><th>Product</th><th>Units</th><th>Revenue</th></tr></thead><tbody>
                {d.mysql.topProducts.map((p) => <tr key={p.name}><td>{p.name}</td><td>{p.units}</td><td>{money(p.revenue)}</td></tr>)}
              </tbody></table>
            </div>
            <div className="col-lg-6">
              <div className="small muted mb-1">Revenue by payment method (SQL)</div>
              <table className="table table-sm mb-0"><thead><tr><th>Method</th><th>Orders</th><th>Revenue</th></tr></thead><tbody>
                {d.mysql.paymentSplit.map((p) => <tr key={p.method}><td>{p.method}</td><td>{p.orders}</td><td>{money(p.revenue)}</td></tr>)}
              </tbody></table>
            </div>
          </div>
        ) : (
          <p className="muted small mb-0">Optional module. MongoDB is the primary database. Set <code>MYSQL_ENABLED=true</code> in <code>backend/.env</code> and restart the backend to mirror orders into MySQL tables and see SQL analytics here. See the README for setup.</p>
        )}
      </div>
    </>
  );
}
