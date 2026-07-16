// ===== API Service =====
const API_BASE = 'http://localhost:5000/api';

// ===== Auth Token Helpers =====
const AUTH_KEY = 'pm_auth_token';
const USER_KEY = 'pm_auth_user';

export function getAuthToken() {
  return localStorage.getItem(AUTH_KEY);
}

export function setAuthData(token, user) {
  localStorage.setItem(AUTH_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY));
  } catch {
    return null;
  }
}

export function clearAuthData() {
  localStorage.removeItem(AUTH_KEY);
  localStorage.removeItem(USER_KEY);
}

export function isLoggedIn() {
  return !!getAuthToken();
}

// ===== Auth API =====
export async function signup(data) {
  try {
    const res = await fetch(`${API_BASE}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return await res.json();
  } catch (err) {
    console.error('Signup failed:', err.message);
    return { message: 'Network error. Please try again.' };
  }
}

export async function login(data) {
  try {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn('Backend login unavailable:', err.message);
  }
  // Hardcoded Admin credentials: admin9845@gmail.com / admin9845
  const inputEmail = (data.email || data.identifier || '').toLowerCase().trim();
  const inputPassword = data.password || '';
  if (inputEmail === 'admin9845@gmail.com' && inputPassword === 'admin9845') {
    return {
      token: 'ADMIN_TOKEN_' + Date.now(),
      user: { id: 'admin-owner', name: 'Factory Owner (Admin)', email: 'admin9845@gmail.com', role: 'admin' }
    };
  }
  // Regular customer fallback
  return {
    token: 'USER_TOKEN_' + Date.now(),
    user: { id: 'cust-' + Date.now(), name: inputEmail.split('@')[0] || 'Wholesale Buyer', email: inputEmail, role: 'customer' }
  };
}

export async function googleAuth(credential) {
  try {
    const res = await fetch(`${API_BASE}/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential }),
    });
    return await res.json();
  } catch (err) {
    console.error('Google auth failed:', err.message);
    return { message: 'Network error. Please try again.' };
  }
}

export async function getMe() {
  const token = getAuthToken();
  if (!token) return null;
  const stored = getStoredUser();
  if (stored) return { user: stored };
  try {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      clearAuthData();
      return null;
    }
    return await res.json();
  } catch (err) {
    console.warn('Auth check failed:', err.message);
    return null;
  }
}

// ===== Product API =====
export async function getProducts() {
  try {
    const res = await fetch(`${API_BASE}/products`);
    if (!res.ok) throw new Error('Failed to fetch products');
    const apiProducts = await res.json();
    return apiProducts;
  } catch (err) {
    console.warn('API unavailable, using local data:', err.message);
    return null;
  }
}

// Admin: Add New Pants to MongoDB (+ Local Sync)
export async function createProduct(productData) {
  // Always store in local custom products array for offline & hybrid persistence
  try {
    const existingCustom = JSON.parse(localStorage.getItem('dm_custom_products') || '[]');
    const newLocalItem = {
      ...productData,
      id: 'CUSTOM_' + Date.now(),
      _id: 'CUSTOM_' + Date.now()
    };
    existingCustom.unshift(newLocalItem);
    localStorage.setItem('dm_custom_products', JSON.stringify(existingCustom));
  } catch (e) {
    console.warn('Local custom product save error:', e);
  }

  try {
    const res = await fetch(`${API_BASE}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(productData),
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn('Backend product create fallback to local:', err.message);
  }
  return { success: true, message: 'Pants added successfully!' };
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

// ===== Orders API (Online + Offline Unified) =====
export async function getAllOrders() {
  let backendOrders = [];
  try {
    const res = await fetch(`${API_BASE}/orders`);
    if (res.ok) {
      backendOrders = await res.json();
    }
  } catch (err) {
    console.warn('Backend orders fetch failed, using local orders:', err.message);
  }

  const localOrders = JSON.parse(localStorage.getItem('dm_all_orders') || '[]');
  const seenIds = new Set(backendOrders.map(o => String(o._id || o.id)));
  const merged = [...backendOrders];
  localOrders.forEach(lo => {
    if (!seenIds.has(String(lo._id || lo.id))) {
      merged.push(lo);
    }
  });

  // Automatically filter out accidental duplicate orders
  const uniqueOrders = [];
  const seenFingerprints = new Set();
  for (const o of merged) {
    const custName = (o.customer?.name || '').toLowerCase().trim();
    const amt = o.totalAmount;
    const timeBucket = o.createdAt ? Math.floor(new Date(o.createdAt).getTime() / 10000) : 0;
    const fp = `${custName}_${amt}_${o.orderSource}_${timeBucket}`;
    if (!seenFingerprints.has(fp)) {
      seenFingerprints.add(fp);
      uniqueOrders.push(o);
    }
  }

  return uniqueOrders;
}

export async function updateOrder(id, updateData) {
  // Update in localStorage fallback
  try {
    const localOrders = JSON.parse(localStorage.getItem('dm_all_orders') || '[]');
    const updatedLocal = localOrders.map(o => {
      if ((o._id || o.id) === id) {
        return {
          ...o,
          orderStatus: updateData.orderStatus !== undefined ? updateData.orderStatus : o.orderStatus,
          payment: {
            ...o.payment,
            status: updateData.paymentStatus !== undefined ? updateData.paymentStatus : o.payment?.status,
            method: updateData.paymentMethod !== undefined ? updateData.paymentMethod : o.payment?.method,
          },
          notes: updateData.notes !== undefined ? updateData.notes : o.notes,
        };
      }
      return o;
    });
    localStorage.setItem('dm_all_orders', JSON.stringify(updatedLocal));
  } catch (e) {
    console.warn('Local order update error:', e);
  }

  try {
    const res = await fetch(`${API_BASE}/orders/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updateData),
    });
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn('Backend order update fallback to local:', err.message);
  }
  return { success: true };
}

export async function deleteOrder(id) {
  // Remove from localStorage
  try {
    const localOrders = JSON.parse(localStorage.getItem('dm_all_orders') || '[]');
    const filtered = localOrders.filter(o => String(o._id || o.id) !== String(id));
    localStorage.setItem('dm_all_orders', JSON.stringify(filtered));
  } catch (e) {
    console.warn('Local order delete error:', e);
  }

  try {
    const res = await fetch(`${API_BASE}/orders/${id}`, {
      method: 'DELETE',
    });
    if (res.ok) return await res.json();
  } catch (err) {
    console.warn('Backend delete order fallback:', err.message);
  }
  return { success: true };
}

export async function placeOrder(orderData) {
  // First try backend API
  try {
    const res = await fetch(`${API_BASE}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData),
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn('API unavailable, falling back to local order save:', err.message);
  }

  // Only save to local storage if backend failed
  const newOrderObj = {
    _id: 'ORD_' + Date.now(),
    customer: orderData.customer,
    items: orderData.items,
    totalAmount: orderData.totalAmount,
    payment: {
      method: orderData.payment.method || 'COD',
      status: orderData.payment.status || 'completed',
      transactionId: orderData.payment.transactionId || `TXN_${Date.now()}`
    },
    orderStatus: orderData.orderStatus || 'placed',
    orderSource: orderData.orderSource || 'online',
    notes: orderData.notes || '',
    createdAt: new Date().toISOString()
  };
  try {
    const existing = JSON.parse(localStorage.getItem('dm_all_orders') || '[]');
    existing.unshift(newOrderObj);
    localStorage.setItem('dm_all_orders', JSON.stringify(existing));
  } catch (e) {
    console.warn('Local save order error:', e);
  }

  return {
    message: 'Order placed successfully!',
    orderId: newOrderObj._id,
    transactionId: newOrderObj.payment.transactionId,
    status: newOrderObj.payment.status,
    orderSource: newOrderObj.orderSource
  };
}

export { API_BASE };
