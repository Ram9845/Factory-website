// ===== Product Card Component =====
let productCardTemplate;

function createIcon(className) {
  const icon = document.createElement('i');
  icon.className = className;
  return icon;
}

export async function loadProductCardTemplate() {
  try {
    const response = await fetch(new URL('./productCard.html', import.meta.url));
    if (!response.ok) throw new Error(`Template request failed: ${response.status}`);
    productCardTemplate = document.createElement('template');
    productCardTemplate.innerHTML = await response.text();
  } catch (err) {
    console.warn('Product card template unavailable, using DOM fallback:', err.message);
    productCardTemplate = null;
  }
}

export function createProductCard(product) {
  const card = productCardTemplate?.content.firstElementChild
    ? productCardTemplate.content.firstElementChild.cloneNode(true)
    : createProductCardFallback();

  const image = card.querySelector('[data-field="image"]');
  const badge = card.querySelector('[data-field="badge"]');
  const addBtn = card.querySelector('.btn-add-cart');
  const productId = product.id || product._id;

  image.src = product.image || '../src/assets/pants/hero-pants.png';
  image.alt = product.name || 'Product image';
  card.querySelector('[data-field="category"]').textContent = product.category || 'Denim';
  card.querySelector('[data-field="name"]').textContent = product.name || 'Untitled Product';
  card.querySelector('[data-field="description"]').textContent = product.description || '';
  card.querySelector('[data-field="price"]').textContent = `Rs. ${product.price || '0'}`;
  addBtn.dataset.productId = productId;

  if (product.badge) {
    badge.textContent = product.badge;
  } else {
    badge.remove();
  }

  // Add to cart handler
  addBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    window.dispatchEvent(new CustomEvent('add-to-cart', { detail: product }));
    addBtn.replaceChildren(createIcon('fas fa-check'));
    addBtn.style.background = '#2d8a56';
    setTimeout(() => {
      addBtn.replaceChildren(createIcon('fas fa-shopping-bag'));
      addBtn.style.background = '';
    }, 1200);
  });

  return card;
}

function createProductCardFallback() {
  const card = document.createElement('div');
  card.className = 'product-card reveal';

  const imageWrap = document.createElement('div');
  imageWrap.className = 'product-card-image';
  const image = document.createElement('img');
  image.dataset.field = 'image';
  image.loading = 'lazy';
  const badge = document.createElement('span');
  badge.className = 'product-badge';
  badge.dataset.field = 'badge';
  imageWrap.append(image, badge);

  const body = document.createElement('div');
  body.className = 'product-card-body';
  const category = document.createElement('p');
  category.className = 'product-category';
  category.dataset.field = 'category';
  const name = document.createElement('h3');
  name.className = 'product-name';
  name.dataset.field = 'name';
  const description = document.createElement('p');
  description.className = 'product-desc';
  description.dataset.field = 'description';

  const footer = document.createElement('div');
  footer.className = 'product-footer';
  const price = document.createElement('span');
  price.className = 'product-price';
  const priceText = document.createElement('span');
  priceText.dataset.field = 'price';
  const unit = document.createElement('span');
  unit.className = 'unit';
  unit.textContent = '/piece';
  price.append(priceText, ' ', unit);

  const addBtn = document.createElement('button');
  addBtn.className = 'btn-add-cart';
  addBtn.title = 'Add to Cart';
  addBtn.appendChild(createIcon('fas fa-shopping-bag'));

  footer.append(price, addBtn);
  body.append(category, name, description, footer);
  card.append(imageWrap, body);

  return card;
}
