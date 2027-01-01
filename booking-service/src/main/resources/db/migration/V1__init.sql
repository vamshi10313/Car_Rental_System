CREATE TABLE IF NOT EXISTS bookings (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    user_name VARCHAR(255),
    user_email VARCHAR(255),
    user_phone VARCHAR(255),
    car_id BIGINT NOT NULL,
    car_name VARCHAR(255),
    brand_name VARCHAR(255),
    registration_number VARCHAR(255),
    car_image_url VARCHAR(1000),
    price_per_day DECIMAL(12, 2),
    garage_id BIGINT NOT NULL,
    owner_id BIGINT NOT NULL,
    garage_name VARCHAR(255),
    garage_city VARCHAR(255),
    garage_address VARCHAR(255),
    from_date DATE NOT NULL,
    to_date DATE NOT NULL,
    days INT NOT NULL,
    total_price DECIMAL(12, 2) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    payment_status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    pickup_location VARCHAR(255),
    return_location VARCHAR(255),
    notes VARCHAR(500),
    created_at DATETIME(6),
    version BIGINT NOT NULL DEFAULT 0
);

CREATE INDEX idx_bookings_user_created ON bookings (user_id, created_at);
CREATE INDEX idx_bookings_owner_status ON bookings (owner_id, status, payment_status);
CREATE INDEX idx_bookings_car_status_dates ON bookings (car_id, status, from_date, to_date);
CREATE INDEX idx_bookings_garage_status ON bookings (garage_id, status);
CREATE INDEX idx_bookings_status_created ON bookings (status, created_at);

CREATE TABLE IF NOT EXISTS complaints (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    booking_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    user_name VARCHAR(255),
    user_email VARCHAR(255),
    garage_id BIGINT NOT NULL,
    garage_name VARCHAR(255),
    subject VARCHAR(150) NOT NULL,
    description VARCHAR(2000) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'OPEN',
    admin_response VARCHAR(1000),
    resolved_by VARCHAR(255),
    created_at DATETIME(6),
    updated_at DATETIME(6)
);

CREATE INDEX idx_complaints_user_created ON complaints (user_id, created_at);
CREATE INDEX idx_complaints_booking_id ON complaints (booking_id);
CREATE INDEX idx_complaints_status_created ON complaints (status, created_at);

CREATE TABLE IF NOT EXISTS reviews (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    booking_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    user_name VARCHAR(255),
    car_id BIGINT NOT NULL,
    car_name VARCHAR(255),
    garage_id BIGINT NOT NULL,
    garage_name VARCHAR(255),
    rating INT NOT NULL,
    comment VARCHAR(1000) NOT NULL,
    hidden_by_admin BIT(1) NOT NULL DEFAULT 0,
    created_at DATETIME(6),
    CONSTRAINT uk_reviews_booking UNIQUE (booking_id)
);

CREATE INDEX idx_reviews_car_visible ON reviews (car_id, hidden_by_admin, created_at);
CREATE INDEX idx_reviews_user_id ON reviews (user_id);
