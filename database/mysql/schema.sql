-- Optional MySQL reporting schema.
-- The backend creates these tables automatically when MYSQL_ENABLED=true, so running this file by hand is optional.
-- MongoDB remains the primary database; orders are mirrored here for SQL analytics.

CREATE DATABASE IF NOT EXISTS ecommerce_reporting CHARACTER SET utf8mb4;
USE ecommerce_reporting;

CREATE TABLE IF NOT EXISTS orders (
  id             VARCHAR(24) PRIMARY KEY,          -- MongoDB order _id
  order_number   VARCHAR(32)  NOT NULL,
  customer_name  VARCHAR(120),
  customer_email VARCHAR(160),
  subtotal       DECIMAL(12,2) NOT NULL,
  discount       DECIMAL(12,2) NOT NULL DEFAULT 0,
  shipping_cost  DECIMAL(12,2) NOT NULL DEFAULT 0,
  total_amount   DECIMAL(12,2) NOT NULL,
  payment_method VARCHAR(20),
  payment_status VARCHAR(20),
  order_status   VARCHAR(20),
  created_at     DATETIME NOT NULL,
  INDEX idx_created (created_at),
  INDEX idx_status (order_status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS order_items (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  order_id      VARCHAR(24) NOT NULL,
  product_id    VARCHAR(24),
  product_name  VARCHAR(200),
  category_name VARCHAR(80),
  unit_price    DECIMAL(12,2) NOT NULL,
  quantity      INT NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  INDEX idx_product (product_id)
) ENGINE=InnoDB;

-- Example analytics queries used by the admin dashboard
-- Monthly revenue
SELECT DATE_FORMAT(created_at,'%Y-%m') AS month, SUM(total_amount) AS revenue, COUNT(*) AS orders
FROM orders WHERE order_status <> 'Cancelled' GROUP BY month ORDER BY month;

-- Top 5 products by units sold
SELECT oi.product_name, SUM(oi.quantity) AS units, SUM(oi.quantity * oi.unit_price) AS revenue
FROM order_items oi JOIN orders o ON o.id = oi.order_id
WHERE o.order_status <> 'Cancelled'
GROUP BY oi.product_id, oi.product_name ORDER BY units DESC LIMIT 5;
