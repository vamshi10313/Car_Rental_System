CREATE TABLE IF NOT EXISTS brands (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    logo_url VARCHAR(500),
    country VARCHAR(100),
    CONSTRAINT uk_brands_name UNIQUE (name)
);

CREATE TABLE IF NOT EXISTS cities (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    state VARCHAR(100),
    country VARCHAR(100),
    active BIT(1) NOT NULL DEFAULT 1,
    created_at DATETIME(6),
    CONSTRAINT uk_cities_name UNIQUE (name)
);

CREATE INDEX idx_cities_active ON cities (active);

CREATE TABLE IF NOT EXISTS garages (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    owner_id BIGINT NOT NULL,
    owner_name VARCHAR(255),
    owner_email VARCHAR(255),
    name VARCHAR(255) NOT NULL,
    description VARCHAR(2000),
    address VARCHAR(255) NOT NULL,
    city VARCHAR(255) NOT NULL,
    state VARCHAR(255),
    pincode VARCHAR(255),
    latitude DOUBLE,
    longitude DOUBLE,
    phone VARCHAR(255),
    email VARCHAR(255),
    image_url VARCHAR(1000),
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    status_reason VARCHAR(500),
    owner_blocked BIT(1) NOT NULL DEFAULT 0,
    created_at DATETIME(6),
    version BIGINT NOT NULL DEFAULT 0
);

CREATE INDEX idx_garages_owner_id ON garages (owner_id);
CREATE INDEX idx_garages_status_blocked ON garages (status, owner_blocked);
CREATE INDEX idx_garages_city ON garages (city);

CREATE TABLE IF NOT EXISTS cars (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    brand_id BIGINT NOT NULL,
    garage_id BIGINT NOT NULL,
    registration_number VARCHAR(255),
    car_type VARCHAR(30),
    model_year INT,
    color VARCHAR(255),
    transmission VARCHAR(20) NOT NULL,
    fuel_type VARCHAR(20) NOT NULL,
    seating_capacity INT,
    price_per_day DECIMAL(12, 2) NOT NULL,
    description VARCHAR(2000),
    image_url VARCHAR(1000),
    available BIT(1) NOT NULL DEFAULT 1,
    removed_by_admin BIT(1) NOT NULL DEFAULT 0,
    moderation_reason VARCHAR(500),
    created_at DATETIME(6),
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT fk_cars_brand FOREIGN KEY (brand_id) REFERENCES brands (id),
    CONSTRAINT fk_cars_garage FOREIGN KEY (garage_id) REFERENCES garages (id)
);

CREATE INDEX idx_cars_garage_id ON cars (garage_id);
CREATE INDEX idx_cars_brand_id ON cars (brand_id);
CREATE INDEX idx_cars_listing_filter ON cars (available, removed_by_admin, garage_id);

CREATE TABLE IF NOT EXISTS favorites (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    car_id BIGINT NOT NULL,
    created_at DATETIME(6),
    CONSTRAINT uk_favorites_user_car UNIQUE (user_id, car_id),
    CONSTRAINT fk_favorites_car FOREIGN KEY (car_id) REFERENCES cars (id)
);

CREATE INDEX idx_favorites_user_id ON favorites (user_id);
CREATE INDEX idx_favorites_car_id ON favorites (car_id);
