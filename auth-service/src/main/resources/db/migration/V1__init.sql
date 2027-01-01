CREATE TABLE IF NOT EXISTS users (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(255),
    address VARCHAR(255),
    role VARCHAR(50) NOT NULL,
    blocked BIT(1) NOT NULL DEFAULT 0,
    block_reason VARCHAR(500),
    token_version INT NOT NULL DEFAULT 0,
    created_at DATETIME(6),
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT uk_users_email UNIQUE (email)
);

CREATE INDEX idx_users_role_blocked ON users (role, blocked);
