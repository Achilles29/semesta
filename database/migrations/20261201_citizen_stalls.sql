CREATE TABLE IF NOT EXISTS citizen_stall_offers (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 seller_id BIGINT UNSIGNED NOT NULL,
 item VARCHAR(40) NOT NULL,
 price INT UNSIGNED NOT NULL,
 status ENUM('open','sold','withdrawn') NOT NULL DEFAULT 'open',
 buyer_id BIGINT UNSIGNED DEFAULT NULL,
 created_at DATETIME(6) NOT NULL,
 closed_at DATETIME(6) DEFAULT NULL,
 KEY stall_board (status,id),
 KEY seller_stock (seller_id,status,item),
 KEY seller_posts (seller_id,created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
