CREATE TABLE IF NOT EXISTS citizen_residences (
 citizen_id BIGINT UNSIGNED PRIMARY KEY,
 unit_no SMALLINT UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
INSERT IGNORE INTO citizen_residences (citizen_id, unit_no)
 SELECT owner_id, MIN(unit_no) FROM citizen_flats WHERE owner_id IS NOT NULL GROUP BY owner_id;
