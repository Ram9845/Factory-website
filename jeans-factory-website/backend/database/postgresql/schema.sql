-- ============================================================
-- Denim Masters - PostgreSQL Database Schema (SIMPLIFIED)
-- Handles fast transactions: Users, Orders, Payments
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- 1. USERS
-- ============================================================
CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email           VARCHAR(255) UNIQUE NOT NULL,
    password_hash   VARCHAR(255) NOT NULL,
    full_name       VARCHAR(100) NOT NULL,
    phone           VARCHAR(20),
    role            VARCHAR(20) DEFAULT 'customer',
    created_at      TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- 2. ADDRESSES
-- ============================================================
CREATE TABLE addresses (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    street          VARCHAR(255) NOT NULL,
    city            VARCHAR(100) NOT NULL,
    state           VARCHAR(100) NOT NULL,
    pincode         VARCHAR(10) NOT NULL,
    country         VARCHAR(100) DEFAULT 'India'
);

-- ============================================================
-- 3. ORDERS
-- ============================================================
CREATE TABLE orders (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    address_id      UUID REFERENCES addresses(id) ON DELETE SET NULL,
    total_amount    DECIMAL(10,2) NOT NULL,
    status          VARCHAR(50) DEFAULT 'Pending',
    created_at      TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- 4. ORDER ITEMS (References MongoDB Product ID as a string)
-- ============================================================
CREATE TABLE order_items (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id        UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id      VARCHAR(50) NOT NULL, -- MongoDB ObjectId stored as String
    product_name    VARCHAR(200) NOT NULL,
    quantity        INT NOT NULL,
    price           DECIMAL(10,2) NOT NULL
);

-- ============================================================
-- 5. PAYMENTS
-- ============================================================
CREATE TABLE payments (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id        UUID NOT NULL REFERENCES orders(id) ON DELETE RESTRICT,
    user_id         UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    method          VARCHAR(50) NOT NULL, -- UPI, Card, NetBanking
    amount          DECIMAL(10,2) NOT NULL,
    status          VARCHAR(50) DEFAULT 'Pending',
    transaction_id  VARCHAR(100),
    created_at      TIMESTAMP DEFAULT NOW()
);
