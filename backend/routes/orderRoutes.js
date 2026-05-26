const express = require('express');
const router = express.Router();
const { pool } = require('../config/pg');

// POST /api/orders - Create order & process payment
router.post('/', async (req, res) => {
  const client = await pool.connect();
  try {
    const { customer, items, totalAmount, payment } = req.body;

    // Validate required fields
    if (!customer || !items || !items.length || !totalAmount || !payment) {
      return res.status(400).json({ message: 'Missing required order fields' });
    }

    // Simulate payment processing (in production, integrate Razorpay/Stripe here)
    const paymentResult = simulatePayment(payment);
    const finalStatus = paymentResult.success ? 'confirmed' : 'placed';

    // Use a transaction to insert order + items + payment atomically
    await client.query('BEGIN');

    // 1. Insert order
    const orderResult = await client.query(
      `INSERT INTO orders (customer_name, customer_email, customer_phone, 
        address_street, address_city, address_states, address_pincode,
        total_amount, order_status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING id, order_status, created_at`,
      [
        customer.name,
        customer.email,
        customer.phone || '',
        customer.address?.street || '',
        customer.address?.city || '',
        customer.address?.state || '',
        customer.address?.pincode || '',
        totalAmount,
        finalStatus,
      ]
    );
    const order = orderResult.rows[0];

    // 2. Insert order items
    for (const item of items) {
      await client.query(
        `INSERT INTO order_items (order_id, product_id, product_name, price, quantity, image)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [order.id, item.productId, item.name, item.price, item.quantity, item.image || '']
      );
    }

    // 3. Insert payment record
    await client.query(
      `INSERT INTO payments (order_id, method, amount, status, transaction_id)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        order.id,
        payment.method,
        totalAmount,
        paymentResult.success ? 'completed' : 'failed',
        paymentResult.transactionId,
      ]
    );

    await client.query('COMMIT');

    if (paymentResult.success) {
      res.status(201).json({
        message: 'Order placed successfully!',
        orderId: order.id,
        transactionId: paymentResult.transactionId,
        status: 'completed',
      });
    } else {
      res.status(402).json({
        message: 'Payment failed. Please try again.',
        orderId: order.id,
        status: 'failed',
      });
    }
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Order error:', err);
    res.status(500).json({ message: err.message });
  } finally {
    client.release();
  }
});

// GET /api/orders/:id - Get order status
router.get('/:id', async (req, res) => {
  try {
    // Fetch order
    const orderResult = await pool.query('SELECT * FROM orders WHERE id = $1', [req.params.id]);
    if (orderResult.rows.length === 0) {
      return res.status(404).json({ message: 'Order not found' });
    }
    const order = orderResult.rows[0];

    // Fetch items
    const itemsResult = await pool.query('SELECT * FROM order_items WHERE order_id = $1', [order.id]);

    // Fetch payment
    const paymentResult = await pool.query('SELECT * FROM payments WHERE order_id = $1', [order.id]);

    res.json({
      _id: order.id,
      customer: {
        name: order.customer_name,
        email: order.customer_email,
        phone: order.customer_phone,
        address: {
          street: order.address_street,
          city: order.address_city,
          state: order.address_states,
          pincode: order.address_pincode,
        },
      },
      items: itemsResult.rows.map((item) => ({
        productId: item.product_id,
        name: item.product_name,
        price: parseFloat(item.price),
        quantity: item.quantity,
        image: item.image,
      })),
      totalAmount: parseFloat(order.total_amount),
      payment: paymentResult.rows[0]
        ? {
            method: paymentResult.rows[0].method,
            status: paymentResult.rows[0].status,
            transactionId: paymentResult.rows[0].transaction_id,
          }
        : null,
      orderStatus: order.order_status,
      createdAt: order.created_at,
    });
  } catch (err) {
    console.error('Get order error:', err);
    res.status(500).json({ message: err.message });
  }
});

// Simulated payment processor
function simulatePayment(payment) {
  // Generate a realistic transaction ID
  const prefix = payment.method === 'upi' ? 'UPI' : payment.method === 'card' ? 'TXN' : 'NB';
  const transactionId = `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

  // Simulate 95% success rate
  const success = Math.random() < 0.95;

  return { success, transactionId };
}

module.exports = router;
