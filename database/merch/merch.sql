-- Merch module tables are intentionally isolated from the existing project schema.
CREATE TABLE IF NOT EXISTS merch_orders (
  order_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_email VARCHAR(150) NOT NULL,
  customer_name VARCHAR(120) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  delivery_address VARCHAR(500) NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  order_status VARCHAR(24) NOT NULL DEFAULT 'PLACED',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_merch_orders_user_date (user_email, created_at)
);
CREATE TABLE IF NOT EXISTS merch_order_items (
  item_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  order_id BIGINT UNSIGNED NOT NULL,
  product_id BIGINT UNSIGNED NOT NULL,
  product_title VARCHAR(180) NOT NULL,
  product_category VARCHAR(60) NOT NULL,
  quantity INT UNSIGNED NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  KEY idx_merch_items_order (order_id),
  CONSTRAINT fk_merch_items_order FOREIGN KEY (order_id) REFERENCES merch_orders(order_id) ON DELETE CASCADE
);
