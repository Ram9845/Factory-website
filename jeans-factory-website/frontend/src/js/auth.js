// ===== Authentication Module =====
const AUTH_KEY = 'jeans_factory_admin';

export function isLoggedIn() {
  return !!sessionStorage.getItem(AUTH_KEY);
}

export function login(username, password) {
  // Simple demo auth - replace with real API call
  if (username === 'admin' && password === 'denim2026') {
    sessionStorage.setItem(AUTH_KEY, JSON.stringify({ user: username, time: Date.now() }));
    return true;
  }
  return false;
}

export function logout() {
  sessionStorage.removeItem(AUTH_KEY);
}
