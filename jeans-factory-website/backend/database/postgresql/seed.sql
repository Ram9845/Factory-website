-- ============================================================
-- PostgreSQL Seed Data (SIMPLIFIED)
-- ============================================================

INSERT INTO users (id, email, password_hash, full_name, phone, role) VALUES
('a0000000-0000-0000-0000-000000000001', 'admin@denimmasters.com', 'hashed_pass_here', 'Raman Admin', '+91 98765 00001', 'admin'),
('a0000000-0000-0000-0000-000000000002', 'customer@example.com', 'hashed_pass_here', 'Rahul Customer', '+91 98765 00002', 'customer');

INSERT INTO addresses (id, user_id, street, city, state, pincode) VALUES
('b0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000002', '42 MG Road', 'Delhi', 'Delhi', '110001');

INSERT INTO orders (id, user_id, address_id, total_amount, status) VALUES
('c0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000001', 2400.00, 'Delivered');

-- Note: product_id refers to the MongoDB ObjectId of the product
INSERT INTO order_items (order_id, product_id, product_name, quantity, price) VALUES
('c0000000-0000-0000-0000-000000000001', '64fc2e2f8d3a9b1c2e4f5a60', 'Classic Indigo Straight', 2, 1200.00);

INSERT INTO payments (order_id, user_id, method, amount, status, transaction_id) VALUES
('c0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000002', 'UPI', 2400.00, 'Completed', 'TXN123456789');
