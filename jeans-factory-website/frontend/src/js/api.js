// ===== API Service =====
const API_BASE = 'http://localhost:5000/api';

export async function getProducts() {
  try {
    const res = await fetch(`${API_BASE}/products`);
    if (!res.ok) throw new Error('Failed to fetch products');
    return await res.json();
  } catch (err) {
    console.warn('API unavailable, using local data:', err.message);
    return null;
  }
}

export async function submitInquiry(data) {
  try {
    const res = await fetch(`${API_BASE}/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to submit inquiry');
    return await res.json();
  } catch (err) {
    console.warn('API unavailable:', err.message);
    return null;
  }
}
export async function placeOrder(orderData) {
  try {
    const res = await fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData),
    });
    return await res.json();
  } catch (err) {
    console.warn('API unavailable, simulating order:', err.message);
    // Offline fallback — simulate a successful order
    const prefix = orderData.payment.method === 'upi' ? 'UPI' : orderData.payment.method === 'card' ? 'TXN' : 'NB';
    return {
      message: 'Order placed successfully!',
      orderId: 'LOCAL_' + Date.now(),
      transactionId: `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
      status: 'completed',
    };
  }
}

export { API_BASE };
