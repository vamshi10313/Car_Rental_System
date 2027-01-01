CREATE TABLE IF NOT EXISTS payments (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    booking_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    amount DECIMAL(12, 2) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    payment_method VARCHAR(50) NOT NULL DEFAULT 'SIMULATED_CARD',
    transaction_ref VARCHAR(255),
    refund_reason VARCHAR(500),
    created_at DATETIME(6),
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT uk_payments_booking UNIQUE (booking_id)
);

CREATE INDEX idx_payments_user_created ON payments (user_id, created_at);
CREATE INDEX idx_payments_status_created ON payments (status, created_at);
