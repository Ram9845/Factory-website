const express = require('express');
const router = express.Router();
const Order = require('../models/Order');

// POST /api/orders - Create order & process payment
router.post('/', async (req, res) => {
  try {
    const { customer, items, totalAmount, payment } = req.body;

    // Validate required fields
    if (!customer || !items || !items.length || !totalAmount || !payment) {
      return res.status(400).json({ message: 'Missing required order fields' });
    }

    // Create order with pending payment
    const order = await Order.create({
      customer,
      items,
      totalAmount,
      payment: {
        method: payment.method,
        status: 'processing',
        transactionId: '',
      },
      orderStatus: 'placed',
    });

    // Simulate payment processing (in production, integrate Razorpay/Stripe here)
    const paymentResult = simulatePayment(payment);

    // Update order with payment result
    order.payment.status = paymentResult.success ? 'completed' : 'failed';
    order.payment.transactionId = paymentResult.transactionId;
    order.orderStatus = paymentResult.success ? 'confirmed' : 'placed';
    await order.save();

    if (paymentResult.success) {
      res.status(201).json({
        message: 'Order placed successfully!',
        orderId: order._id,
        transactionId: paymentResult.transactionId,
        status: 'completed',
      });
    } else {
      res.status(402).json({
        message: 'Payment failed. Please try again.',
        orderId: order._id,
        status: 'failed',
      });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/orders/:id - Get order status
router.get('/:id', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json(order);
  } catch (err) {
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
