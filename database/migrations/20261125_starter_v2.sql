-- Compatibility for earlier MariaDB installations that enforced the v1 check.
ALTER TABLE citizen_starter_grants DROP CONSTRAINT IF EXISTS chk_starter_amount;
ALTER TABLE citizen_starter_grants ADD CONSTRAINT chk_starter_amount CHECK (coins_granted IN (1000,100000000));
