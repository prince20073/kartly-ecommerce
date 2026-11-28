/**
 * OPTIONAL MySQL reporting module.
 * MongoDB stays the primary database. When MYSQL_ENABLED=true, every order is mirrored into
 * relational tables (orders, order_items) so SQL can be used for analytics (GROUP BY, JOIN, SUM...).
 * If MySQL is off or unreachable the app keeps working normally.
 */
let pool = null;

const enabled = () => process.env.MYSQL_ENABLED === 'true';
const isReady = () => !!pool;

async function initMySQL() {
  if (!enabled()) {
    console.log('MySQL reporting module: disabled (set MYSQL_ENABLED=true to enable)');
    return false;
  }
  try {
    const mysql = require('mysql2/promise');
    const cfg = {
      host: process.env.MYSQL_HOST || '127.0.0.1',
      port: Number(process.env.MYSQL_PORT || 3306),
      user: process.env.MYSQL_USER || 'root',
      password: process.env.MYSQL_PASSWORD || '',
    };
    const dbName = (process.env.MYSQL_DATABASE || 'ecommerce_reporting').replace(/[^a-zA-Z0-9_]/g, '');
    const boot = await mysql.createConnection(cfg);
    await boot.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4`);
    await boot.end();

    pool = mysql.createPool({ ...cfg, database: dbName, waitForConnections: true, connectionLimit: 5 });
    await pool.query(`CREATE TABLE IF NOT EXISTS orders (
      id VARCHAR(24) PRIMARY KEY,
      order_number VARCHAR(32) NOT NULL,
      customer_name VARCHAR(120),
      customer_email VARCHAR(160),
      subtotal DECIMAL(12,2) NOT NULL,
      discount DECIMAL(12,2) NOT NULL DEFAULT 0,
      shipping_cost DECIMAL(12,2) NOT NULL DEFAULT 0,
      total_amount DECIMAL(12,2) NOT NULL,
      payment_method VARCHAR(20),
      payment_status VARCHAR(20),
      order_status VARCHAR(20),
      created_at DATETIME NOT NULL,
      INDEX idx_created (created_at),
      INDEX idx_status (order_status)
    ) ENGINE=InnoDB`);
    await pool.query(`CREATE TABLE IF NOT EXISTS order_items (
      id INT AUTO_INCREMENT PRIMARY KEY,
      order_id VARCHAR(24) NOT NULL,
      product_id VARCHAR(24),
      product_name VARCHAR(200),
      category_name VARCHAR(80),
      unit_price DECIMAL(12,2) NOT NULL,
      quantity INT NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      INDEX idx_product (product_id)
    ) ENGINE=InnoDB`);
    console.log(`MySQL reporting module: connected to "${dbName}"`);
    return true;
  } catch (e) {
    console.warn('MySQL reporting module: could not connect, continuing without it ->', e.message);
    pool = null;
    return false;
  }
}

async function syncOrder(orderOrId) {
  if (!pool) return;
  try {
    const Order = require('../models/Order');
    const id = orderOrId._id || orderOrId;
    const o = await Order.findById(id)
      .populate('user', 'name email')
      .populate({ path: 'products.product', select: 'category', populate: { path: 'category', select: 'name' } });
    if (!o) return;
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.query('DELETE FROM orders WHERE id = ?', [String(o._id)]);
      await conn.query(
        `INSERT INTO orders (id, order_number, customer_name, customer_email, subtotal, discount, shipping_cost,
          total_amount, payment_method, payment_status, order_status, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
        [String(o._id), o.orderNumber, o.user?.name || o.shippingAddress.fullName, o.user?.email || o.shippingAddress.email,
          o.subtotal, o.discount, o.shippingCost, o.totalAmount, o.paymentMethod, o.paymentStatus, o.orderStatus, o.createdAt]
      );
      for (const it of o.products) {
        await conn.query(
          `INSERT INTO order_items (order_id, product_id, product_name, category_name, unit_price, quantity) VALUES (?,?,?,?,?,?)`,
          [String(o._id), it.product ? String(it.product._id) : null, it.name, it.product?.category?.name || 'Uncategorised', it.price, it.quantity]
        );
      }
      await conn.commit();
    } catch (e) {
      await conn.rollback();
      throw e;
    } finally {
      conn.release();
    }
  } catch (e) {
    console.warn('MySQL sync failed:', e.message);
  }
}

async function syncAll() {
  if (!pool) return 0;
  const Order = require('../models/Order');
  const ids = await Order.find().select('_id');
  for (const o of ids) await syncOrder(o._id);
  return ids.length;
}

async function isEmpty() {
  if (!pool) return false;
  const [rows] = await pool.query('SELECT COUNT(*) AS c FROM orders');
  return rows[0].c === 0;
}

async function getAnalytics() {
  if (!pool) return { enabled: enabled(), connected: false };
  try {
    const num = (rows, keys) => rows.map((r) => { const o = { ...r }; keys.forEach((k) => (o[k] = Number(o[k]))); return o; });
    const [monthly] = await pool.query(`SELECT DATE_FORMAT(created_at,'%Y-%m') AS month, SUM(total_amount) AS revenue, COUNT(*) AS orders
      FROM orders WHERE order_status <> 'Cancelled' GROUP BY month ORDER BY month DESC LIMIT 6`);
    const [top] = await pool.query(`SELECT oi.product_name AS name, SUM(oi.quantity) AS units, SUM(oi.quantity * oi.unit_price) AS revenue
      FROM order_items oi JOIN orders o ON o.id = oi.order_id WHERE o.order_status <> 'Cancelled'
      GROUP BY oi.product_id, oi.product_name ORDER BY units DESC LIMIT 5`);
    const [cats] = await pool.query(`SELECT oi.category_name AS category, SUM(oi.quantity * oi.unit_price) AS revenue
      FROM order_items oi JOIN orders o ON o.id = oi.order_id WHERE o.order_status <> 'Cancelled'
      GROUP BY oi.category_name ORDER BY revenue DESC`);
    const [pay] = await pool.query(`SELECT payment_method AS method, COUNT(*) AS orders, SUM(total_amount) AS revenue
      FROM orders WHERE order_status <> 'Cancelled' GROUP BY payment_method`);
    return {
      enabled: true,
      connected: true,
      monthlyRevenue: num(monthly, ['revenue', 'orders']).reverse(),
      topProducts: num(top, ['units', 'revenue']),
      revenueByCategory: num(cats, ['revenue']),
      paymentSplit: num(pay, ['orders', 'revenue']),
    };
  } catch (e) {
    return { enabled: true, connected: false, error: e.message };
  }
}

module.exports = { initMySQL, syncOrder, syncAll, isEmpty, getAnalytics, isReady, enabled };
