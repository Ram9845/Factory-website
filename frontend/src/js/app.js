// ===== Pants Masters - Main App =====
import { renderNavbar, updateNavbarAuth } from '../components/navbar.js';
import { createProductCard, loadProductCardTemplate } from '../components/productCard.js';
import { getProducts, createProduct, getAllOrders, updateOrder, deleteOrder, submitInquiry, placeOrder, signup, login, googleAuth, setAuthData, getStoredUser, isLoggedIn, clearAuthData } from './api.js';

const PAGE_PATHS = {
  home: new URL('../pages/home.html', import.meta.url),
  products: new URL('../pages/products.html', import.meta.url),
  contact: new URL('../pages/contact.html', import.meta.url),
  checkout: new URL('../pages/checkout.html', import.meta.url),
  orderSuccess: new URL('../pages/orderSuccess.html', import.meta.url),
  login: new URL('../pages/login.html', import.meta.url),
};

const INLINE_PAGES = {
  home: `<section class="hero" id="home"><div class="hero-content"><span class="hero-badge">Pants Masters</span><h1 class="hero-title">Premium<br>Pants for All</h1><p class="hero-subtitle">From formal trousers to casual chinos Ã¢â‚¬â€ premium pants manufacturing since 1995. Every stitch tells a story of quality, durability, and timeless style.</p><div class="hero-actions"><a href="#products" class="btn-primary">Explore Collection <i class="fas fa-arrow-right"></i></a></div></div><div class="hero-image"><img src="../src/assets/pants/hero-pants.png" alt="Premium Pants" /></div></section><section class="section" id="about"><div class="section-header reveal"><span class="section-label">Why Choose Us</span><h2 class="section-title">Crafted With Passion</h2><p class="section-desc">Three decades of expertise in manufacturing premium pants Ã¢â‚¬â€ from formal trousers to everyday chinos.</p></div><div class="features-grid"><div class="feature-card reveal"><div class="feature-icon"><i class="fas fa-gem"></i></div><h3 class="feature-title">Premium Fabrics</h3><p class="feature-text">Sourced from the finest mills worldwide Ã¢â‚¬â€ cotton twill, linen blends, stretch fabrics for exceptional quality and comfort.</p></div><div class="feature-card reveal"><div class="feature-icon"><i class="fas fa-cut"></i></div><h3 class="feature-title">Expert Craftsmanship</h3><p class="feature-text">Every pair is meticulously constructed by skilled artisans with decades of tailoring experience.</p></div><div class="feature-card reveal"><div class="feature-icon"><i class="fas fa-leaf"></i></div><h3 class="feature-title">Sustainable Process</h3><p class="feature-text">Eco-friendly manufacturing with reduced water usage and responsible sourcing of materials.</p></div><div class="feature-card reveal"><div class="feature-icon"><i class="fas fa-truck"></i></div><h3 class="feature-title">Bulk Orders</h3><p class="feature-text">From 100 to 100,000 units. Wholesale pricing with reliable delivery timelines for all pant styles.</p></div></div></section><section class="section" id="featured"><div class="section-header reveal"><span class="section-label">Our Collection</span><h2 class="section-title">Featured Products</h2><p class="section-desc">Explore our most popular styles crafted with precision and care.</p></div><div class="products-grid" id="featured-products"></div></section>`,
  products: `<section class="section" style="padding-top: 8rem;" id="products"><div class="section-header reveal"><span class="section-label">Our Collection</span><h2 class="section-title">All Pants</h2><p class="section-desc">Browse our complete range of premium pants Ã¢â‚¬â€ formal trousers, chinos, and more.</p></div><div class="filter-bar reveal" id="filter-bar"></div><div class="products-carousel-wrapper"><button class="carousel-arrow left" id="scroll-left" aria-label="Scroll left"><i class="fas fa-chevron-left"></i></button><div class="products-grid" id="all-products"></div><button class="carousel-arrow right" id="scroll-right" aria-label="Scroll right"><i class="fas fa-chevron-right"></i></button></div><div class="scroll-progress" id="scroll-progress"></div></section>`,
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
  desc.textContent = 'Browse our complete range of premium pants Ã¢â‚¬â€ formal trousers, chinos, and more.';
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

// ===== Cart State (B2B Ã¢â‚¬â€ size breakdowns) =====
let cart = JSON.parse(localStorage.getItem('dm_cart') || '[]');

function saveCart() {
  localStorage.setItem('dm_cart', JSON.stringify(cart));
  updateCartBadge();
  renderCartSidebar();
}

// Add a bulk order (multiple sizes) to cart
function addBulkToCart(product, sizeBreakdown) {
  // sizeBreakdown = { "28": 15, "30": 20, "34": 12 }
  const productId = product.id || product._id;
  const priceNum = typeof product.price === 'number' ? product.price : parseInt(String(product.price || '0').replace(/[^0-9]/g, '')) || 0;
  const totalPieces = Object.values(sizeBreakdown).reduce((s, q) => s + q, 0);
  if (totalPieces === 0) return;

  const existing = cart.find(i => i.id === productId);
  if (existing) {
    // Merge sizes
    for (const [size, qty] of Object.entries(sizeBreakdown)) {
      existing.sizes[size] = (existing.sizes[size] || 0) + qty;
    }
  } else {
    cart.push({
      id: productId,
      name: product.name,
      category: product.category,
      price: priceNum,
      image: product.image,
      sizes: { ...sizeBreakdown },
    });
  }
  saveCart();
  showToast(`${product.name} Ã¢â‚¬â€ ${totalPieces} pcs added to cart!`, 'success');
}

// Legacy single-item add (for featured products on home page)
function addToCart(product) {
  const productId = product.id || product._id;
  const priceNum = typeof product.price === 'number' ? product.price : parseInt(String(product.price || '0').replace(/[^0-9]/g, '')) || 0;
  const existing = cart.find(i => i.id === productId);
  if (existing) {
    // Add 1 to the first available size or 'OS'
    const firstSize = Object.keys(existing.sizes)[0] || 'OS';
    existing.sizes[firstSize] = (existing.sizes[firstSize] || 0) + 1;
  } else {
    cart.push({
      id: productId,
      name: product.name,
      category: product.category,
      price: priceNum,
      image: product.image,
      sizes: { 'OS': 1 },
    });
  }
  saveCart();
  showToast(`${product.name} added to cart!`, 'success');
}

function removeFromCart(id) {
  cart = cart.filter(i => i.id !== id);
  saveCart();
}

function getCartTotal() {
  return cart.reduce((s, item) => {
    const totalPieces = Object.values(item.sizes).reduce((a, q) => a + q, 0);
    return s + item.price * totalPieces;
  }, 0);
}

function getCartCount() {
  return cart.reduce((s, item) => {
    return s + Object.values(item.sizes).reduce((a, q) => a + q, 0);
  }, 0);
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

  // Size breakdown
  const sizeList = document.createElement('div');
  sizeList.className = 'cart-size-breakdown';
  const totalPieces = Object.values(item.sizes).reduce((a, q) => a + q, 0);
  for (const [size, qty] of Object.entries(item.sizes)) {
    if (qty > 0) {
      const tag = document.createElement('span');
      tag.className = 'cart-size-tag';
      tag.textContent = size === 'OS' ? `${qty} pcs` : `${size} Ãƒâ€” ${qty}`;
      sizeList.appendChild(tag);
    }
  }

  const price = document.createElement('p');
  price.className = 'cart-item-price';
  price.textContent = `${formatMoney(item.price * totalPieces)} (${totalPieces} pcs)`;

  info.append(title, category, sizeList, price);

  const remove = document.createElement('button');
  remove.className = 'cart-item-remove';
  remove.appendChild(createIcon('fas fa-trash-alt'));
  remove.addEventListener('click', () => removeFromCart(item.id));

  row.append(imageWrap, info, remove);
  return row;
}

// ===== Local Product Data (B2B Wholesale Ã¢â‚¬â€ fallback when API unavailable) =====
const LOCAL_PRODUCTS = [
  // Ã¢â€â‚¬Ã¢â€â‚¬ Formal Ã¢â€â‚¬Ã¢â€â‚¬
  {
    id: 1, name: 'Navy Formal Trousers', sku: 'PM-FRM-001', category: 'Formal',
    fabric: 'Cotton Blend Twill', gsm: 280,
    description: 'Classic navy blue formal trousers with a tailored straight fit. Premium cotton-blend fabric with crease-resistant finish. Ideal for corporate uniforms and bulk office-wear orders.',
    price: 1800, image: '../src/assets/pants/navy-formal-trousers.png',
    gallery: ['../src/assets/pants/navy-formal-trousers.png', '../src/assets/pants/navy-folded.png', '../src/assets/pants/navy-back-view.png'],
    availableColors: ['#1a2744', '#4a5568', '#2d3748'], colorNames: ['Navy', 'Charcoal', 'Dark Slate'],
    sizes: ['28','30','32','34','36','38','40','42'], moq: 50
  },
  {
    id: 3, name: 'Sage Green Trousers', sku: 'PM-FRM-002', category: 'Formal',
    fabric: 'Lightweight Poly-Cotton', gsm: 240,
    description: 'Elegant sage green formal pants with a modern slim silhouette. Lightweight fabric perfect for warm weather. Great for hospitality and event uniforms.',
    price: 1650, image: '../src/assets/pants/sage-green-trousers.png',
    gallery: ['../src/assets/pants/sage-green-trousers.png', '../src/assets/pants/green-folded.png'],
    availableColors: ['#8fbc8f', '#556b2f', '#6b8e23'], colorNames: ['Sage', 'Olive', 'Yellow Green'],
    sizes: ['28','30','32','34','36','38','40','42'], moq: 50
  },
  {
    id: 5, name: 'Teal Formal Suit Pants', sku: 'PM-FRM-003', category: 'Formal',
    fabric: 'Wool-Blend Suiting', gsm: 300,
    description: 'Dark teal formal pants ideal for business suits. Premium pressed finish with sharp creases. Perfect for luxury brand wholesale partnerships.',
    price: 2200, image: '../src/assets/pants/teal-formal-pants.png',
    gallery: ['../src/assets/pants/teal-formal-pants.png', '../src/assets/pants/teal-folded.png'],
    availableColors: ['#2c6e6e', '#1a2744', '#3d3d3d'], colorNames: ['Teal', 'Navy', 'Charcoal'],
    sizes: ['28','30','32','34','36','38','40','42'], moq: 30
  },
  {
    id: 11, name: 'Khaki Pleated Trousers', sku: 'PM-FRM-004', category: 'Formal',
    fabric: 'Cotton Twill', gsm: 260,
    description: 'Classic khaki pleated formal trousers. Timeless design with traditional front pleats for a refined look. Bulk orders welcome for school and institutional uniforms.',
    price: 1750, image: '../src/assets/pants/khaki-folded.png',
    gallery: ['../src/assets/pants/khaki-folded.png', '../src/assets/pants/khaki-chinos.png'],
    availableColors: ['#c3b091', '#d2b48c', '#8b7d6b'], colorNames: ['Khaki', 'Tan', 'Taupe'],
    sizes: ['28','30','32','34','36','38','40','42'], moq: 50
  },

  // Ã¢â€â‚¬Ã¢â€â‚¬ Casual Ã¢â€â‚¬Ã¢â€â‚¬
  {
    id: 8, name: 'Chocolate Brown Trousers', sku: 'PM-CSL-001', category: 'Casual',
    fabric: 'Brushed Cotton Twill', gsm: 250,
    description: 'Rich chocolate brown casual trousers with a relaxed straight fit. Soft brushed cotton for ultimate comfort. Popular for retail and private label brands.',
    price: 1250, image: '../src/assets/pants/brown-folded.png',
    gallery: ['../src/assets/pants/brown-folded.png'],
    availableColors: ['#5c3d2e', '#8b6f47', '#3e2c1c'], colorNames: ['Chocolate', 'Caramel', 'Espresso'],
    sizes: ['28','30','32','34','36','38','40','42'], moq: 50
  },
  {
    id: 10, name: 'Sage Green Casual Pants', sku: 'PM-CSL-002', category: 'Casual',
    fabric: 'Cotton-Linen Blend', gsm: 220,
    description: 'Light sage green casual pants in a relaxed fit. Breathable cotton-linen blend for warm seasons. Trending color for summer wholesale collections.',
    price: 1300, image: '../src/assets/pants/green-folded.png',
    gallery: ['../src/assets/pants/green-folded.png', '../src/assets/pants/sage-green-trousers.png'],
    availableColors: ['#8fbc8f', '#6b8e23', '#9acd32'], colorNames: ['Sage', 'Olive Green', 'Yellow Green'],
    sizes: ['28','30','32','34','36','38','40','42'], moq: 50
  },
  {
    id: 6, name: 'Navy Tailored Casual', sku: 'PM-CSL-003', category: 'Casual',
    fabric: 'Stretch Cotton Twill', gsm: 260,
    description: 'Sharp tailored-fit navy trousers with back-pocket detail. Comfortable stretch fabric with elegant drape. Perfect bridge between casual and smart wear.',
    price: 1500, image: '../src/assets/pants/navy-back-view.png',
    gallery: ['../src/assets/pants/navy-back-view.png', '../src/assets/pants/navy-folded.png'],
    availableColors: ['#1a2744', '#2d3f5e', '#4a6fa5'], colorNames: ['Navy', 'Steel Blue', 'French Blue'],
    sizes: ['28','30','32','34','36','38','40','42'], moq: 40
  },
  {
    id: 12, name: 'Dark Teal Slim Pants', sku: 'PM-CSL-004', category: 'Casual',
    fabric: 'Cotton Spandex', gsm: 270,
    description: 'Sleek dark teal slim-fit pants with a modern edge. Perfect for fashion-forward retail collections and private label brands.',
    price: 1600, image: '../src/assets/pants/teal-folded.png',
    gallery: ['../src/assets/pants/teal-folded.png', '../src/assets/pants/teal-formal-pants.png'],
    availableColors: ['#2c6e6e', '#1a4f4f', '#3d8b8b'], colorNames: ['Dark Teal', 'Deep Teal', 'Teal'],
    sizes: ['28','30','32','34','36','38','40','42'], moq: 40
  },

  // Ã¢â€â‚¬Ã¢â€â‚¬ Chinos Ã¢â€â‚¬Ã¢â€â‚¬
  {
    id: 2, name: 'Khaki Classic Chinos', sku: 'PM-CHN-001', category: 'Chinos',
    fabric: 'Soft-Washed Cotton Twill', gsm: 240,
    description: 'Timeless khaki chinos in a comfortable regular fit. Soft-washed cotton twill for all-day comfort. Best-seller for wholesale and B2B uniform orders.',
    price: 1200, image: '../src/assets/pants/khaki-chinos.png',
    gallery: ['../src/assets/pants/khaki-chinos.png', '../src/assets/pants/khaki-folded.png'],
    availableColors: ['#c3b091', '#d2b48c', '#bdb76b'], colorNames: ['Khaki', 'Tan', 'Dark Khaki'],
    sizes: ['28','30','32','34','36','38','40','42'], moq: 50
  },
  {
    id: 4, name: 'Teal Blue Chinos', sku: 'PM-CHN-002', category: 'Chinos',
    fabric: 'Stretch Cotton Twill', gsm: 250,
    description: 'Relaxed-fit teal blue chinos with stretch comfort. Perfect for smart casual everyday wear. Vibrant color options for retail brands.',
    price: 1350, image: '../src/assets/pants/teal-blue-chinos.png',
    gallery: ['../src/assets/pants/teal-blue-chinos.png', '../src/assets/pants/teal-folded.png'],
    availableColors: ['#367588', '#5f9ea0', '#2e8b87'], colorNames: ['Teal Blue', 'Cadet Blue', 'Dark Cyan'],
    sizes: ['28','30','32','34','36','38','40','42'], moq: 50
  },
  {
    id: 7, name: 'Steel Blue Slim Chinos', sku: 'PM-CHN-003', category: 'Chinos',
    fabric: 'Cotton Elastane Twill', gsm: 245,
    description: 'Modern slim-fit chinos in steel blue. Versatile style that transitions seamlessly from office to evening. Premium quality for wholesale distribution.',
    price: 1400, image: '../src/assets/pants/steel-blue-folded.png',
    gallery: ['../src/assets/pants/steel-blue-folded.png', '../src/assets/pants/navy-folded.png'],
    availableColors: ['#4682b4', '#5f9ea0', '#708090'], colorNames: ['Steel Blue', 'Cadet Blue', 'Slate Grey'],
    sizes: ['28','30','32','34','36','38','40','42'], moq: 40
  },
  {
    id: 9, name: 'Navy Premium Chinos', sku: 'PM-CHN-004', category: 'Chinos',
    fabric: 'Wrinkle-Free Cotton', gsm: 260,
    description: 'Premium navy chinos with wrinkle-free technology. Travel-friendly fabric that stays crisp all day. High demand in wholesale market.',
    price: 1550, image: '../src/assets/pants/navy-folded.png',
    gallery: ['../src/assets/pants/navy-folded.png', '../src/assets/pants/navy-formal-trousers.png'],
    availableColors: ['#1a2744', '#2d3f5e', '#191970'], colorNames: ['Navy', 'Steel Navy', 'Midnight'],
    sizes: ['28','30','32','34','36','38','40','42'], moq: 50
  },

  // Ã¢â€â‚¬Ã¢â€â‚¬ Jeans Ã¢â€â‚¬Ã¢â€â‚¬
  {
    id: 13, name: 'Classic Indigo Jeans', sku: 'PM-JNS-001', category: 'Jeans',
    fabric: 'Rigid Denim', gsm: 380,
    description: 'Authentic classic indigo wash jeans with a straight fit. Rigid denim that softens with wear. The timeless wholesale staple for any denim collection.',
    price: 1450, image: '../src/assets/jeans/classic-indigo.png',
    gallery: ['../src/assets/jeans/classic-indigo.png', '../src/assets/jeans/hero-jeans.png'],
    availableColors: ['#3b5998', '#191970', '#1a237e'], colorNames: ['Indigo', 'Dark Indigo', 'Deep Indigo'],
    sizes: ['28','30','32','34','36','38','40','42'], moq: 100
  },
  {
    id: 14, name: 'Black Slim Fit Jeans', sku: 'PM-JNS-002', category: 'Jeans',
    fabric: 'Stretch Denim', gsm: 350,
    description: 'Sleek black slim-fit jeans with 2% elastane for stretch comfort. Clean finish, no distressing. Top wholesale demand for retail chains.',
    price: 1350, image: '../src/assets/jeans/black-slim.png',
    gallery: ['../src/assets/jeans/black-slim.png'],
    availableColors: ['#1a1a1a', '#2d2d2d', '#404040'], colorNames: ['Jet Black', 'Charcoal Black', 'Soft Black'],
    sizes: ['28','30','32','34','36','38','40','42'], moq: 100
  },
  {
    id: 15, name: 'Light Wash Distressed', sku: 'PM-JNS-003', category: 'Jeans',
    fabric: 'Washed Denim', gsm: 340,
    description: 'Trendy light wash jeans with subtle distressing. Fashion-forward design for youth retail brands. High turnover wholesale item.',
    price: 1500, image: '../src/assets/jeans/light-distressed.png',
    gallery: ['../src/assets/jeans/light-distressed.png', '../src/assets/jeans/classic-indigo.png'],
    availableColors: ['#87ceeb', '#b0c4de', '#6495ed'], colorNames: ['Light Wash', 'Stone Wash', 'Sky Wash'],
    sizes: ['28','30','32','34','36','38','40','42'], moq: 80
  },
  {
    id: 16, name: 'Raw Selvedge Denim', sku: 'PM-JNS-004', category: 'Jeans',
    fabric: 'Raw Selvedge Denim', gsm: 420,
    description: 'Premium raw selvedge denim jeans. Unwashed, self-edge construction for the denim purist. High-end wholesale for boutique and premium brands.',
    price: 2400, image: '../src/assets/jeans/raw-selvedge.png',
    gallery: ['../src/assets/jeans/raw-selvedge.png', '../src/assets/jeans/classic-indigo.png'],
    availableColors: ['#191970', '#0d1b2a', '#1b2838'], colorNames: ['Raw Indigo', 'Midnight', 'Ink Blue'],
    sizes: ['28','30','32','34','36','38','40','42'], moq: 30
  },
  {
    id: 17, name: 'Bootcut Classic Jeans', sku: 'PM-JNS-005', category: 'Jeans',
    fabric: 'Mid-Weight Denim', gsm: 360,
    description: 'Classic bootcut silhouette in medium indigo wash. Timeless fit that never goes out of style. Consistent wholesale best-seller across regions.',
    price: 1550, image: '../src/assets/jeans/bootcut-classic.png',
    gallery: ['../src/assets/jeans/bootcut-classic.png', '../src/assets/jeans/hero-jeans.png'],
    availableColors: ['#3b5998', '#4169e1', '#2c3e50'], colorNames: ['Medium Indigo', 'Royal Blue', 'Dark Denim'],
    sizes: ['28','30','32','34','36','38','40','42'], moq: 80
  }
];

// ===== App Logic =====
let products = [...LOCAL_PRODUCTS];

async function refreshAllProducts() {
  const customLocal = JSON.parse(localStorage.getItem('dm_custom_products') || '[]');
  const apiProducts = await getProducts();
  const merged = [...customLocal];
  const seenIds = new Set(merged.map(p => String(p.id || p._id)));

  if (apiProducts && apiProducts.length) {
    apiProducts.forEach(p => {
      const pid = String(p.id || p._id);
      if (!seenIds.has(pid)) {
        seenIds.add(pid);
        merged.push(p);
      }
    });
  }

  LOCAL_PRODUCTS.forEach(lp => {
    const lpid = String(lp.id || lp._id);
    if (!seenIds.has(lpid)) {
      seenIds.add(lpid);
      merged.push(lp);
    }
  });

  products = merged;
  return products;
}

async function init() {
  await Promise.all([
    renderNavbar(),
    loadProductCardTemplate(),
  ]);

  window.addEventListener('add-to-cart', (e) => addToCart(e.detail));
  window.addEventListener('hashchange', route);

  await refreshAllProducts();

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
    renderB2BProductsPage(main);
  } else if (hash.startsWith('#contact')) {
    main.innerHTML = await loadPage('contact');
    setupContactForm();
  } else if (hash.startsWith('#admin')) {
    await renderAdminPage(main);
  } else {
    main.innerHTML = await loadPage('home');
    renderB2BFeaturedCarousels();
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

  // Inject Admin Owner Switch button
  if (loginForm && !document.getElementById('btn-admin-quick-login')) {
    const adminSwitchBtn = document.createElement('button');
    adminSwitchBtn.type = 'button';
    adminSwitchBtn.id = 'btn-admin-quick-login';
    adminSwitchBtn.className = 'btn-admin-quick';
    adminSwitchBtn.style.cssText = 'width: 100%; margin-top: 1rem; padding: 0.75rem; border-radius: 12px; background: rgba(201,169,110,0.15); color: #c9a96e; border: 1px dashed #c9a96e; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 0.5rem; transition: all 0.2s;';
    adminSwitchBtn.innerHTML = '<i class="fas fa-crown"></i> Switch to Factory Owner (Admin) Portal';
    adminSwitchBtn.addEventListener('click', async () => {
      adminSwitchBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Opening Admin Portal...';
      const result = await login({ identifier: 'admin9845@gmail.com', email: 'admin9845@gmail.com', password: 'admin9845' });
      if (result.token) {
        setAuthData(result.token, result.user);
        updateNavbarAuth();
        showToast('Logged in as Factory Owner (Admin)', 'success');
        window.location.hash = '#admin';
      }
    });
    loginForm.appendChild(adminSwitchBtn);
  }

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
      const userName = result.user.fullName || result.user.name || 'User';
      showToast(`Welcome back, ${userName}!`, 'success');
      if (result.user?.role === 'admin') {
        window.location.hash = '#admin';
      } else {
        window.location.hash = '#products';
      }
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

// ===== B2B Products Page Ã¢â‚¬â€ Netflix-style Carousels =====
const B2B_CATEGORIES = ['Formal', 'Casual', 'Chinos', 'Jeans'];

function renderB2BProductsPage(main) {
  main.innerHTML = `
  <section class="b2b-catalog" id="products" style="padding-top:8rem;">
    <div id="b2b-carousels"></div>
  </section>`;

  const container = document.getElementById('b2b-carousels');
  B2B_CATEGORIES.forEach(cat => {
    const catProducts = products.filter(p => p.category === cat);
    if (catProducts.length === 0) return;
    container.appendChild(createCategoryCarousel(cat, catProducts));
  });
  initScrollReveal();
}

function renderB2BFeaturedCarousels() {
  const container = document.getElementById('featured-products');
  if (!container) return;
  // Show one carousel per category on home page
  container.innerHTML = '';
  B2B_CATEGORIES.forEach(cat => {
    const catProducts = products.filter(p => p.category === cat).slice(0, 4);
    if (catProducts.length === 0) return;
    container.appendChild(createCategoryCarousel(cat, catProducts));
  });
  initScrollReveal();
}

function createCategoryCarousel(categoryName, items) {
  const section = document.createElement('div');
  section.className = 'b2b-carousel-section reveal';

  // Header with arrows
  const header = document.createElement('div');
  header.className = 'b2b-carousel-header';
  header.innerHTML = `
    <div class="b2b-carousel-title-wrap">
      <h3 class="b2b-carousel-title">${categoryName || 'Products'}</h3>
      <span class="b2b-carousel-count">${items.length} products</span>
    </div>
    <div class="b2b-carousel-arrows">
      <button class="b2b-arrow b2b-arrow-left" aria-label="Scroll left"><i class="fas fa-chevron-left"></i></button>
      <button class="b2b-arrow b2b-arrow-right" aria-label="Scroll right"><i class="fas fa-chevron-right"></i></button>
    </div>`;

  // Scrollable track
  const track = document.createElement('div');
  track.className = 'b2b-carousel-track';

  items.forEach((product, index) => {
    const card = createB2BProductCard(product, index);
    track.appendChild(card);
  });

  section.append(header, track);

  // Arrow scroll
  const leftBtn = header.querySelector('.b2b-arrow-left');
  const rightBtn = header.querySelector('.b2b-arrow-right');
  leftBtn.addEventListener('click', () => track.scrollBy({ left: -340, behavior: 'smooth' }));
  rightBtn.addEventListener('click', () => track.scrollBy({ left: 340, behavior: 'smooth' }));

  return section;
}

function createB2BProductCard(product, index) {
  const priceNum = typeof product.price === 'number' ? product.price : parseInt(String(product.price || '0').replace(/[^0-9]/g, ''));
  const card = document.createElement('div');
  card.className = 'b2b-product-card reveal';
  card.style.animationDelay = `${index * 0.08}s`;
  card.innerHTML = `
    <div class="b2b-card-img">
      <img src="${product.image}" alt="${product.name}" loading="lazy" />
      <div class="b2b-card-overlay">
        <span class="b2b-card-view">View Details <i class="fas fa-arrow-right"></i></span>
      </div>
    </div>
    <div class="b2b-card-body">
      <span class="b2b-card-category">${product.category}</span>
      <h4 class="b2b-card-name">${product.name}</h4>
      <p class="b2b-card-fabric"><i class="fas fa-layer-group"></i> ${product.fabric || 'Cotton Blend'}</p>
      <div class="b2b-card-colors">
        ${(product.availableColors || []).map((c, i) => `<span class="b2b-color-dot" style="background:${c}" title="${(product.colorNames || [])[i] || ''}"></span>`).join('')}
      </div>
      <div class="b2b-card-price">
        <span class="b2b-price-amount">${formatMoney(priceNum)}</span>
        <span class="b2b-price-unit">/piece</span>
      </div>
    </div>`;

  card.addEventListener('click', () => {
    window.location.hash = `#product/${product.id || product._id}`;
  });

  return card;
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

// ===== B2B Product Detail Page =====
function renderProductDetail(main, product) {
  const productId = product.id || product._id;
  const priceNum = typeof product.price === 'number' ? product.price : parseInt(String(product.price || '0').replace(/[^0-9]/g, ''));
  const sizes = product.sizes || ['28','30','32','34','36','38','40','42'];
  const gallery = product.gallery || [product.image];

  // Related products (same category, excluding current)
  const related = products.filter(p => {
    const pId = p.id || p._id;
    return p.category === product.category && String(pId) !== String(productId);
  });

  main.innerHTML = `
  <section class="pdp b2b-pdp" id="product-detail">
    <div class="pdp-breadcrumb reveal">
      <a href="#products" class="pdp-back"><i class="fas fa-arrow-left"></i> Back to Catalog</a>
      <span class="pdp-crumb">Home / Catalog / ${product.category} / <strong>${product.name}</strong></span>
    </div>

    <div class="pdp-grid">
      <!-- Image Gallery Column -->
      <div class="pdp-image-col reveal">
        <div class="pdp-image-main b2b-zoom-container" id="pdp-main-image">
          <img src="${gallery[0]}" alt="${product.name}" id="pdp-main-img" />
        </div>
        ${gallery.length > 1 ? `
        <div class="b2b-gallery-strip" id="pdp-gallery">
          ${gallery.map((img, i) => `<div class="b2b-gallery-thumb${i === 0 ? ' active' : ''}" data-index="${i}"><img src="${img}" alt="${product.name} view ${i + 1}" /></div>`).join('')}
        </div>` : ''}
      </div>

      <!-- B2B Info Column -->
      <div class="pdp-info-col reveal">
        <div class="b2b-product-meta">
          <span class="pdp-category">${product.category}</span>
          <span class="b2b-sku">SKU: ${product.sku || 'N/A'}</span>
        </div>
        <h1 class="pdp-title">${product.name}</h1>

        <div class="b2b-specs">
          <div class="b2b-spec"><i class="fas fa-layer-group"></i><span>Fabric</span><strong>${product.fabric || 'Cotton Blend'}</strong></div>
          <div class="b2b-spec"><i class="fas fa-weight-hanging"></i><span>GSM</span><strong>${product.gsm || 'N/A'}</strong></div>
          <div class="b2b-spec"><i class="fas fa-palette"></i><span>Colors</span><strong>${(product.colorNames || []).length} variants</strong></div>
          <div class="b2b-spec"><i class="fas fa-box"></i><span>MOQ</span><strong>${product.moq || 50} pcs</strong></div>
        </div>

        <div class="b2b-colors-row">
          <span class="b2b-colors-label">Available Colors:</span>
          <div class="b2b-colors-dots">
            ${(product.availableColors || []).map((c, i) => `<span class="b2b-color-swatch" style="background:${c}" title="${(product.colorNames || [])[i] || ''}"></span>`).join('')}
          </div>
        </div>

        <div class="pdp-price">
          <span class="pdp-price-current">${formatMoney(priceNum)}</span>
          <span class="pdp-price-unit">/piece</span>
        </div>

        <p class="pdp-description">${product.description || ''}</p>

        <div class="pdp-divider"></div>

        <!-- B2B Multi-Size Order Table -->
        <div class="b2b-order-section">
          <h3 class="b2b-order-title"><i class="fas fa-clipboard-list"></i> Bulk Order Table</h3>
          <div class="b2b-order-table" id="b2b-order-table">
            <div class="b2b-table-header">
              <span>Size</span>
              <span>Quantity</span>
            </div>
            ${sizes.map(s => `
            <div class="b2b-table-row" data-size="${s}">
              <span class="b2b-size-label">${s}</span>
              <div class="b2b-size-counter">
                <button class="b2b-counter-btn b2b-minus" data-size="${s}">Ã¢Ë†â€™</button>
                <span class="b2b-counter-value" data-size="${s}">0</span>
                <button class="b2b-counter-btn b2b-plus" data-size="${s}">+</button>
              </div>
            </div>`).join('')}
          </div>

          <!-- Live Summary -->
          <div class="b2b-summary" id="b2b-summary">
            <div class="b2b-summary-row">
              <span>Total Sizes Selected</span>
              <strong id="b2b-total-sizes">0</strong>
            </div>
            <div class="b2b-summary-row">
              <span>Total Pieces</span>
              <strong id="b2b-total-pieces">0</strong>
            </div>
            <div class="b2b-summary-row">
              <span>Price Per Piece</span>
              <strong>${formatMoney(priceNum)}</strong>
            </div>
            <div class="b2b-summary-row b2b-summary-total">
              <span>Grand Total</span>
              <strong id="b2b-grand-total">${formatMoney(0)}</strong>
            </div>
          </div>
        </div>

        <div class="pdp-actions b2b-actions">
          <button class="pdp-btn-cart b2b-btn-primary" id="b2b-add-cart">
            <i class="fas fa-shopping-bag"></i> Add Entire Order to Cart
          </button>
          <button class="pdp-btn-buy b2b-btn-secondary" id="b2b-request-quote">
            <i class="fas fa-file-invoice"></i> Request Quotation
          </button>
        </div>

        <div class="pdp-features">
          <div class="pdp-feature-item"><i class="fas fa-truck"></i> Free shipping on bulk orders above Rs. 50,000</div>
          <div class="pdp-feature-item"><i class="fas fa-boxes"></i> Custom packaging available</div>
          <div class="pdp-feature-item"><i class="fas fa-shield-alt"></i> Quality assured Ã¢â‚¬â€ ISO 9001 certified</div>
        </div>
      </div>
    </div>

    <!-- Related Products Carousel -->
    ${related.length > 0 ? `
    <div class="pdp-related b2b-related">
      <div class="section-header reveal">
        <span class="section-label">Related Products</span>
        <h2 class="section-title">You May Also Like</h2>
      </div>
      <div id="b2b-related-carousel"></div>
    </div>` : ''}
  </section>`;

  setupB2BProductDetail(product, priceNum, sizes, gallery, related);
}

function setupB2BProductDetail(product, priceNum, sizes, gallery, related) {
  const sizeQtys = {};
  sizes.forEach(s => sizeQtys[s] = 0);

  function updateSummary() {
    const selectedSizes = Object.values(sizeQtys).filter(q => q > 0).length;
    const totalPieces = Object.values(sizeQtys).reduce((a, q) => a + q, 0);
    const grandTotal = totalPieces * priceNum;
    document.getElementById('b2b-total-sizes').textContent = selectedSizes;
    document.getElementById('b2b-total-pieces').textContent = totalPieces.toLocaleString();
    document.getElementById('b2b-grand-total').textContent = formatMoney(grandTotal);
    // Enable/disable add button
    const addBtn = document.getElementById('b2b-add-cart');
    if (addBtn) {
      addBtn.disabled = totalPieces === 0;
      addBtn.style.opacity = totalPieces === 0 ? '0.5' : '1';
    }
  }

  // Size counter interactions
  document.querySelectorAll('.b2b-minus').forEach(btn => {
    btn.addEventListener('click', () => {
      const size = btn.dataset.size;
      if (sizeQtys[size] > 0) {
        sizeQtys[size]--;
        document.querySelector(`.b2b-counter-value[data-size="${size}"]`).textContent = sizeQtys[size];
        btn.closest('.b2b-table-row').classList.toggle('b2b-row-active', sizeQtys[size] > 0);
        updateSummary();
      }
    });
  });
  document.querySelectorAll('.b2b-plus').forEach(btn => {
    btn.addEventListener('click', () => {
      const size = btn.dataset.size;
      sizeQtys[size]++;
      document.querySelector(`.b2b-counter-value[data-size="${size}"]`).textContent = sizeQtys[size];
      btn.closest('.b2b-table-row').classList.add('b2b-row-active');
      updateSummary();
    });
  });

  // Image gallery
  document.getElementById('pdp-gallery')?.addEventListener('click', (e) => {
    const thumb = e.target.closest('.b2b-gallery-thumb');
    if (!thumb) return;
    const index = parseInt(thumb.dataset.index);
    document.getElementById('pdp-main-img').src = gallery[index];
    document.querySelectorAll('.b2b-gallery-thumb').forEach(t => t.classList.remove('active'));
    thumb.classList.add('active');
  });

  // Zoom on hover
  const zoomContainer = document.getElementById('pdp-main-image');
  const mainImg = document.getElementById('pdp-main-img');
  zoomContainer?.addEventListener('mousemove', (e) => {
    const rect = zoomContainer.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    mainImg.style.transformOrigin = `${x}% ${y}%`;
    mainImg.style.transform = 'scale(1.8)';
  });
  zoomContainer?.addEventListener('mouseleave', () => {
    mainImg.style.transform = 'scale(1)';
  });

  // Add bulk order to cart
  document.getElementById('b2b-add-cart')?.addEventListener('click', () => {
    const breakdown = {};
    for (const [size, qty] of Object.entries(sizeQtys)) {
      if (qty > 0) breakdown[size] = qty;
    }
    if (Object.keys(breakdown).length === 0) {
      showToast('Please select quantities for at least one size', 'error');
      return;
    }
    addBulkToCart(product, breakdown);
    const btn = document.getElementById('b2b-add-cart');
    btn.innerHTML = '<i class="fas fa-check"></i> Added to Cart!';
    btn.style.background = '#2d8a56';
    setTimeout(() => {
      btn.innerHTML = '<i class="fas fa-shopping-bag"></i> Add Entire Order to Cart';
      btn.style.background = '';
    }, 2000);
  });

  // Request quotation (placeholder)
  document.getElementById('b2b-request-quote')?.addEventListener('click', () => {
    showToast('Quotation request feature coming soon!', 'success');
  });

  // Related products carousel
  if (related.length > 0) {
    const relatedContainer = document.getElementById('b2b-related-carousel');
    if (relatedContainer) {
      relatedContainer.appendChild(createCategoryCarousel('', related));
    }
  }

  updateSummary();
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
  let msg = `Ã°Å¸Â§Â¾ *PANTS MASTERS - ORDER RECEIPT*\n`;
  msg += `Ã¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€Â\n\n`;
  msg += `Ã°Å¸â€œâ€¹ *Order ID:* ${result.orderId}\n`;
  msg += `Ã°Å¸â€â€“ *Transaction ID:* ${result.transactionId}\n`;
  msg += `Ã°Å¸â€™Â³ *Payment:* ${selectedMethod.toUpperCase()}\n`;
  msg += `Ã°Å¸â€œâ€¦ *Date:* ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}\n\n`;
  msg += `Ã¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€Â\n`;
  msg += `Ã°Å¸â€œÂ¦ *ORDER ITEMS*\n`;
  msg += `Ã¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€Â\n\n`;
  items.forEach((item, i) => {
    msg += `${i + 1}. *${item.name}*\n`;
    msg += `   Qty: ${item.quantity} Ãƒâ€” ${formatMoney(item.price)}\n`;
    msg += `   Subtotal: ${formatMoney(item.price * item.quantity)}\n\n`;
  });
  msg += `Ã¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€Â\n`;
  msg += `Ã°Å¸â€™Â° *BILLING SUMMARY*\n`;
  msg += `Ã¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€Â\n\n`;
  msg += `   Subtotal: ${formatMoney(orderInfo.subtotal || 0)}\n`;
  msg += `   Shipping: ${orderInfo.shipping === 0 ? 'FREE' : formatMoney(orderInfo.shipping || 0)}\n`;
  msg += `   Tax (18%): ${formatMoney(orderInfo.tax || 0)}\n\n`;
  msg += `   *TOTAL PAID: ${formatMoney(grandTotal)}*\n\n`;
  msg += `Ã¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€ÂÃ¢â€Â\n`;
  msg += `Thank you for shopping with Pants Masters! Ã°Å¸â„¢Â\n`;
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

// ===== Admin Portal Core Implementation =====
async function renderAdminPage(main) {
  // Ensure user has admin access
  const storedUser = getStoredUser();
  const isAdmin = storedUser && storedUser.role === 'admin';
  if (!isAdmin && !isLoggedIn()) {
    showToast('Please login as Factory Owner / Admin to access the Admin Portal', 'error');
    window.location.hash = '#login';
    return;
  }

  // Load latest orders and products
  await refreshAllProducts();
  const orders = await getAllOrders();

  main.innerHTML = `
    <div class="admin-portal-wrapper">
      <!-- Dedicated Executive Admin Header -->
      <header class="admin-portal-header">
        <div class="admin-header-left">
          <div class="admin-logo-badge">
            <i class="fas fa-crown"></i>
            <span>EXECUTIVE ADMIN</span>
          </div>
          <h1>Pants Masters Wholesale Operations</h1>
          <p>Unified Online Website & Offline Order Management & MongoDB Catalog Control</p>
        </div>
        <div class="admin-header-right">
          <a href="#products" class="btn-switch-store"><i class="fas fa-store"></i> Customer Website</a>
          <button class="btn-admin-logout" id="btn-admin-logout-top"><i class="fas fa-sign-out-alt"></i> Logout</button>
        </div>
      </header>

      <!-- Admin Navigation Tabs -->
      <div class="admin-nav-tabs">
        <button class="admin-tab-btn active" data-tab="orders">
          <i class="fas fa-clipboard-list"></i> Unified Orders Dashboard
        </button>
        <button class="admin-tab-btn" data-tab="catalog">
          <i class="fas fa-boxes"></i> Pants Catalog Management
        </button>
      </div>

      <!-- Tab Content Area -->
      <div class="admin-tab-content" id="admin-tab-content"></div>
    </div>
  `;

  document.getElementById('btn-admin-logout-top')?.addEventListener('click', () => {
    clearAuthData();
    updateNavbarAuth();
    window.location.hash = '#home';
  });

  const tabBtns = main.querySelectorAll('.admin-tab-btn');
  const tabContainer = document.getElementById('admin-tab-content');

  function switchAdminTab(tabName) {
    tabBtns.forEach(b => b.classList.toggle('active', b.dataset.tab === tabName));
    if (tabName === 'orders') {
      renderAdminOrdersTab(tabContainer, orders);
    } else {
      renderAdminCatalogTab(tabContainer);
    }
  }

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => switchAdminTab(btn.dataset.tab));
  });

  switchAdminTab('orders');
}

function renderAdminOrdersTab(container, orders) {
  let filteredOrders = [...orders];
  let currentFilter = 'ALL';

  function drawOrdersView() {
    const totalCount = orders.length;
    const onlineCount = orders.filter(o => o.orderSource === 'online').length;
    const offlineCount = orders.filter(o => o.orderSource === 'offline').length;
    const dispatchedCount = orders.filter(o => o.orderStatus === 'dispatched' || o.orderStatus === 'delivered').length;
    const unpaidCount = orders.filter(o => o.payment?.status === 'unpaid').length;
    const totalRev = orders.reduce((acc, o) => acc + (parseFloat(o.totalAmount) || 0), 0);

    container.innerHTML = `
      <div class="admin-kpi-grid">
        <div class="kpi-card">
          <div class="kpi-icon gold"><i class="fas fa-cubes"></i></div>
          <div class="kpi-data">
            <span class="kpi-label">Total Orders</span>
            <span class="kpi-value">${totalCount}</span>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon blue"><i class="fas fa-globe"></i></div>
          <div class="kpi-data">
            <span class="kpi-label">Online Website</span>
            <span class="kpi-value">${onlineCount}</span>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon purple"><i class="fas fa-store-alt"></i></div>
          <div class="kpi-data">
            <span class="kpi-label">Offline / Walk-in</span>
            <span class="kpi-value">${offlineCount}</span>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon green"><i class="fas fa-truck"></i></div>
          <div class="kpi-data">
            <span class="kpi-label">Dispatched & Delivered</span>
            <span class="kpi-value">${dispatchedCount}</span>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon red"><i class="fas fa-exclamation-circle"></i></div>
          <div class="kpi-data">
            <span class="kpi-label">Unpaid COD Orders</span>
            <span class="kpi-value">${unpaidCount}</span>
          </div>
        </div>
        <div class="kpi-card">
          <div class="kpi-icon emerald"><i class="fas fa-coins"></i></div>
          <div class="kpi-data">
            <span class="kpi-label">Total Revenue</span>
            <span class="kpi-value">${formatMoney(totalRev)}</span>
          </div>
        </div>
      </div>

      <div class="admin-controls-bar">
        <div class="filter-pills">
          <button class="filter-pill ${currentFilter === 'ALL' ? 'active' : ''}" data-filter="ALL">All Orders (${totalCount})</button>
          <button class="filter-pill ${currentFilter === 'ONLINE' ? 'active' : ''}" data-filter="ONLINE">Online (${onlineCount})</button>
          <button class="filter-pill ${currentFilter === 'OFFLINE' ? 'active' : ''}" data-filter="OFFLINE">Offline (${offlineCount})</button>
          <button class="filter-pill ${currentFilter === 'DISPATCHED' ? 'active' : ''}" data-filter="DISPATCHED">Dispatched (${dispatchedCount})</button>
        </div>
        <button class="btn-create-offline" id="btn-create-offline-order">
          <i class="fas fa-plus-circle"></i> + Create Offline Order
        </button>
      </div>

      <div class="admin-table-container">
        <table class="admin-order-table">
          <thead>
            <tr>
              <th>Order ID & Date</th>
              <th>Source</th>
              <th>Wholesale Customer</th>
              <th>Ordered Pants & Sizes</th>
              <th>Total Amount</th>
              <th>Payment & Mode</th>
              <th>Order Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${filteredOrders.length === 0 ? `
              <tr>
                <td colspan="8" class="empty-table-msg">
                  <i class="fas fa-inbox"></i>
                  <p>No orders matching this filter</p>
                </td>
              </tr>
            ` : filteredOrders.map(o => {
              const orderId = String(o._id || o.id);
              const isOffline = o.orderSource === 'offline';
              const dateStr = o.createdAt ? new Date(o.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Today';
              const itemsList = (o.items || []).map(i => `${i.name} (x${i.quantity})`).join(', ');
              const payStatus = o.payment?.status || 'unpaid';
              const payMethod = o.payment?.method || 'COD';
              const status = o.orderStatus || 'placed';
              return `
                <tr data-id="${orderId}">
                  <td>
                    <span class="order-id-tag">#${orderId.slice(-6).toUpperCase()}</span>
                    <span class="order-date-sub">${dateStr}</span>
                  </td>
                  <td>
                    <span class="source-badge ${isOffline ? 'offline' : 'online'}">
                      <i class="fas ${isOffline ? 'fa-store' : 'fa-globe'}"></i> ${isOffline ? 'Offline' : 'Online'}
                    </span>
                  </td>
                  <td>
                    <div class="customer-block">
                      <strong>${o.customer?.name || 'Customer'}</strong>
                      <span>${o.customer?.phone || ''}</span>
                      <small>${o.customer?.email || ''}</small>
                    </div>
                  </td>
                  <td>
                    <div class="items-summary" title="${itemsList}">
                      ${itemsList || 'Wholesale Pants Order'}
                    </div>
                  </td>
                  <td>
                    <strong class="order-amt">${formatMoney(parseFloat(o.totalAmount) || 0)}</strong>
                  </td>
                  <td>
                    <div class="pay-controls">
                      <select class="select-pay-status ${payStatus}" data-order-id="${orderId}">
                        <option value="paid" ${payStatus === 'paid' || payStatus === 'completed' ? 'selected' : ''}>Paid</option>
                        <option value="unpaid" ${payStatus === 'unpaid' || payStatus === 'pending' ? 'selected' : ''}>Unpaid</option>
                      </select>
                      <span class="pay-method-pill">${payMethod.toUpperCase()}</span>
                    </div>
                  </td>
                  <td>
                    <select class="select-order-status ${status}" data-order-id="${orderId}">
                      <option value="placed" ${status === 'placed' ? 'selected' : ''}>Placed</option>
                      <option value="confirmed" ${status === 'confirmed' ? 'selected' : ''}>Confirmed</option>
                      <option value="dispatched" ${status === 'dispatched' ? 'selected' : ''}>Dispatched</option>
                      <option value="delivered" ${status === 'delivered' ? 'selected' : ''}>Delivered</option>
                      <option value="cancelled" ${status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
                    </select>
                  </td>
                  <td>
                    <button class="btn-delete-order" data-order-id="${orderId}" title="Delete order">
                      <i class="fas fa-trash-alt"></i>
                    </button>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;

    // Filter pill events
    container.querySelectorAll('.filter-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        currentFilter = btn.dataset.filter;
        if (currentFilter === 'ALL') filteredOrders = [...orders];
        else if (currentFilter === 'ONLINE') filteredOrders = orders.filter(o => o.orderSource === 'online');
        else if (currentFilter === 'OFFLINE') filteredOrders = orders.filter(o => o.orderSource === 'offline');
        else if (currentFilter === 'DISPATCHED') filteredOrders = orders.filter(o => o.orderStatus === 'dispatched' || o.orderStatus === 'delivered');
        else if (currentFilter === 'UNPAID') filteredOrders = orders.filter(o => o.payment?.status === 'unpaid');
        drawOrdersView();
      });
    });

    // Create offline order modal trigger
    container.querySelector('#btn-create-offline-order')?.addEventListener('click', () => {
      openCreateOfflineOrderModal(async () => {
        const updated = await getAllOrders();
        orders.length = 0;
        orders.push(...updated);
        drawOrdersView();
      });
    });

    // Inline status change events
    container.querySelectorAll('.select-order-status').forEach(sel => {
      sel.addEventListener('change', async () => {
        const id = sel.dataset.orderId;
        const newStatus = sel.value;
        await updateOrder(id, { orderStatus: newStatus });
        showToast(`Order status updated to ${newStatus.toUpperCase()}`, 'success');
        sel.className = `select-order-status ${newStatus}`;
      });
    });

    container.querySelectorAll('.select-pay-status').forEach(sel => {
      sel.addEventListener('change', async () => {
        const id = sel.dataset.orderId;
        const newPay = sel.value;
        await updateOrder(id, { paymentStatus: newPay });
        showToast(`Payment status marked as ${newPay.toUpperCase()}`, 'success');
        sel.className = `select-pay-status ${newPay}`;
      });
    });

    // Delete order events
    container.querySelectorAll('.btn-delete-order').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.orderId;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
        btn.disabled = true;
        await deleteOrder(id);
        const idx = orders.findIndex(o => String(o._id || o.id) === String(id));
        if (idx !== -1) orders.splice(idx, 1);
        showToast('Order removed successfully!', 'success');
        drawOrdersView();
      });
    });
  }

  drawOrdersView();
}

function renderAdminCatalogTab(container) {
  function drawCatalogView() {
    container.innerHTML = `
      <div class="admin-catalog-bar">
        <div class="catalog-stats">
          <span><i class="fas fa-boxes"></i> Total Catalog Pants: <strong>${products.length}</strong> styles</span>
          <span><i class="fas fa-sync"></i> Synchronized with MongoDB & Online Website</span>
        </div>
        <button class="btn-add-pants" id="btn-add-new-pants">
          <i class="fas fa-plus"></i> + Add New Pants (MongoDB)
        </button>
      </div>

      <div class="admin-catalog-grid">
        ${products.map(p => {
          const isCustom = String(p.id || p._id).startsWith('CUSTOM_');
          const priceNum = typeof p.price === 'number' ? p.price : parseInt(String(p.price || '0').replace(/[^0-9]/g, '')) || 0;
          return `
            <div class="admin-catalog-card">
              <div class="card-img-wrap">
                <img src="${p.image}" alt="${p.name}" onerror="this.src='../src/assets/pants/navy-formal-trousers.png'" />
                <span class="cat-pill">${p.category || 'Formal'}</span>
                ${isCustom ? `<span class="mongo-badge">MongoDB</span>` : ''}
              </div>
              <div class="card-info">
                <h3>${p.name}</h3>
                <p class="sku-text">SKU: ${p.sku || 'DM-STD-01'} | Fabric: ${p.fabric || '100% Cotton'}</p>
                <div class="card-meta">
                  <span><strong>${formatMoney(priceNum)}</strong> / pc</span>
                  <span>MOQ: <strong>${p.moq || 50}</strong> pcs</span>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    container.querySelector('#btn-add-new-pants')?.addEventListener('click', () => {
      openAddPantsModal(async () => {
        await refreshAllProducts();
        drawCatalogView();
      });
    });
  }

  drawCatalogView();
}

// ===== Modal: Create Offline Order (Visual Product Cards like Customer Website) =====
function openCreateOfflineOrderModal(onSave) {
  let selectedProductId = null;

  const overlay = document.createElement('div');
  overlay.className = 'admin-modal-overlay active';
  overlay.innerHTML = `
    <div class="admin-modal-card wide">
      <div class="modal-header">
        <h3><i class="fas fa-file-invoice"></i> Create Wholesale Offline Order</h3>
        <button class="btn-close-modal">&times;</button>
      </div>
      <form class="offline-order-form" id="form-offline-order">
        <div class="form-grid-2">
          <div class="form-group">
            <label>Customer / Shop Name *</label>
            <input type="text" id="off-cust-name" placeholder="e.g. Metro Apparels Store" required />
          </div>
          <div class="form-group">
            <label>Customer Phone Number *</label>
            <input type="text" id="off-cust-phone" placeholder="e.g. +91 98765 43210" required />
          </div>
        </div>

        <div class="form-group">
          <label>Select Pants Style * <small style="color:#c9a96e">(Click a card to select)</small></label>
          <div class="off-product-grid" id="off-product-grid">
            ${products.map(p => {
              const priceNum = typeof p.price === 'number' ? p.price : parseInt(String(p.price || '0').replace(/[^0-9]/g, '')) || 0;
              const pid = p.id || p._id;
              return `
                <div class="off-product-card" data-pid="${pid}">
                  <div class="off-card-img">
                    <img src="${p.image}" alt="${p.name}" onerror="this.src='../src/assets/pants/navy-formal-trousers.png'" />
                    <span class="off-cat-tag">${p.category || 'Formal'}</span>
                  </div>
                  <div class="off-card-body">
                    <h4>${p.name}</h4>
                    <p>${p.fabric || '100% Cotton'}</p>
                    <div class="off-card-price">
                      <strong>${formatMoney(priceNum)}</strong><small>/pc</small>
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
          <input type="hidden" id="off-select-product" required />
        </div>

        <div class="form-grid-2">
          <div class="form-group">
            <label>Total Wholesale Quantity (pcs) *</label>
            <input type="number" id="off-total-qty" value="50" min="1" required />
          </div>
          <div class="form-group">
            <label>Payment Method</label>
            <select id="off-pay-method">
              <option value="COD">Cash on Delivery (COD)</option>
              <option value="cash">Cash / Walk-in</option>
              <option value="online_paid">Online Paid / UPI / NEFT</option>
              <option value="bank_transfer">Bank Transfer</option>
            </select>
          </div>
        </div>
        <div class="form-grid-2">
          <div class="form-group">
            <label>Payment Status</label>
            <select id="off-pay-status">
              <option value="paid">Paid</option>
              <option value="unpaid">Unpaid</option>
            </select>
          </div>
          <div class="form-group">
            <label>Order Status</label>
            <select id="off-order-status">
              <option value="dispatched">Dispatched</option>
              <option value="placed">Placed</option>
              <option value="confirmed">Confirmed</option>
              <option value="delivered">Delivered</option>
            </select>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn-cancel-modal">Cancel</button>
          <button type="submit" class="btn-submit-offline">Save Offline Order</button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(overlay);

  // Product card selection
  overlay.querySelectorAll('.off-product-card').forEach(card => {
    card.addEventListener('click', () => {
      overlay.querySelectorAll('.off-product-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      selectedProductId = card.dataset.pid;
      document.getElementById('off-select-product').value = selectedProductId;
    });
  });

  // Auto-select first product
  const firstCard = overlay.querySelector('.off-product-card');
  if (firstCard) {
    firstCard.classList.add('selected');
    selectedProductId = firstCard.dataset.pid;
    document.getElementById('off-select-product').value = selectedProductId;
  }

  const closeBtn = overlay.querySelector('.btn-close-modal');
  const cancelBtn = overlay.querySelector('.btn-cancel-modal');
  [closeBtn, cancelBtn].forEach(b => b.addEventListener('click', () => overlay.remove()));

  overlay.querySelector('#form-offline-order').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!selectedProductId) {
      showToast('Please select a pants style first!', 'error');
      return;
    }
    const selProd = products.find(p => String(p.id || p._id) === String(selectedProductId)) || products[0];
    const qty = parseInt(document.getElementById('off-total-qty').value) || 50;
    const priceNum = typeof selProd.price === 'number' ? selProd.price : parseInt(String(selProd.price || '0').replace(/[^0-9]/g, '')) || 0;
    const totalAmt = qty * priceNum;

    const orderData = {
      customer: {
        name: document.getElementById('off-cust-name').value.trim(),
        phone: document.getElementById('off-cust-phone').value.trim(),
        email: `${document.getElementById('off-cust-phone').value.trim()}@offline.order`
      },
      items: [{
        productId: selProd.id || selProd._id,
        name: selProd.name,
        price: priceNum,
        quantity: qty,
        image: selProd.image
      }],
      totalAmount: totalAmt,
      payment: {
        method: document.getElementById('off-pay-method').value,
        status: document.getElementById('off-pay-status').value
      },
      orderStatus: document.getElementById('off-order-status').value,
      orderSource: 'offline',
      notes: ''
    };

    const submitBtn = overlay.querySelector('.btn-submit-offline');
    if (submitBtn.disabled) return;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';

    await placeOrder(orderData);
    showToast(`Offline order saved successfully for ${orderData.customer.name}!`, 'success');
    overlay.remove();
    if (onSave) onSave();
  });
}

// ===== Modal: Add New Pants to MongoDB Catalog (with File Upload) =====
function openAddPantsModal(onSave) {
  let uploadedImageDataUrl = '';

  const overlay = document.createElement('div');
  overlay.className = 'admin-modal-overlay active';
  overlay.innerHTML = `
    <div class="admin-modal-card">
      <div class="modal-header">
        <h3><i class="fas fa-plus-circle"></i> Add New Pants to MongoDB Catalog</h3>
        <button class="btn-close-modal">&times;</button>
      </div>
      <form class="add-pants-form" id="form-add-pants">
        <div class="form-grid-2">
          <div class="form-group">
            <label>Pants Title *</label>
            <input type="text" id="new-p-name" placeholder="e.g. Royal Blue Selvedge Trousers" required />
          </div>
          <div class="form-group">
            <label>Category *</label>
            <select id="new-p-category">
              <option value="Formal">Formal</option>
              <option value="Casual">Casual</option>
              <option value="Chinos">Chinos</option>
              <option value="Jeans">Jeans</option>
            </select>
          </div>
        </div>
        <div class="form-grid-3">
          <div class="form-group">
            <label>Wholesale Price / Piece (₹) *</label>
            <input type="number" id="new-p-price" value="799" min="100" required />
          </div>
          <div class="form-group">
            <label>Minimum Order (MOQ) *</label>
            <input type="number" id="new-p-moq" value="50" min="10" required />
          </div>
          <div class="form-group">
            <label>SKU Code *</label>
            <input type="text" id="new-p-sku" value="DM-NEW-${Math.floor(100 + Math.random() * 900)}" required />
          </div>
        </div>
        <div class="form-grid-2">
          <div class="form-group">
            <label>Fabric *</label>
            <input type="text" id="new-p-fabric" value="100% Premium Cotton Twill" required />
          </div>
          <div class="form-group">
            <label>Upload Product Photo *</label>
            <div class="file-upload-area" id="file-upload-area">
              <input type="file" id="new-p-image-file" accept="image/*" style="display:none" />
              <div class="file-upload-placeholder" id="file-upload-placeholder">
                <i class="fas fa-cloud-upload-alt"></i>
                <span>Click to browse files</span>
                <small>JPG, PNG, WEBP supported</small>
              </div>
              <img class="file-upload-preview" id="file-upload-preview" style="display:none" />
            </div>
          </div>
        </div>
        <div class="form-group">
          <label>Description</label>
          <textarea id="new-p-desc" rows="2" placeholder="Describe craftsmanship, fit, and wholesale attributes...">Precision tailored wholesale pants crafted for comfort, durability, and superior fit.</textarea>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn-cancel-modal">Cancel</button>
          <button type="submit" class="btn-submit-offline">Save to MongoDB & Online Shop</button>
        </div>
      </form>
    </div>
  `;

  document.body.appendChild(overlay);

  // File upload logic
  const fileInput = overlay.querySelector('#new-p-image-file');
  const uploadArea = overlay.querySelector('#file-upload-area');
  const uploadPlaceholder = overlay.querySelector('#file-upload-placeholder');
  const uploadPreview = overlay.querySelector('#file-upload-preview');

  uploadArea.addEventListener('click', () => fileInput.click());

  fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        uploadedImageDataUrl = ev.target.result;
        uploadPreview.src = uploadedImageDataUrl;
        uploadPreview.style.display = 'block';
        uploadPlaceholder.style.display = 'none';
      };
      reader.readAsDataURL(file);
    }
  });

  const closeBtn = overlay.querySelector('.btn-close-modal');
  const cancelBtn = overlay.querySelector('.btn-cancel-modal');
  [closeBtn, cancelBtn].forEach(b => b.addEventListener('click', () => overlay.remove()));

  overlay.querySelector('#form-add-pants').addEventListener('submit', async (e) => {
    e.preventDefault();
    const productData = {
      name: document.getElementById('new-p-name').value.trim(),
      category: document.getElementById('new-p-category').value,
      price: parseInt(document.getElementById('new-p-price').value) || 799,
      moq: parseInt(document.getElementById('new-p-moq').value) || 50,
      sku: document.getElementById('new-p-sku').value.trim(),
      fabric: document.getElementById('new-p-fabric').value.trim(),
      image: uploadedImageDataUrl || '../src/assets/pants/navy-formal-trousers.png',
      description: document.getElementById('new-p-desc').value.trim(),
      availableColors: ['#1A2744', '#4A5568'],
      colorNames: ['Navy', 'Slate'],
      sizes: ['28', '30', '32', '34', '36', '38', '40', '42'],
      inStock: true
    };

    await createProduct(productData);
    showToast(`"${productData.name}" saved to MongoDB & published to Online Store!`, 'success');
    overlay.remove();
    if (onSave) onSave();
  });
}

// ===== Start =====
document.addEventListener('DOMContentLoaded', init);
