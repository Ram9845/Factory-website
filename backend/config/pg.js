// ===== PostgreSQL Connection =====
const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.PG_HOST || 'localhost',
  port: parseInt(process.env.PG_PORT) || 5432,
  database: process.env.PG_DATABASE || 'Pant_Manufacturing',
  user: process.env.PG_USER || 'postgres',
  password: process.env.PG_PASSWORD || '',
});

// Auto-create all tables on first connection
async function initPG() {
  try {
    await pool.query(`
      CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

      -- Users (auth)
      CREATE TABLE IF NOT EXISTS users (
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

      -- Addresses
      CREATE TABLE IF NOT EXISTS addresses (
        id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id         UUID REFERENCES users(id) ON DELETE CASCADE,
        street          VARCHAR(255) NOT NULL,
        city            VARCHAR(100) NOT NULL,
        states          VARCHAR(100) NOT NULL,
        pincode         VARCHAR(10) NOT NULL,
        country         VARCHAR(100) DEFAULT 'India'
      );

      -- Orders
      CREATE TABLE IF NOT EXISTS orders (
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

      ALTER TABLE orders ADD COLUMN IF NOT EXISTS order_source VARCHAR(20) DEFAULT 'online';
      ALTER TABLE orders ADD COLUMN IF NOT EXISTS notes TEXT DEFAULT '';

      -- Order Items
      CREATE TABLE IF NOT EXISTS order_items (
        id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        order_id        UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
        product_id      VARCHAR(50) NOT NULL,
        product_name    VARCHAR(200) NOT NULL,
        price           DECIMAL(10,2) NOT NULL,
        quantity        INT NOT NULL,
        image           VARCHAR(500) DEFAULT ''
      );

      -- Payments
      CREATE TABLE IF NOT EXISTS payments (
        id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        order_id        UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
        method          VARCHAR(50) NOT NULL,
        amount          DECIMAL(10,2) NOT NULL,
        status          VARCHAR(50) DEFAULT 'pending',
        transaction_id  VARCHAR(100) DEFAULT '',
        created_at      TIMESTAMP DEFAULT NOW()
      );

      -- Inquiries
      CREATE TABLE IF NOT EXISTS inquiries (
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
    `);
    console.log('PostgreSQL connected & all tables ready');
  } catch (err) {
    console.error('PostgreSQL connection failed:', err.message);
    // Don't crash — app can still work partially
  }
}

module.exports = { pool, initPG };

