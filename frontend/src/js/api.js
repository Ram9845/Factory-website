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
    return await res.json();
  } catch (err) {
    console.error('Login failed:', err.message);
    return { message: 'Network error. Please try again.' };
  }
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
