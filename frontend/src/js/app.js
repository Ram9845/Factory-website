// ===== Pants Masters - Main App =====
import { renderNavbar, updateNavbarAuth } from '../components/navbar.js';
import { createProductCard, loadProductCardTemplate } from '../components/productCard.js';
import { getProducts, submitInquiry, placeOrder, signup, login, googleAuth, setAuthData, isLoggedIn, clearAuthData } from './api.js';

const PAGE_PATHS = {
  home: new URL('../pages/home.html', import.meta.url),
  products: new URL('../pages/products.html', import.meta.url),
  contact: new URL('../pages/contact.html', import.meta.url),
  checkout: new URL('../pages/checkout.html', import.meta.url),
  orderSuccess: new URL('../pages/orderSuccess.html', import.meta.url),
  login: new URL('../pages/login.html', import.meta.url),
};

const INLINE_PAGES = {
  home: `<section class="hero" id="home"><div class="hero-content"><span class="hero-badge">Pants Masters</span><h1 class="hero-title">Premium<br>Pants for All</h1><p class="hero-subtitle">From formal trousers to casual chinos — premium pants manufacturing since 1995. Every stitch tells a story of quality, durability, and timeless style.</p><div class="hero-actions"><a href="#products" class="btn-primary">Explore Collection <i class="fas fa-arrow-right"></i></a></div></div><div class="hero-image"><img src="../src/assets/pants/hero-pants.png" alt="Premium Pants" /></div></section><section class="section" id="about"><div class="section-header reveal"><span class="section-label">Why Choose Us</span><h2 class="section-title">Crafted With Passion</h2><p class="section-desc">Three decades of expertise in manufacturing premium pants — from formal trousers to everyday chinos.</p></div><div class="features-grid"><div class="feature-card reveal"><div class="feature-icon"><i class="fas fa-gem"></i></div><h3 class="feature-title">Premium Fabrics</h3><p class="feature-text">Sourced from the finest mills worldwide — cotton twill, linen blends, stretch fabrics for exceptional quality and comfort.</p></div><div class="feature-card reveal"><div class="feature-icon"><i class="fas fa-cut"></i></div><h3 class="feature-title">Expert Craftsmanship</h3><p class="feature-text">Every pair is meticulously constructed by skilled artisans with decades of tailoring experience.</p></div><div class="feature-card reveal"><div class="feature-icon"><i class="fas fa-leaf"></i></div><h3 class="feature-title">Sustainable Process</h3><p class="feature-text">Eco-friendly manufacturing with reduced water usage and responsible sourcing of materials.</p></div><div class="feature-card reveal"><div class="feature-icon"><i class="fas fa-truck"></i></div><h3 class="feature-title">Bulk Orders</h3><p class="feature-text">From 100 to 100,000 units. Wholesale pricing with reliable delivery timelines for all pant styles.</p></div></div></section><section class="section" id="featured"><div class="section-header reveal"><span class="section-label">Our Collection</span><h2 class="section-title">Featured Products</h2><p class="section-desc">Explore our most popular styles crafted with precision and care.</p></div><div class="products-grid" id="featured-products"></div></section>`,
  products: `<section class="section" style="padding-top: 8rem;" id="products"><div class="section-header reveal"><span class="section-label">Our Collection</span><h2 class="section-title">All Pants</h2><p class="section-desc">Browse our complete range of premium pants — formal trousers, chinos, and more.</p></div><div class="filter-bar reveal" id="filter-bar"></div><div class="products-carousel-wrapper"><button class="carousel-arrow left" id="scroll-left" aria-label="Scroll left"><i class="fas fa-chevron-left"></i></button><div class="products-grid" id="all-products"></div><button class="carousel-arrow right" id="scroll-right" aria-label="Scroll right"><i class="fas fa-chevron-right"></i></button></div><div class="scroll-progress" id="scroll-progress"></div></section>`,
  contact: `<section class="section" style="padding-top: 8rem;" id="contact"><div class="section-header reveal"><span class="section-label">Get In Touch</span><h2 class="section-title">Contact Us</h2><p class="section-desc">Have a question or want to place a bulk order? We'd love to hear from you.</p></div><div class="contact-grid"><form class="contact-form reveal" id="inquiry-form"><div class="form-group"><label for="name">Full Name</label><input type="text" id="name" placeholder="John Doe" required /></div><div class="form-group"><label for="email">Email Address</label><input type="email" id="email" placeholder="john@example.com" required /></div><div class="form-group"><label for="phone">Phone Number</label><input type="tel" id="phone" placeholder="+91 98765 43210" /></div><div class="form-group"><label for="subject">Subject</label><select id="subject"><option value="">Select a topic</option><option value="bulk-order">Bulk Order Inquiry</option><option value="custom">Custom Manufacturing</option><option value="pricing">Pricing Information</option><option value="other">Other</option></select></div><div class="form-group"><label for="message">Message</label><textarea id="message" placeholder="Tell us about your requirements..." required></textarea></div><button type="submit" class="btn-submit">Send Inquiry <i class="fas fa-paper-plane"></i></button></form><div class="reveal"><div class="contact-info-card"><div class="contact-icon"><i class="fas fa-map-marker-alt"></i></div><div class="contact-details"><h4>Visit Our Factory</h4><p>123 Fashion Street, Textile District<br>Mumbai, Maharashtra 400001</p></div></div><div class="contact-info-card"><div class="contact-icon"><i class="fas fa-phone-alt"></i></div><div class="contact-details"><h4>Call Us</h4><p>+91 98765 43210<br>Mon-Sat: 9AM - 6PM IST</p></div></div><div class="contact-info-card"><div class="contact-icon"><i class="fas fa-envelope"></i></div><div class="contact-details"><h4>Email Us</h4><p>info@pantsmasters.com<br>orders@pantsmasters.com</p></div></div><div class="contact-info-card"><div class="contact-icon"><i class="fas fa-clock"></i></div><div class="contact-details"><h4>Working Hours</h4><p>Monday - Saturday<br>9:00 AM - 6:00 PM IST</p></div></div></div></div></section>`,
  orderSuccess: `<div class="checkout-page"><div class="order-success"><div class="success-icon"><i class="fas fa-check"></i></div><h2>Order Confirmed!</h2><p data-value="thank-you"></p><p data-value="email-confirmation"></p><div class="order-details-box"><div class="detail-row"><span>Order ID</span><span data-value="order-id"></span></div><div class="detail-row"><span>Transaction ID</span><span data-value="transaction-id"></span></div><div class="detail-row"><span>Payment Method</span><span data-value="payment-method"></span></div><div class="detail-row"><span>Amount Paid</span><span data-value="amount-paid"></span></div></div><a href="#products" class="btn-continue-shopping"><i class="fas fa-shopping-bag"></i> Continue Shopping</a></div></div>`,
  login: `<section class="login-page" id="login"><div class="auth-card"><div class="auth-hero"><div class="auth-hero-content"><h2 class="auth-hero-title">Welcome to<br><span>Pants Masters</span></h2><p class="auth-hero-desc">Premium pants manufacturing since 1995. Login to access exclusive collections, track orders, and more.</p><div class="auth-hero-features"><div class="auth-hero-feature"><i class="fas fa-check-circle"></i> Track your orders in real-time</div><div class="auth-hero-feature"><i class="fas fa-check-circle"></i> Exclusive member pricing</div><div class="auth-hero-feature"><i class="fas fa-check-circle"></i> Save your favourite styles</div></div></div></div><div class="auth-form-side"><div class="auth-tabs"><button class="auth-tab active" data-tab="login">Login</button><button class="auth-tab" data-tab="signup">Sign Up</button><div class="auth-tab-indicator"></div></div><form class="auth-form" id="login-form"><div class="form-group"><label for="login-identifier">Email or Phone Number</label><div class="input-icon-wrap"><i class="fas fa-user"></i><input type="text" id="login-identifier" placeholder="Enter email or phone number" required autocomplete="username" /></div></div><div class="form-group"><label for="login-password">Password</label><div class="input-icon-wrap"><i class="fas fa-lock"></i><input type="password" id="login-password" placeholder="Enter your password" required autocomplete="current-password" /><button type="button" class="password-toggle" aria-label="Toggle password"><i class="fas fa-eye"></i></button></div></div><button type="submit" class="btn-auth-submit" id="btn-login"><span>Login</span><i class="fas fa-arrow-right"></i></button></form><form class="auth-form" id="signup-form" style="display: none;"><div class="form-group"><label for="signup-name">Full Name</label><div class="input-icon-wrap"><i class="fas fa-user"></i><input type="text" id="signup-name" placeholder="Enter your full name" required autocomplete="name" /></div></div><div class="form-group"><label for="signup-email">Email Address</label><div class="input-icon-wrap"><i class="fas fa-envelope"></i><input type="email" id="signup-email" placeholder="Enter email address" autocomplete="email" /></div></div><div class="form-group"><label for="signup-phone">Phone Number</label><div class="input-icon-wrap"><i class="fas fa-phone"></i><input type="tel" id="signup-phone" placeholder="+91 98765 43210" autocomplete="tel" /></div></div><div class="form-group"><label for="signup-password">Password</label><div class="input-icon-wrap"><i class="fas fa-lock"></i><input type="password" id="signup-password" placeholder="Min. 6 characters" required minlength="6" autocomplete="new-password" /><button type="button" class="password-toggle" aria-label="Toggle password"><i class="fas fa-eye"></i></button></div></div><button type="submit" class="btn-auth-submit" id="btn-signup"><span>Create Account</span><i class="fas fa-arrow-right"></i></button></form><div class="auth-divider"><span>or continue with</span></div><button class="btn-google" id="btn-google-signin"><svg width="20" height="20" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg><span>Continue with Google</span></button><p class="auth-footer-text">By continuing, you agree to our <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>.</p></div></div></section>`,
};

const pageCache = new Map();

async function loadPage(name) {
  if (!pageCache.has(name)) {
    try {
      const response = await fetch(PAGE_PATHS[name]);
      if (!response.ok) throw new Error(`${response.status}`);
      pageCache.set(name, await response.text());
    } catch (err) {
      console.warn(`Page fetch failed for "${name}", using inline fallback:`, err.message);
      if (INLINE_PAGES[name]) {
        pageCache.set(name, INLINE_PAGES[name]);
      } else {
        throw err;
      }
    }
  }
  return pageCache.get(name);
}




function renderProductsShell(main) {
  const section = document.createElement('section');
  section.className = 'section';
  section.id = 'products';
  section.style.paddingTop = '8rem';

  const header = document.createElement('div');
  header.className = 'section-header reveal';
  const label = document.createElement('span');
  label.className = 'section-label';
  label.textContent = 'Our Collection';
  const title = document.createElement('h2');
  title.className = 'section-title';
  title.textContent = 'All Pants';
  const desc = document.createElement('p');
  desc.className = 'section-desc';
  desc.textContent = 'Browse our complete range of premium pants — formal trousers, chinos, and more.';
  header.append(label, title, desc);

  const filterBar = document.createElement('div');
  filterBar.className = 'filter-bar reveal';
  filterBar.id = 'filter-bar';

  const wrapper = document.createElement('div');
  wrapper.className = 'products-carousel-wrapper';
  const left = document.createElement('button');
  left.className = 'carousel-arrow left';
  left.id = 'scroll-left';
  left.ariaLabel = 'Scroll left';
  left.appendChild(createIcon('fas fa-chevron-left'));
  const grid = document.createElement('div');
  grid.className = 'products-grid';
  grid.id = 'all-products';
  const right = document.createElement('button');
  right.className = 'carousel-arrow right';
  right.id = 'scroll-right';
  right.ariaLabel = 'Scroll right';
  right.appendChild(createIcon('fas fa-chevron-right'));
  wrapper.append(left, grid, right);

  const progress = document.createElement('div');
  progress.className = 'scroll-progress';
  progress.id = 'scroll-progress';

  section.append(header, filterBar, wrapper, progress);
  main.replaceChildren(section);
}

function formatMoney(amount) {
  return `Rs. ${amount.toLocaleString('en-IN')}`;
}

function createIcon(className) {
  const icon = document.createElement('i');
  icon.className = className;
  return icon;
}

// ===== Cart State =====
let cart = JSON.parse(localStorage.getItem('dm_cart') || '[]');

function saveCart() {
  localStorage.setItem('dm_cart', JSON.stringify(cart));
  updateCartBadge();
  renderCartSidebar();
}

function addToCart(product) {
  const productId = product.id || product._id;
  const priceNum = parseInt(String(product.price || '0').replace(/,/g, ''));
  const existing = cart.find(i => i.id === productId);
  if (existing) {
    existing.quantity++;
  } else {
    cart.push({
      id: productId,
      name: product.name,
      category: product.category,
      price: priceNum,
      priceStr: product.price,
      image: product.image,
      quantity: 1,
    });
  }
  saveCart();
  showToast(`${product.name} added to cart!`, 'success');
}

function removeFromCart(id) {
  cart = cart.filter(i => i.id !== id);
  saveCart();
}

function updateQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.quantity += delta;
  if (item.quantity < 1) removeFromCart(id);
  else saveCart();
}

function getCartTotal() {
  return cart.reduce((s, i) => s + i.price * i.quantity, 0);
}

function getCartCount() {
  return cart.reduce((s, i) => s + i.quantity, 0);
}

function updateCartBadge() {
  const count = getCartCount();
  ['cart-count', 'cart-count-mobile'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.textContent = count;
      el.style.display = count > 0 ? 'flex' : 'none';
    }
  });
}

function renderCartSidebar() {
  const container = document.getElementById('cart-items');
  const footer = document.getElementById('cart-footer');
  if (!container || !footer) return;

  if (cart.length === 0) {
    container.replaceChildren(createCartEmptyState());
    footer.style.display = 'none';
    return;
  }

  footer.style.display = 'block';
  document.getElementById('cart-total-amount').textContent = formatMoney(getCartTotal());
  container.replaceChildren(...cart.map(createCartItem));
}

function createCartEmptyState() {
  const empty = document.createElement('div');
  empty.className = 'cart-empty';
  const message = document.createElement('p');
  message.textContent = 'Your cart is empty';
  empty.append(createIcon('fas fa-shopping-bag'), message);
  return empty;
}

function createCartItem(item) {
  const row = document.createElement('div');
  row.className = 'cart-item';

  const imageWrap = document.createElement('div');
  imageWrap.className = 'cart-item-img';
  const image = document.createElement('img');
  image.src = item.image;
  image.alt = item.name;
  imageWrap.appendChild(image);

  const info = document.createElement('div');
  info.className = 'cart-item-info';
  const title = document.createElement('h4');
  title.textContent = item.name;
  const category = document.createElement('p');
  category.className = 'cart-item-category';
  category.textContent = item.category;
  const price = document.createElement('p');
  price.className = 'cart-item-price';
  price.textContent = formatMoney(item.price * item.quantity);

  const controls = document.createElement('div');
  controls.className = 'cart-qty-controls';
  const minus = document.createElement('button');
  minus.textContent = '-';
  minus.addEventListener('click', () => updateQty(item.id, -1));
  const qty = document.createElement('span');
  qty.textContent = item.quantity;
  const plus = document.createElement('button');
  plus.textContent = '+';
  plus.addEventListener('click', () => updateQty(item.id, 1));
  controls.append(minus, qty, plus);

  info.append(title, category, price, controls);

  const remove = document.createElement('button');
  remove.className = 'cart-item-remove';
  remove.appendChild(createIcon('fas fa-trash-alt'));
  remove.addEventListener('click', () => removeFromCart(item.id));

  row.append(imageWrap, info, remove);
  return row;
}

// ===== Local Product Data (fallback when API unavailable) =====
const LOCAL_PRODUCTS = [
  {
    id: 1, name: 'Navy Formal Trousers', category: 'Formal',
    description: 'Classic navy blue formal trousers with a tailored straight fit. Premium cotton-blend fabric with crease-resistant finish.',
    price: '1,800', image: '../src/assets/pants/navy-formal-trousers.png', badge: ''
  },
  {
    id: 2, name: 'Khaki Classic Chinos', category: 'Chinos',
    description: 'Timeless khaki chinos in a comfortable regular fit. Soft-washed cotton twill for all-day comfort.',
    price: '1,200', image: '../src/assets/pants/khaki-chinos.png', badge: ''
  },
  {
    id: 3, name: 'Sage Green Trousers', category: 'Formal',
    description: 'Elegant sage green formal pants with a modern slim silhouette. Lightweight fabric perfect for warm weather.',
    price: '1,650', image: '../src/assets/pants/sage-green-trousers.png', badge: ''
  },
  {
    id: 4, name: 'Teal Blue Casual Chinos', category: 'Chinos',
    description: 'Relaxed-fit teal blue chinos with stretch comfort. Perfect for smart casual everyday wear.',
    price: '1,350', image: '../src/assets/pants/teal-blue-chinos.png', badge: ''
  },
  {
    id: 5, name: 'Teal Formal Suit Pants', category: 'Formal',
    description: 'Dark teal formal pants ideal for business and suit pairings. Premium pressed finish with sharp creases.',
    price: '2,200', image: '../src/assets/pants/teal-formal-pants.png', badge: ''
  },
  {
    id: 6, name: 'Navy Tailored Fit', category: 'Tailored',
    description: 'Sharp tailored-fit navy trousers with back-pocket detail. Comfortable stretch fabric with elegant drape.',
    price: '1,500', image: '../src/assets/pants/navy-back-view.png', badge: ''
  },
  {
    id: 7, name: 'Steel Blue Slim Chinos', category: 'Chinos',
    description: 'Modern slim-fit chinos in steel blue. Versatile style that transitions seamlessly from office to evening.',
    price: '1,400', image: '../src/assets/pants/steel-blue-folded.png', badge: ''
  },
  {
    id: 8, name: 'Chocolate Brown Trousers', category: 'Casual',
    description: 'Rich chocolate brown casual trousers with a relaxed straight fit. Soft brushed cotton for ultimate comfort.',
    price: '1,250', image: '../src/assets/pants/brown-folded.png', badge: ''
  },
  {
    id: 9, name: 'Navy Folded Chinos', category: 'Chinos',
    description: 'Premium navy chinos with wrinkle-free technology. Travel-friendly fabric that stays crisp all day.',
    price: '1,550', image: '../src/assets/pants/navy-folded.png', badge: ''
  },
  {
    id: 10, name: 'Sage Green Folded Chinos', category: 'Casual',
    description: 'Light sage green casual pants in a relaxed fit. Breathable cotton-linen blend for warm seasons.',
    price: '1,300', image: '../src/assets/pants/green-folded.png', badge: ''
  },
  {
    id: 11, name: 'Khaki Pleated Trousers', category: 'Formal',
    description: 'Classic khaki pleated formal trousers. Timeless design with traditional front pleats for a refined look.',
    price: '1,750', image: '../src/assets/pants/khaki-folded.png', badge: ''
  },
  {
    id: 12, name: 'Dark Teal Slim Pants', category: 'Tailored',
    description: 'Sleek dark teal slim-fit pants with a modern edge. Perfect for fashion-forward professionals.',
    price: '1,600', image: '../src/assets/pants/teal-folded.png', badge: ''
  }
];

// ===== App Logic =====
let products = LOCAL_PRODUCTS;

async function init() {
  await Promise.all([
    renderNavbar(),
    loadProductCardTemplate(),
  ]);

  window.addEventListener('add-to-cart', (e) => addToCart(e.detail));
  window.addEventListener('hashchange', route);

  const apiProducts = await getProducts();
  if (apiProducts && apiProducts.length) products = apiProducts;

  await route();
  updateCartBadge();
  renderCartSidebar();
}

async function route() {
  const hash = window.location.hash || '#home';
  const main = document.getElementById('main-content');

  if (hash.startsWith('#login')) {
    if (isLoggedIn()) {
      window.location.hash = '#home';
      return;
    }
    main.innerHTML = await loadPage('login');
    setupLoginPage();
  } else if (hash.startsWith('#checkout')) {
    if (cart.length === 0) {
      window.location.hash = '#products';
      return;
    }
    if (!isLoggedIn()) {
      showToast('Please login to proceed to checkout', 'error');
      window.location.hash = '#login';
      return;
    }
    main.innerHTML = await loadPage('checkout');
    renderOrderSummary();
    setupCheckout();
  } else if (hash.startsWith('#product/')) {
    const productId = hash.split('/')[1];
    const product = products.find(p => String(p.id || p._id) === productId);
    if (product) {
      renderProductDetail(main, product);
    } else {
      window.location.hash = '#products';
      return;
    }
  } else if (hash.startsWith('#products')) {
    try {
      main.innerHTML = await loadPage('products');
    } catch (err) {
      console.warn('Products page fragment unavailable, using DOM fallback:', err.message);
      renderProductsShell(main);
    }
    renderFilters(products);
    populateProducts('all-products', products);
    setupFilters();
    setupCarousel();
  } else if (hash.startsWith('#contact')) {
    main.innerHTML = await loadPage('contact');
    setupContactForm();
  } else {
    main.innerHTML = await loadPage('home');
    populateProducts('featured-products', products.slice(0, 4));
    animateCounters();
  }

  initScrollReveal();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ===== Login Page Setup =====
function setupLoginPage() {
  const tabs = document.querySelector('.auth-tabs');
  const loginForm = document.getElementById('login-form');
  const signupForm = document.getElementById('signup-form');

  // Tab switching
  tabs?.querySelectorAll('.auth-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      tabs.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      tabs.dataset.active = target;

      if (target === 'login') {
        loginForm.style.display = 'block';
        signupForm.style.display = 'none';
      } else {
        loginForm.style.display = 'none';
        signupForm.style.display = 'block';
      }

      // Clear errors
      document.querySelectorAll('.auth-error').forEach(e => e.remove());
    });
  });

  // Password toggle
  document.querySelectorAll('.password-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = btn.parentElement.querySelector('input');
      const icon = btn.querySelector('i');
      if (input.type === 'password') {
        input.type = 'text';
        icon.className = 'fas fa-eye-slash';
      } else {
        input.type = 'password';
        icon.className = 'fas fa-eye';
      }
    });
  });

  // Show auth error
  function showAuthError(form, message) {
    form.querySelectorAll('.auth-error').forEach(e => e.remove());
    const errorDiv = document.createElement('div');
    errorDiv.className = 'auth-error';
    errorDiv.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${message}`;
    form.prepend(errorDiv);
  }

  // Login form submit
  loginForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const identifier = document.getElementById('login-identifier').value.trim();
    const password = document.getElementById('login-password').value;

    if (!identifier || !password) {
      showAuthError(loginForm, 'Please fill in all fields');
      return;
    }

    const btn = document.getElementById('btn-login');
    btn.querySelector('span').textContent = 'Logging in...';
    btn.disabled = true;

    const result = await login({ identifier, password });

    if (result.token) {
      setAuthData(result.token, result.user);
      updateNavbarAuth();
      showToast(`Welcome back, ${result.user.fullName}!`, 'success');
      window.location.hash = '#home';
    } else {
      showAuthError(loginForm, result.message || 'Login failed');
      btn.querySelector('span').textContent = 'Login';
      btn.disabled = false;
    }
  });

  // Signup form submit
  signupForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fullName = document.getElementById('signup-name').value.trim();
    const email = document.getElementById('signup-email').value.trim();
    const phone = document.getElementById('signup-phone').value.trim();
    const password = document.getElementById('signup-password').value;

    if (!fullName) {
      showAuthError(signupForm, 'Full name is required');
      return;
    }
    if (!email && !phone) {
      showAuthError(signupForm, 'Please provide an email or phone number');
      return;
    }
    if (!password || password.length < 6) {
      showAuthError(signupForm, 'Password must be at least 6 characters');
      return;
    }

    const btn = document.getElementById('btn-signup');
    btn.querySelector('span').textContent = 'Creating account...';
    btn.disabled = true;

    const result = await signup({ fullName, email: email || undefined, phone: phone || undefined, password });

    if (result.token) {
      setAuthData(result.token, result.user);
      updateNavbarAuth();
      showToast(`Welcome, ${result.user.fullName}! Your account has been created.`, 'success');
      window.location.hash = '#home';
    } else {
      showAuthError(signupForm, result.message || 'Signup failed');
      btn.querySelector('span').textContent = 'Create Account';
      btn.disabled = false;
    }
  });

  // Google Sign-In
  document.getElementById('btn-google-signin')?.addEventListener('click', async () => {
    // Use Google Identity Services popup
    if (typeof google !== 'undefined' && google.accounts) {
      google.accounts.id.initialize({
        client_id: window.__GOOGLE_CLIENT_ID || '',
        callback: async (response) => {
          const result = await googleAuth(response.credential);
          if (result.token) {
            setAuthData(result.token, result.user);
            updateNavbarAuth();
            showToast(`Welcome, ${result.user.fullName}!`, 'success');
            window.location.hash = '#home';
          } else {
            showToast(result.message || 'Google login failed', 'error');
          }
        },
      });
      google.accounts.id.prompt();
    } else {
      showToast('Google Sign-In is not configured yet. Please use email/phone login.', 'error');
    }
  });
}

function renderFilters(items) {
  const bar = document.getElementById('filter-bar');
  if (!bar) return;
  const categories = ['All', ...new Set(items.map(p => p.category))];
  bar.replaceChildren(...categories.map((category, index) => {
    const button = document.createElement('button');
    button.className = `filter-btn${index === 0 ? ' active' : ''}`;
    button.dataset.filter = category;
    button.textContent = category;
    return button;
  }));
}

function populateProducts(containerId, items) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const cards = items.map(product => {
    const card = createProductCard(product);
    card.style.cursor = 'pointer';
    card.addEventListener('click', (e) => {
      // Don't navigate if they clicked the add-to-cart button
      if (e.target.closest('.btn-add-cart')) return;
      const productId = product.id || product._id;
      window.location.hash = `#product/${productId}`;
    });
    return card;
  });
  container.replaceChildren(...cards);
  initScrollReveal();
}

function setupFilters() {
  const bar = document.getElementById('filter-bar');
  if (!bar) return;
  bar.addEventListener('click', (e) => {
    if (!e.target.classList.contains('filter-btn')) return;
    bar.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    e.target.classList.add('active');
    const filter = e.target.dataset.filter;
    const filtered = filter === 'All' ? products : products.filter(p => p.category === filter);
    populateProducts('all-products', filtered);
    setupCarousel();
  });
}

function setupCarousel() {
  const grid = document.getElementById('all-products');
  const leftBtn = document.getElementById('scroll-left');
  const rightBtn = document.getElementById('scroll-right');
  const progressContainer = document.getElementById('scroll-progress');
  if (!grid || !leftBtn || !rightBtn) return;

  const cardWidth = 340 + 32; // card max-width + gap

  leftBtn.addEventListener('click', () => {
    grid.scrollBy({ left: -cardWidth, behavior: 'smooth' });
  });
  rightBtn.addEventListener('click', () => {
    grid.scrollBy({ left: cardWidth, behavior: 'smooth' });
  });

  const cards = grid.querySelectorAll('.product-card');
  if (progressContainer) {
    progressContainer.innerHTML = '';
    cards.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.className = `scroll-dot${i === 0 ? ' active' : ''}`;
      dot.addEventListener('click', () => {
        cards[i].scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      });
      progressContainer.appendChild(dot);
    });
  }

  function animateCards() {
    const gridRect = grid.getBoundingClientRect();
    const centerX = gridRect.left + gridRect.width / 2;

    cards.forEach((card) => {
      card.classList.add('scroll-animate');
      const cardRect = card.getBoundingClientRect();
      const cardCenter = cardRect.left + cardRect.width / 2;
      const distance = cardCenter - centerX;
      const maxDistance = gridRect.width / 2;
      const ratio = Math.max(-1, Math.min(1, distance / maxDistance));

      card.style.setProperty('--rotate', `${ratio * 8}deg`);
      card.style.setProperty('--card-scale', 1 - Math.abs(ratio) * 0.1);
      card.style.setProperty('--card-opacity', 1 - Math.abs(ratio) * 0.25);
      card.style.setProperty('--shift', `${ratio * -15}px`);
    });

    leftBtn.classList.toggle('hidden', grid.scrollLeft <= 10);
    rightBtn.classList.toggle('hidden', grid.scrollLeft >= grid.scrollWidth - grid.clientWidth - 10);

    if (progressContainer) {
      const dots = progressContainer.querySelectorAll('.scroll-dot');
      const scrollRatio = grid.scrollLeft / (grid.scrollWidth - grid.clientWidth || 1);
      const activeIndex = Math.round(scrollRatio * (cards.length - 1));
      dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === activeIndex);
      });
    }
  }

  grid.addEventListener('scroll', animateCards, { passive: true });
  requestAnimationFrame(animateCards);
}

function setupContactForm() {
  const form = document.getElementById('inquiry-form');
  if (!form) return;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {
      name: document.getElementById('name').value,
      email: document.getElementById('email').value,
      phone: document.getElementById('phone').value,
      subject: document.getElementById('subject').value,
      message: document.getElementById('message').value,
    };
    const result = await submitInquiry(data);
    showToast(result ? 'Inquiry submitted successfully!' : 'Thanks! We will get back to you soon.', 'success');
    form.reset();
  });
}

function animateCounters() {
  const counters = document.querySelectorAll('[data-count]');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.count);
        let current = 0;
        const step = Math.max(1, Math.floor(target / 60));
        const timer = setInterval(() => {
          current += step;
          if (current >= target) {
            current = target;
            clearInterval(timer);
          }
          el.textContent = current.toLocaleString() + (target === 2 ? 'M+' : '+');
        }, 30);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(c => observer.observe(c));
}

// ===== Product Detail Page =====
function renderProductDetail(main, product) {
  const productId = product.id || product._id;
  const priceNum = parseInt(String(product.price || '0').replace(/,/g, ''));
  const sizes = ['28', '30', '32', '34', '36', '38', '40', '42'];

  // Related products (same category, excluding current)
  const related = products.filter(p => {
    const pId = p.id || p._id;
    return p.category === product.category && String(pId) !== String(productId);
  }).slice(0, 3);

  main.innerHTML = `
  <section class="pdp" id="product-detail">
    <div class="pdp-breadcrumb reveal">
      <a href="#products" class="pdp-back"><i class="fas fa-arrow-left"></i> Back to Products</a>
      <span class="pdp-crumb">Home / Products / <strong>${product.name}</strong></span>
    </div>

    <div class="pdp-grid">
      <!-- Image Column -->
      <div class="pdp-image-col reveal">
        <div class="pdp-image-main">
          ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ''}
          <img src="${product.image || '../src/assets/pants/hero-pants.png'}" alt="${product.name}" />
        </div>
      </div>

      <!-- Info Column -->
      <div class="pdp-info-col reveal">
        <span class="pdp-category">${product.category || 'Pants'}</span>
        <h1 class="pdp-title">${product.name || 'Untitled Product'}</h1>
        <div class="pdp-rating">
          <div class="pdp-stars">
            <i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star-half-alt"></i>
          </div>
          <span class="pdp-rating-text">4.5 (128 reviews)</span>
        </div>
        <div class="pdp-price">
          <span class="pdp-price-current">Rs. ${product.price || '0'}</span>
          <span class="pdp-price-unit">/piece</span>
        </div>
        <p class="pdp-description">${product.description || ''}</p>

        <div class="pdp-divider"></div>

        <div class="pdp-option-group">
          <h4>Select Size</h4>
          <div class="pdp-sizes" id="pdp-sizes">
            ${sizes.map((s, i) => `<button class="pdp-size-btn${i === 2 ? ' active' : ''}" data-size="${s}">${s}</button>`).join('')}
          </div>
        </div>

        <div class="pdp-option-group">
          <h4>Quantity</h4>
          <div class="pdp-qty-wrap">
            <button class="pdp-qty-btn" id="pdp-qty-minus">−</button>
            <span class="pdp-qty-value" id="pdp-qty-value">1</span>
            <button class="pdp-qty-btn" id="pdp-qty-plus">+</button>
          </div>
        </div>

        <div class="pdp-actions">
          <button class="pdp-btn-cart" id="pdp-add-cart">
            <i class="fas fa-shopping-bag"></i> Add to Cart
          </button>
          <button class="pdp-btn-buy" id="pdp-buy-now">
            <i class="fas fa-bolt"></i> Buy Now
          </button>
        </div>

        <div class="pdp-features">
          <div class="pdp-feature-item"><i class="fas fa-truck"></i> Free shipping on orders above Rs. 5,000</div>
          <div class="pdp-feature-item"><i class="fas fa-undo-alt"></i> 7-day easy returns</div>
          <div class="pdp-feature-item"><i class="fas fa-shield-alt"></i> 100% genuine product</div>
        </div>
      </div>
    </div>

    ${related.length > 0 ? `
    <div class="pdp-related">
      <div class="section-header reveal">
        <span class="section-label">You May Also Like</span>
        <h2 class="section-title">Related Products</h2>
      </div>
      <div class="products-grid pdp-related-grid" id="pdp-related-products"></div>
    </div>` : ''}
  </section>`;

  // Setup interactive features
  setupProductDetailInteractions(product, related);
}

function setupProductDetailInteractions(product, related) {
  let qty = 1;
  const qtyValue = document.getElementById('pdp-qty-value');

  // Quantity controls
  document.getElementById('pdp-qty-minus')?.addEventListener('click', () => {
    if (qty > 1) { qty--; qtyValue.textContent = qty; }
  });
  document.getElementById('pdp-qty-plus')?.addEventListener('click', () => {
    if (qty < 99) { qty++; qtyValue.textContent = qty; }
  });

  // Size selector
  document.getElementById('pdp-sizes')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.pdp-size-btn');
    if (!btn) return;
    document.querySelectorAll('.pdp-size-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });

  // Add to cart
  document.getElementById('pdp-add-cart')?.addEventListener('click', () => {
    for (let i = 0; i < qty; i++) addToCart(product);
    const btn = document.getElementById('pdp-add-cart');
    btn.innerHTML = '<i class="fas fa-check"></i> Added!';
    btn.style.background = '#2d8a56';
    setTimeout(() => {
      btn.innerHTML = '<i class="fas fa-shopping-bag"></i> Add to Cart';
      btn.style.background = '';
    }, 1500);
  });

  // Buy now
  document.getElementById('pdp-buy-now')?.addEventListener('click', () => {
    for (let i = 0; i < qty; i++) addToCart(product);
    window.location.hash = '#checkout';
  });

  // Related products
  if (related.length > 0) {
    const relatedContainer = document.getElementById('pdp-related-products');
    if (relatedContainer) {
      const cards = related.map(p => {
        const card = createProductCard(p);
        card.style.cursor = 'pointer';
        card.addEventListener('click', (e) => {
          if (e.target.closest('.btn-add-cart')) return;
          window.location.hash = `#product/${p.id || p._id}`;
        });
        return card;
      });
      relatedContainer.replaceChildren(...cards);
    }
  }

}

function initScrollReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
  document.querySelectorAll('.reveal:not(.visible)').forEach(el => observer.observe(el));
}

function renderOrderSummary() {
  const total = getCartTotal();
  const shipping = total > 5000 ? 0 : 199;
  const tax = Math.round(total * 0.18);
  const grandTotal = total + shipping + tax;

  const itemsContainer = document.getElementById('order-summary-items');
  itemsContainer.replaceChildren(...cart.map((item) => {
    const row = document.createElement('div');
    row.className = 'order-summary-item';

    const image = document.createElement('img');
    image.src = item.image;
    image.alt = item.name;

    const info = document.createElement('div');
    info.className = 'item-info';
    const title = document.createElement('h4');
    title.textContent = item.name;
    const quantity = document.createElement('p');
    quantity.textContent = `Qty: ${item.quantity}`;
    info.append(title, quantity);

    const price = document.createElement('span');
    price.className = 'item-price';
    price.textContent = formatMoney(item.price * item.quantity);

    row.append(image, info, price);
    return row;
  }));

  document.getElementById('summary-subtotal').textContent = formatMoney(total);
  document.getElementById('summary-shipping').textContent = shipping === 0 ? 'FREE' : formatMoney(shipping);
  document.getElementById('summary-tax').textContent = formatMoney(tax);
  document.getElementById('summary-total').textContent = formatMoney(grandTotal);
  document.getElementById('pay-button-label').textContent = `Pay ${formatMoney(grandTotal)}`;
}

function setupCheckout() {
  let selectedMethod = 'card';

  document.getElementById('payment-methods')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.payment-method-btn');
    if (!btn) return;
    document.querySelectorAll('.payment-method-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    selectedMethod = btn.dataset.method;
    document.querySelectorAll('.payment-form-panel').forEach(p => p.classList.remove('active'));
    document.getElementById(`panel-${selectedMethod}`)?.classList.add('active');
  });

  document.querySelector('.upi-options')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.upi-option');
    if (!btn) return;
    document.querySelectorAll('.upi-option').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });

  const cardNumInput = document.getElementById('card-number');
  const cardNameInput = document.getElementById('card-name');
  const cardExpInput = document.getElementById('card-expiry');

  cardNumInput?.addEventListener('input', (e) => {
    let v = e.target.value.replace(/\D/g, '').substring(0, 16);
    v = v.replace(/(.{4})/g, '$1 ').trim();
    e.target.value = v;
    document.getElementById('card-display-num').textContent = v || '**** **** **** ****';
    const icon = document.querySelector('.card-type-icon i');
    const first = v.charAt(0);
    if (first === '4') icon.className = 'fab fa-cc-visa';
    else if (first === '5') icon.className = 'fab fa-cc-mastercard';
    else if (first === '3') icon.className = 'fab fa-cc-amex';
    else icon.className = 'fab fa-cc-visa';
  });

  cardNameInput?.addEventListener('input', (e) => {
    document.getElementById('card-display-name').textContent = e.target.value.toUpperCase() || 'YOUR NAME';
  });

  cardExpInput?.addEventListener('input', (e) => {
    let v = e.target.value.replace(/\D/g, '').substring(0, 4);
    if (v.length > 2) v = v.substring(0, 2) + '/' + v.substring(2);
    e.target.value = v;
    document.getElementById('card-display-exp').textContent = v || 'MM/YY';
  });

  document.getElementById('btn-pay')?.addEventListener('click', async () => {
    const name = document.getElementById('ch-name')?.value;
    const email = document.getElementById('ch-email')?.value;
    if (!name || !email) {
      showToast('Please fill in your shipping details', 'error');
      return;
    }

    const total = getCartTotal();
    const shipping = total > 5000 ? 0 : 199;
    const tax = Math.round(total * 0.18);
    const codFee = selectedMethod === 'cod' ? 49 : 0;
    const grandTotal = total + shipping + tax + codFee;

    const overlay = document.createElement('div');
    overlay.className = 'payment-processing';
    overlay.innerHTML = await loadComponentHtml(new URL('../components/paymentProcessing.html', import.meta.url));
    document.body.appendChild(overlay);

    await new Promise(r => setTimeout(r, 2500));

    const orderData = {
      customer: {
        name, email,
        phone: document.getElementById('ch-phone')?.value || '',
        address: {
          street: document.getElementById('ch-street')?.value || '',
          city: document.getElementById('ch-city')?.value || '',
          state: document.getElementById('ch-state')?.value || '',
          pincode: document.getElementById('ch-pincode')?.value || '',
        }
      },
      items: cart.map(i => ({ productId: String(i.id), name: i.name, price: i.price, quantity: i.quantity, image: i.image })),
      totalAmount: grandTotal,
      payment: { method: selectedMethod },
    };

    const result = await placeOrder(orderData);
    overlay.remove();

    if (result && result.status === 'completed') {
      const orderItems = orderData.items;
      const orderTotal = grandTotal;
      const orderShipping = shipping;
      const orderTax = tax;
      const orderSubtotal = total;
      cart = [];
      saveCart();
      await renderOrderSuccess(name, email, selectedMethod, grandTotal, result, { items: orderItems, subtotal: orderSubtotal, shipping: orderShipping, tax: orderTax, phone: orderData.customer.phone });
    } else {
      showToast(result?.message || 'Payment failed. Please try again.', 'error');
    }
  });
}

async function loadComponentHtml(path) {
  const response = await fetch(path);
  return response.text();
}

async function renderOrderSuccess(name, email, selectedMethod, grandTotal, result, orderInfo = {}) {
  const main = document.getElementById('main-content');
  const template = document.createElement('template');
  template.innerHTML = await loadPage('orderSuccess');
  const page = template.content.firstElementChild.cloneNode(true);

  page.querySelector('[data-value="thank-you"]').textContent = `Thank you for your purchase, ${name}!`;
  page.querySelector('[data-value="email-confirmation"]').textContent = `A confirmation email has been sent to ${email}`;
  page.querySelector('[data-value="order-id"]').textContent = result.orderId;
  page.querySelector('[data-value="transaction-id"]').textContent = result.transactionId;
  page.querySelector('[data-value="payment-method"]').textContent = selectedMethod.toUpperCase();
  page.querySelector('[data-value="amount-paid"]').textContent = formatMoney(grandTotal);

  main.replaceChildren(page);

  // Automatically trigger WhatsApp receipt
  const items = orderInfo.items || [];
  let msg = `🧾 *PANTS MASTERS - ORDER RECEIPT*\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━━━\n\n`;
  msg += `📋 *Order ID:* ${result.orderId}\n`;
  msg += `🔖 *Transaction ID:* ${result.transactionId}\n`;
  msg += `💳 *Payment:* ${selectedMethod.toUpperCase()}\n`;
  msg += `📅 *Date:* ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}\n\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `📦 *ORDER ITEMS*\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━━━\n\n`;
  items.forEach((item, i) => {
    msg += `${i + 1}. *${item.name}*\n`;
    msg += `   Qty: ${item.quantity} × ${formatMoney(item.price)}\n`;
    msg += `   Subtotal: ${formatMoney(item.price * item.quantity)}\n\n`;
  });
  msg += `━━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `💰 *BILLING SUMMARY*\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━━━\n\n`;
  msg += `   Subtotal: ${formatMoney(orderInfo.subtotal || 0)}\n`;
  msg += `   Shipping: ${orderInfo.shipping === 0 ? 'FREE' : formatMoney(orderInfo.shipping || 0)}\n`;
  msg += `   Tax (18%): ${formatMoney(orderInfo.tax || 0)}\n\n`;
  msg += `   *TOTAL PAID: ${formatMoney(grandTotal)}*\n\n`;
  msg += `━━━━━━━━━━━━━━━━━━━━━━\n`;
  msg += `Thank you for shopping with Pants Masters! 🙏\n`;
  msg += `For support: info@pantsmasters.com`;

  const rawPhone = orderInfo.phone || '';
  let cleanPhone = rawPhone.replace(/\D/g, ''); // leaves only digits
  if (cleanPhone.length === 10) {
    // Assume Indian phone number if 10 digits and prepend country code 91
    cleanPhone = '91' + cleanPhone;
  }

  const encoded = encodeURIComponent(msg);
  const waUrl = cleanPhone ? `https://wa.me/${cleanPhone}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
  
  const waWindow = window.open(waUrl, '_blank');
  if (!waWindow) {
    showToast('WhatsApp receipt popup blocked. Please allow popups to receive it instantly.', 'error');
  } else {
    showToast('Receipt sent automatically via WhatsApp!', 'success');
  }
}

function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

// ===== Start =====
document.addEventListener('DOMContentLoaded', init);
