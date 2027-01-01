CREATE TABLE IF NOT EXISTS payment_attempts (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    payment_id BIGINT NOT NULL,
    booking_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    amount DECIMAL(12, 2) NOT NULL,
    status VARCHAR(30) NOT NULL,
    payment_method VARCHAR(50) NOT NULL,
    transaction_ref VARCHAR(255),
    note VARCHAR(500),
    created_at DATETIME(6),
    CONSTRAINT fk_attempts_payment FOREIGN KEY (payment_id) REFERENCES payments (id)
);

CREATE INDEX idx_attempts_booking_created ON payment_attempts (booking_id, created_at);
CREATE INDEX idx_attempts_payment_id ON payment_attempts (payment_id);
