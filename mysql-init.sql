CREATE DATABASE IF NOT EXISTS auth_db;
CREATE DATABASE IF NOT EXISTS fleet_db;
CREATE DATABASE IF NOT EXISTS booking_db;
CREATE DATABASE IF NOT EXISTS payment_db;

-- Least-privilege per-service MySQL users (change passwords in production!)
CREATE USER IF NOT EXISTS 'auth_svc'@'%' IDENTIFIED BY 'auth_dev_pass';
CREATE USER IF NOT EXISTS 'fleet_svc'@'%' IDENTIFIED BY 'fleet_dev_pass';
CREATE USER IF NOT EXISTS 'booking_svc'@'%' IDENTIFIED BY 'booking_dev_pass';
CREATE USER IF NOT EXISTS 'payment_svc'@'%' IDENTIFIED BY 'payment_dev_pass';

GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES, DROP ON auth_db.* TO 'auth_svc'@'%';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES, DROP ON fleet_db.* TO 'fleet_svc'@'%';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES, DROP ON booking_db.* TO 'booking_svc'@'%';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES, DROP ON payment_db.* TO 'payment_svc'@'%';

FLUSH PRIVILEGES;
