-- ============================================================
-- Pants Masters - PostgreSQL Database Schema
-- Database: Pant_Manufacturing
-- Handles: Users, Addresses, Orders, Payments, Inquiries
-- ============================================================

-- Run this to drop old tables first:
-- DROP TABLE IF EXISTS payments CASCADE;
-- DROP TABLE IF EXISTS order_items CASCADE;
-- DROP TABLE IF EXISTS orders CASCADE;
-- DROP TABLE IF EXISTS addresses CASCADE;
-- DROP TABLE IF EXISTS inquiries CASCADE;
-- DROP TABLE IF EXISTS users CASCADE;

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- 1. USERS (supports local + Google OAuth)
-- ============================================================
CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email           VARCHAR(255) UNIQUE,
    password_hash   VARCHAR(255),
    full_name       VARCHAR(100) NOT NULL,
    phone           VARCHAR(20) UNIQUE,
    role            VARCHAR(20) DEFAULT 'customer',
    google_id       VARCHAR(255) UNIQUE,
    auth_provider   VARCHAR(20) DEFAULT 'local',
    created_at      TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- 2. ADDRESSES
-- ============================================================
CREATE TABLE addresses (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID REFERENCES users(id) ON DELETE CASCADE,
    street          VARCHAR(255) NOT NULL,
    city            VARCHAR(100) NOT NULL,
    states          VARCHAR(100) NOT NULL,
    pincode         VARCHAR(10) NOT NULL,
    country         VARCHAR(100) DEFAULT 'India'
);

-- ============================================================
-- 3. ORDERS
-- ============================================================
CREATE TABLE orders (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID REFERENCES users(id) ON DELETE SET NULL,
    customer_name   VARCHAR(100) NOT NULL,
    customer_email  VARCHAR(255) NOT NULL,
    customer_phone  VARCHAR(20) DEFAULT '',
    address_street  VARCHAR(255) DEFAULT '',
    address_city    VARCHAR(100) DEFAULT '',
    address_states  VARCHAR(100) DEFAULT '',
    address_pincode VARCHAR(10) DEFAULT '',
    total_amount    DECIMAL(10,2) NOT NULL,
    order_status    VARCHAR(50) DEFAULT 'placed',
    order_source    VARCHAR(20) DEFAULT 'online',
    notes           TEXT DEFAULT '',
    created_at      TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- 4. ORDER ITEMS
-- ============================================================
CREATE TABLE order_items (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id        UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id      VARCHAR(50) NOT NULL,
    product_name    VARCHAR(200) NOT NULL,
    price           DECIMAL(10,2) NOT NULL,
    quantity        INT NOT NULL,
    image           VARCHAR(500) DEFAULT ''
);

-- ============================================================
-- 5. PAYMENTS
-- ============================================================
CREATE TABLE payments (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id        UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    method          VARCHAR(50) NOT NULL,
    amount          DECIMAL(10,2) NOT NULL,
    status          VARCHAR(50) DEFAULT 'pending',
    transaction_id  VARCHAR(100) DEFAULT '',
    created_at      TIMESTAMP DEFAULT NOW()
);

-- ============================================================
-- 6. INQUIRIES
-- ============================================================
CREATE TABLE inquiries (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name            VARCHAR(100) NOT NULL,
    email           VARCHAR(255) NOT NULL,
    phone           VARCHAR(20) DEFAULT '',
    subject         VARCHAR(255) DEFAULT '',
    message         TEXT NOT NULL,
    status          VARCHAR(20) DEFAULT 'new',
    created_at      TIMESTAMP DEFAULT NOW(),
    updated_at      TIMESTAMP DEFAULT NOW()
);
