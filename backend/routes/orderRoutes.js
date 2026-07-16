const express = require('express');
const router = express.Router();
const { pool } = require('../config/pg');

// GET /api/orders - Get all orders (online + offline)
router.get('/', async (req, res) => {
  try {
    const ordersResult = await pool.query('SELECT * FROM orders ORDER BY created_at DESC');
    const orders = ordersResult.rows;

    // Fetch items & payments for each order
    const fullOrders = await Promise.all(
      orders.map(async (order) => {
        const itemsRes = await pool.query('SELECT * FROM order_items WHERE order_id = $1', [order.id]);
        const payRes = await pool.query('SELECT * FROM payments WHERE order_id = $1', [order.id]);
        return {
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
          items: itemsRes.rows.map((item) => ({
            productId: item.product_id,
            name: item.product_name,
            price: parseFloat(item.price),
            quantity: item.quantity,
            image: item.image,
          })),
          totalAmount: parseFloat(order.total_amount),
          payment: payRes.rows[0]
            ? {
                method: payRes.rows[0].method,
                status: payRes.rows[0].status,
                transactionId: payRes.rows[0].transaction_id,
              }
            : { method: 'COD', status: 'unpaid', transactionId: '' },
          orderStatus: order.order_status,
          orderSource: order.order_source || 'online',
          notes: order.notes || '',
          createdAt: order.created_at,
        };
      })
    );

    res.json(fullOrders);
  } catch (err) {
    console.error('Get all orders error:', err);
    res.status(500).json({ message: err.message });
  }
});

// POST /api/orders - Create order & process payment (supports online + offline)
router.post('/', async (req, res) => {
  const client = await pool.connect();
  try {
    const { customer, items, totalAmount, payment, orderSource = 'online', orderStatus, notes = '' } = req.body;

    // Validate required fields
    if (!customer || !items || !items.length || totalAmount === undefined || !payment) {
      return res.status(400).json({ message: 'Missing required order fields' });
    }

    let finalStatus = orderStatus;
    let payStatus = payment.status;
    let txnId = payment.transactionId || '';

    // If online order without explicit status, simulate payment
    if (orderSource === 'online' && !orderStatus) {
      const paymentResult = simulatePayment(payment);
      finalStatus = paymentResult.success ? 'confirmed' : 'placed';
      payStatus = paymentResult.success ? 'completed' : 'failed';
      txnId = paymentResult.transactionId;
    } else {
      finalStatus = finalStatus || 'placed';
      payStatus = payStatus || (payment.method === 'COD' ? 'unpaid' : 'completed');
      txnId = txnId || `OFFLINE_${Date.now()}`;
    }

    await client.query('BEGIN');

    // 1. Insert order
    const orderResult = await client.query(
      `INSERT INTO orders (customer_name, customer_email, customer_phone, 
        address_street, address_city, address_states, address_pincode,
        total_amount, order_status, order_source, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING id, order_status, order_source, notes, created_at`,
      [
        customer.name,
        customer.email || `${customer.phone || 'offline'}@wholesale.dm`,
        customer.phone || '',
        customer.address?.street || '',
        customer.address?.city || '',
        customer.address?.state || '',
        customer.address?.pincode || '',
        totalAmount,
        finalStatus,
        orderSource,
        notes,
      ]
    );
    const order = orderResult.rows[0];

    // 2. Insert order items
    for (const item of items) {
      await client.query(
        `INSERT INTO order_items (order_id, product_id, product_name, price, quantity, image)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [order.id, item.productId || 'SKU_GEN', item.name, parseFloat(item.price) || 0, item.quantity, item.image || '']
      );
    }

    // 3. Insert payment record
    await client.query(
      `INSERT INTO payments (order_id, method, amount, status, transaction_id)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        order.id,
        payment.method || 'COD',
        totalAmount,
        payStatus,
        txnId,
      ]
    );

    await client.query('COMMIT');

    res.status(201).json({
      message: 'Order created successfully!',
      orderId: order.id,
      transactionId: txnId,
      status: finalStatus,
      orderSource: order.order_source,
    });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Order error:', err);
    res.status(500).json({ message: err.message });
  } finally {
    client.release();
  }
});

// PATCH /api/orders/:id - Update order status, payment status/method, and notes
router.patch('/:id', async (req, res) => {
  try {
    const { orderStatus, paymentStatus, paymentMethod, notes } = req.body;

    if (orderStatus !== undefined) {
      await pool.query('UPDATE orders SET order_status = $1 WHERE id = $2', [orderStatus, req.params.id]);
    }
    if (notes !== undefined) {
      await pool.query('UPDATE orders SET notes = $1 WHERE id = $2', [notes, req.params.id]);
    }
    if (paymentStatus !== undefined || paymentMethod !== undefined) {
      const payCheck = await pool.query('SELECT * FROM payments WHERE order_id = $1', [req.params.id]);
      if (payCheck.rows.length > 0) {
        if (paymentStatus !== undefined) {
          await pool.query('UPDATE payments SET status = $1 WHERE order_id = $2', [paymentStatus, req.params.id]);
        }
        if (paymentMethod !== undefined) {
          await pool.query('UPDATE payments SET method = $1 WHERE order_id = $2', [paymentMethod, req.params.id]);
        }
      } else {
        await pool.query(
          `INSERT INTO payments (order_id, method, amount, status, transaction_id)
           VALUES ($1, $2, (SELECT total_amount FROM orders WHERE id = $1), $3, $4)`,
          [req.params.id, paymentMethod || 'COD', paymentStatus || 'unpaid', `UPD_${Date.now()}`]
        );
      }
    }

    res.json({ message: 'Order updated successfully' });
  } catch (err) {
    console.error('Update order error:', err);
    res.status(500).json({ message: err.message });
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

// DELETE /api/orders/:id - Delete an order
router.delete('/:id', async (req, res) => {
  try {
    const orderId = req.params.id;
    await pool.query('DELETE FROM order_items WHERE order_id = $1', [orderId]);
    await pool.query('DELETE FROM payments WHERE order_id = $1', [orderId]);
    await pool.query('DELETE FROM orders WHERE id = $1', [orderId]);
    res.json({ success: true, message: 'Order deleted successfully' });
  } catch (err) {
    console.error('Delete order error:', err);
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
