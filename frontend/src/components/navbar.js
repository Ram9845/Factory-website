// ===== Navbar Component =====
import { isLoggedIn, getStoredUser, clearAuthData } from '../js/api.js';

export async function renderNavbar() {
  const container = document.getElementById('navbar-container');
  try {
    const response = await fetch(new URL('./navbar.html', import.meta.url));
    if (!response.ok) throw new Error(`Navbar request failed: ${response.status}`);
    container.innerHTML = await response.text();
  } catch (err) {
    console.warn('Navbar template unavailable, using DOM fallback:', err.message);
    container.replaceChildren(createNavbarFallback());
  }

  // Scroll effect
  window.addEventListener('scroll', () => {
    const navbar = document.getElementById('main-navbar');
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  });

  // Hamburger
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  const overlay = document.getElementById('mobile-overlay');

  hamburger?.addEventListener('click', () => {
    mobileMenu.classList.toggle('active');
    overlay.classList.toggle('active');
  });
  overlay?.addEventListener('click', () => {
    mobileMenu.classList.remove('active');
    overlay.classList.remove('active');
  });

  // Active link highlighting
  document.querySelectorAll('[data-page]').forEach(link => {
    link.addEventListener('click', (e) => {
      document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
      const target = e.target.dataset.page;
      document.querySelector(`.nav-links a[data-page="${target}"]`)?.classList.add('active');
      mobileMenu.classList.remove('active');
      overlay.classList.remove('active');
    });
  });

  // Cart toggle
  const cartSidebar = document.getElementById('cart-sidebar');
  const cartOverlay = document.getElementById('cart-overlay');
  const cartClose = document.getElementById('cart-close');

  function openCart() {
    cartSidebar.classList.add('active');
    cartOverlay.classList.add('active');
  }
  function closeCart() {
    cartSidebar.classList.remove('active');
    cartOverlay.classList.remove('active');
  }

  document.getElementById('cart-toggle')?.addEventListener('click', openCart);
  document.getElementById('cart-toggle-mobile')?.addEventListener('click', openCart);
  cartClose?.addEventListener('click', closeCart);
  cartOverlay?.addEventListener('click', closeCart);

  // Checkout button
  document.getElementById('btn-checkout')?.addEventListener('click', () => {
    closeCart();
    window.location.hash = '#checkout';
  });

  // Update auth state in navbar
  updateNavbarAuth();
  updateNavbarVisibility();
  window.addEventListener('hashchange', () => {
    updateNavbarVisibility();
    updateNavbarAuth();
  });
}

export function updateNavbarVisibility() {
  const isAdmin = window.location.hash.startsWith('#admin');
  document.querySelectorAll('a[data-page="products"], a[data-page="contact"], #cart-toggle, #cart-toggle-mobile, .nav-cart').forEach(el => {
    el.style.display = isAdmin ? 'none' : '';
  });
}

export function updateNavbarAuth() {
  const authSlot = document.getElementById('nav-auth-slot');
  if (!authSlot) return;

  if (isLoggedIn()) {
    const user = getStoredUser();
    const isAdmin = user?.role === 'admin';
    const initials = (user?.fullName || user?.name || 'U').split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
    const firstName = (user?.fullName || user?.name || 'User').split(' ')[0];

    authSlot.innerHTML = `
      ${isAdmin ? `<a href="#admin" class="nav-admin-pill" style="margin-right:0.6rem;padding:0.4rem 0.9rem;border-radius:20px;background:#c9a96e;color:#1a2744;font-weight:700;font-size:0.82rem;text-decoration:none;"><i class="fas fa-crown"></i> Admin Portal</a>` : ''}
      <div class="nav-user" id="nav-user-toggle">
        <div class="nav-user-avatar">${initials}</div>
        <span class="nav-user-name">${firstName}</span>
        <i class="fas fa-chevron-down" style="font-size: 0.6rem; color: var(--text-muted);"></i>
        <div class="nav-user-dropdown" id="nav-user-dropdown">
          ${isAdmin ? `<a href="#admin"><i class="fas fa-crown"></i> Admin Dashboard</a>` : ''}
          <a href="#home"><i class="fas fa-user"></i> My Account</a>
          <button class="logout-btn" id="btn-logout"><i class="fas fa-sign-out-alt"></i> Logout</button>
        </div>
      </div>
    `;

    // Toggle dropdown
    document.getElementById('nav-user-toggle')?.addEventListener('click', (e) => {
      e.stopPropagation();
      document.getElementById('nav-user-dropdown')?.classList.toggle('active');
    });

    // Close dropdown on outside click
    document.addEventListener('click', () => {
      document.getElementById('nav-user-dropdown')?.classList.remove('active');
    });

    // Logout
    document.getElementById('btn-logout')?.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      clearAuthData();
      updateNavbarAuth();
      window.location.hash = '#home';
    });
  } else {
    authSlot.innerHTML = `
      <a href="#login" class="nav-cta" data-page="login"><i class="fas fa-user"></i> Login</a>
    `;
  }
}

function createNavbarFallback() {
  const fragment = document.createDocumentFragment();
  const nav = document.createElement('nav');
  nav.className = 'navbar';
  nav.id = 'main-navbar';
  nav.innerHTML = `
    <a href="#home" class="nav-logo">PANTS<span>MASTERS</span></a>
    <div class="nav-links" id="nav-links">
      <a href="#home" class="active" data-page="home">Home</a>
      <a href="#products" data-page="products">Products</a>
      <a href="#contact" data-page="contact">Contact</a>
      <div class="nav-divider"></div>
      <div class="nav-cart" id="cart-toggle" title="Shopping Cart"><i class="fas fa-shopping-bag"></i><span class="cart-count" id="cart-count" style="display:none;">0</span></div>
      <div id="nav-auth-slot"></div>
    </div>
    <div style="display:flex;align-items:center;gap:1rem;">
      <div class="nav-cart" id="cart-toggle-mobile" title="Shopping Cart"><i class="fas fa-shopping-bag"></i><span class="cart-count" id="cart-count-mobile" style="display:none;">0</span></div>
      <button class="hamburger" id="hamburger" aria-label="Menu"><span></span><span></span><span></span></button>
    </div>
  `;

  const cartOverlay = document.createElement('div');
  cartOverlay.className = 'cart-overlay';
  cartOverlay.id = 'cart-overlay';
  const cartSidebar = document.createElement('div');
  cartSidebar.className = 'cart-sidebar';
  cartSidebar.id = 'cart-sidebar';
  cartSidebar.innerHTML = `
    <div class="cart-header"><h3><i class="fas fa-shopping-bag"></i> Your Cart</h3><button class="cart-close" id="cart-close">&times;</button></div>
    <div class="cart-items" id="cart-items"></div>
    <div class="cart-footer" id="cart-footer" style="display:none;"><div class="cart-total"><span>Total</span><span id="cart-total-amount">Rs. 0</span></div><button class="btn-checkout" id="btn-checkout">Proceed to Checkout <i class="fas fa-arrow-right"></i></button></div>
  `;
  const mobileOverlay = document.createElement('div');
  mobileOverlay.className = 'mobile-overlay';
  mobileOverlay.id = 'mobile-overlay';
  const mobileMenu = document.createElement('div');
  mobileMenu.className = 'mobile-menu';
  mobileMenu.id = 'mobile-menu';
  mobileMenu.innerHTML = `
    <a href="#home" data-page="home">Home</a>
    <a href="#products" data-page="products">Products</a>
    <a href="#contact" data-page="contact">Contact</a>
    <a href="#login" data-page="login">Login / Sign Up</a>
  `;

  fragment.append(nav, cartOverlay, cartSidebar, mobileOverlay, mobileMenu);
  return fragment;
}
