CREATE TABLE IF NOT EXISTS citizen_market_orders (
  citizen_id BIGINT UNSIGNED NOT NULL,
  order_key VARCHAR(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  accepted_at DATETIME(6) NOT NULL,
  collected_at DATETIME(6) DEFAULT NULL,
  delivered_at DATETIME(6) DEFAULT NULL,
  reward INT UNSIGNED NOT NULL,
  PRIMARY KEY (citizen_id,order_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
