const header = document.querySelector('.site-header');
const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');
const galleryGrid = document.querySelector('#gallery-grid');
const filters = [...document.querySelectorAll('.filter')];
const lightbox = document.querySelector('.lightbox');
const contactForm = document.querySelector('#contact-form');

function categoryMatchesFilter(itemCategory, filter) {
  if (filter === 'all') return true;
  if (filter === 'florals-still-life') return itemCategory === 'florals' || itemCategory === 'still-life';
  return itemCategory === filter;
}

document.querySelectorAll('a[href="#top"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
  });
});

function scrollToContact(behavior = 'smooth') {
  if (!contactForm) return;
  contactForm.scrollIntoView({ behavior, block: 'start' });
}

document.querySelectorAll('a[href="#contact-form"]').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    window.history.pushState(null, '', '#contact-form');
    window.requestAnimationFrame(() => scrollToContact());
  });
});

if (contactForm && ['#contact', '#contact-form'].includes(window.location.hash)) {
  const realignContact = () => scrollToContact('auto');
  window.requestAnimationFrame(realignContact);
  window.addEventListener('load', () => {
    realignContact();
    window.setTimeout(realignContact, 400);
    window.setTimeout(realignContact, 1400);
  }, { once: true });
}

function normalizeTitle(title) {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

const categoryOrder = ['seascape', 'birds', 'landscape', 'florals', 'still-life', 'portraits'];
const groupOrder = ['Waves & Open Water', 'Coastal Light', 'Lighthouses', 'Birds & Owls', 'Shorebirds', 'Autumn', 'Winter', 'Mountains & Rivers', 'Grand Canyon', 'Desert', 'Open Skies', 'Architecture', 'Sacred Places', 'Water Gardens', 'Garden Flowers', 'Harvest & Table', 'Holiday', 'Figures', 'Animal Portraits'];

function galleryGroup(item) {
  if (item.subgroup) return item.subgroup;
  const file = item.image.split('/').pop().toLowerCase();
  if (item.category === 'seascape') {
    if (file.includes('lighthouse') || /beacon|keeper|lighthouse/i.test(item.title)) return 'Lighthouses';
    if (/wave|crashing/.test(file)) return 'Waves & Open Water';
    return 'Coastal Light';
  }
  if (item.category === 'birds') return file.includes('seagull') ? 'Shorebirds' : 'Birds & Owls';
  if (item.category === 'landscape') {
    if (file === 'canyon-sunset-pink.jpg') return 'Winter';
    if (file.startsWith('canyon-') || ['mountain-stream.jpg', 'marsh-sunset.jpg', 'persimmons-pitcher.jpg'].includes(file)) return 'Grand Canyon';
    if (file.startsWith('desert-') || [
      'autumn-pond-reflection.jpg',
      'golden-open-sky.jpg',
      'sagebrush-under-purple-sky.jpg',
      'winter-sunset-over-sagebrush.jpg'
    ].includes(file)) return 'Desert';
    if (/autumn|aspen|larch/.test(file)) return 'Autumn';
    if (/winter|snow/.test(file) || file === 'portrait-man-yellow.jpg') return 'Winter';
    if (/mountain|river|creek|waterfall|rapids/.test(file)) return 'Mountains & Rivers';
    if (file.includes('church')) return 'Sacred Places';
    return 'Open Skies';
  }
  if (item.category === 'florals') return file.includes('lily') || file === 'purple-sunset-reeds.jpg' ? 'Water Gardens' : 'Garden Flowers';
  if (item.category === 'still-life') return 'Harvest & Table';
  return /cat|dog|chihuahua|saluki/.test(file) ? 'Animal Portraits' : 'Figures';
}

// Button-only checkout links for the 20 originals approved for sale.
// Update this mapping when adding artwork; remove entries when sold elsewhere.
const artworkPurchaseVariants = {
  "autumn reflection": "68496446259475",
  "autumn tableau": "68496446456083",
  "holiday reds": "68496446488851",
  "plated": "68496446521619",
  "from artist s point": "68496446554387",
  "holiday reflections": "68496446587155",
  "falling to pieces": "68496449339667",
  "copper bloom": "68496449372435",
  "into the woods": "68496449405203",
  "in the light": "68496449437971",
  "peppermint swirl": "68496449470739",
  "peppermint ice": "68496449503507",
  "pyramids": "68496449569043",
  "still standing": "68496449601811",
  "sunday on the chattahoochee i": "68496449634579",
  "supporting characters": "68496449667347",
  "twilight": "68496449700115",
  "sunday on the chattahoochee ii": "68496449732883",
  "trailing light": "68496449765651",
  "upper falls of the grand canyon of the yellowstone": "68496449798419"
};
const purchaseStoreDomain = 'paulasoperfineart.myshopify.com';

function addNoPurchaseDot(title, artworkTitle) {
  if (Object.hasOwn(artworkPurchaseVariants, normalizeTitle(artworkTitle))) return;
  const dot = document.createElement('span');
  dot.className = 'no-purchase-dot';
  dot.setAttribute('role', 'img');
  dot.setAttribute('aria-label', 'Not available for online purchase');
  dot.title = 'Not available for online purchase';
  title.append(dot);
}

function createGalleryCard(item, index) {
  const card = document.createElement('button');
  const shape = index % 9 === 0 ? ' tall' : index % 7 === 0 ? ' wide' : '';
  card.className = `art-card${shape}`;
  const riverSeriesPosition = {
    'mountain-waterfalls.jpg': 'river-series-one',
    'turquoise-river-canyon.jpg': 'river-series-two',
    'river-rapids-pines.jpg': 'river-series-three',
  }[item.image.split('/').pop()];
  if (riverSeriesPosition) card.classList.add('river-series', riverSeriesPosition);
  card.type = 'button';
  card.dataset.category = item.category;
  card.dataset.title = item.title;
  card.dataset.medium = [item.support ? `${item.medium} on ${item.support}` : item.medium, item.dimensions].filter(Boolean).join(' · ');
  card.dataset.image = item.image;
  const image = document.createElement('img');
  image.src = item.image;
  image.alt = `${item.title}, ${item.medium.toLowerCase()} painting`;
  image.loading = 'lazy';
  const caption = document.createElement('span');
  const title = document.createElement('strong');
  title.textContent = item.title;
  addNoPurchaseDot(title, item.title);
  const medium = document.createElement('em');
  medium.textContent = card.dataset.medium;
  caption.append(title, medium);
  card.append(image, caption);
  return card;
}

function renderGalleryItems(items, grouped = false) {
  if (!galleryGrid) return;
  const fragment = document.createDocumentFragment();
  const ordered = grouped ? [...items].sort((a, b) => {
    const categoryDifference = categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category);
    if (categoryDifference) return categoryDifference;
    return groupOrder.indexOf(galleryGroup(a)) - groupOrder.indexOf(galleryGroup(b));
  }) : items;
  let previousGroup = '';
  ordered.forEach((item, index) => {
    const group = galleryGroup(item);
    if (grouped && group !== previousGroup) {
      const heading = document.createElement('h3');
      heading.className = 'gallery-group-heading';
      heading.dataset.category = item.category;
      heading.textContent = group;
      fragment.append(heading);
      previousGroup = group;
    }
    fragment.append(createGalleryCard(item, galleryGrid.children.length + index));
  });
  galleryGrid.append(fragment);
}

function categoryFromProduct(product) {
  const words = `${product.title} ${product.productType} ${product.tags.join(' ')}`.toLowerCase();
  if (/sea|ocean|beach|shore|wave|maritime|lighthouse|sailboat/.test(words)) return 'seascape';
  if (/bird|wildlife|cardinal|gull|woodpecker|chickadee/.test(words)) return 'birds';
  if (/flower|floral|hydrangea|peony|geranium|lily/.test(words)) return 'florals';
  if (/still life|fruit|lemon|orange|tomato|pitcher|bowl|vase/.test(words)) return 'still-life';
  if (/portrait|figure|ballerina|cat|dog|chihuahua|saluki/.test(words)) return 'portraits';
  return 'landscape';
}

function mediumFromProduct(product) {
  const words = `${product.productType} ${product.tags.join(' ')}`.toLowerCase();
  const medium = ['Oil', 'Acrylic', 'Pastel', 'Watercolor', 'Gouache', 'Charcoal']
    .find((name) => words.includes(name.toLowerCase()));
  return medium || 'Original Painting';
}

// Gallery data is maintained locally; do not import artwork from the previous store.
if (galleryGrid && Array.isArray(window.galleryItems)) renderGalleryItems(window.galleryItems, true);

function updateHeader() {
  if (!header || document.body.classList.contains('landing-page')) return;
  header.classList.toggle('scrolled', window.scrollY > 40);
}

updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

menuButton?.addEventListener('click', () => {
  const open = !nav.classList.contains('open');
  nav.classList.toggle('open', open);
  header.classList.toggle('menu-open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.textContent = open ? 'Close' : 'Menu';
});

nav?.addEventListener('click', (event) => {
  if (!event.target.closest('a')) return;
  nav.classList.remove('open');
  header.classList.remove('menu-open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.textContent = 'Menu';
});

filters.forEach((filterButton) => {
  filterButton.addEventListener('click', () => {
    const category = filterButton.dataset.filter;
    filters.forEach((button) => {
      const active = button === filterButton;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    galleryGrid?.querySelectorAll('.art-card').forEach((card) => {
      card.hidden = !categoryMatchesFilter(card.dataset.category, category);
    });
    galleryGrid?.querySelectorAll('.gallery-group-heading').forEach((heading) => {
      heading.hidden = !categoryMatchesFilter(heading.dataset.category, category);
    });
  });
});

galleryGrid?.addEventListener('click', (event) => {
  const card = event.target.closest('.art-card');
  if (card) {
    const image = lightbox.querySelector('img');
    image.src = card.dataset.image;
    image.alt = card.querySelector('img').alt;
    const lightboxTitle = lightbox.querySelector('strong');
    lightboxTitle.textContent = card.dataset.title;
    addNoPurchaseDot(lightboxTitle, card.dataset.title);
    lightbox.querySelector('span').textContent = card.dataset.medium;
    lightbox.showModal();
  }
});

lightbox?.querySelector('.lightbox-close')?.addEventListener('click', () => lightbox.close());
lightbox?.addEventListener('click', (event) => {
  if (event.target === lightbox) lightbox.close();
});


// This cart stores selections only. Shopify checks price and availability at checkout.
const artworkCartKey = 'paula-art-cart-5ggta1-8m-v1';
const allowedArtworkVariants = new Set(Object.values(artworkPurchaseVariants));
let selectedArtworkIds = [];
try {
  const saved = JSON.parse(sessionStorage.getItem(artworkCartKey) || '[]');
  if (Array.isArray(saved)) selectedArtworkIds = [...new Set(saved.filter(id => allowedArtworkVariants.has(id)))];
} catch (_) { /* Browsing still works when browser storage is unavailable. */ }
const artworkTitles = new Map();
(window.galleryItems || []).forEach(item => {
  const id = artworkPurchaseVariants[normalizeTitle(item.title)];
  if (id) artworkTitles.set(id, item.title);
});
const artworkButtonStyle = 'padding:12px 20px;background:#172826;color:#fff;border:0;cursor:pointer;font:600 14px Inter,Arial,sans-serif;';
let cartToggle;
let cartDialog;
let cartList;
let cartCheckout;
let cartStatus;
let artworkCartReturnFocus;

function saveArtworkCart() {
  try { sessionStorage.setItem(artworkCartKey, JSON.stringify(selectedArtworkIds)); } catch (_) {}
}

function renderArtworkCart() {
  if (!cartToggle) return;
  cartToggle.textContent = 'View cart (' + selectedArtworkIds.length + ')';
  cartList.replaceChildren();
  if (!selectedArtworkIds.length) {
    const empty = document.createElement('p');
    empty.textContent = 'Your cart is empty.';
    cartList.append(empty);
  }
  selectedArtworkIds.forEach(id => {
    const row = document.createElement('li');
    row.style.cssText = 'margin:16px 0;display:flex;align-items:center;gap:16px;justify-content:space-between;';
    const name = document.createElement('span');
    name.textContent = (artworkTitles.get(id) || 'Original artwork') + ' · Quantity 1';
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = 'Remove';
    remove.setAttribute('aria-label', 'Remove ' + (artworkTitles.get(id) || 'artwork') + ' from cart');
    remove.addEventListener('click', () => {
      const index = selectedArtworkIds.indexOf(id);
      selectedArtworkIds = selectedArtworkIds.filter(value => value !== id);
      saveArtworkCart();
      renderArtworkCart();
      cartStatus.textContent = (artworkTitles.get(id) || 'Artwork') + ' removed.';
      const buttons = cartList.querySelectorAll('button');
      (buttons[Math.min(index, buttons.length - 1)] || cartDialog.querySelector('button')).focus();
    });
    row.append(name, remove);
    cartList.append(row);
  });
  cartCheckout.hidden = selectedArtworkIds.length === 0;
  cartCheckout.style.display = selectedArtworkIds.length ? 'inline-block' : 'none';
  if (selectedArtworkIds.length) {
    cartCheckout.href = 'https://' + purchaseStoreDomain + '/cart/' + selectedArtworkIds.map(id => id + ':1').join(',') + '?skip_shop_pay=true';
  } else cartCheckout.removeAttribute('href');
}

function openArtworkCart() {
  artworkCartReturnFocus = lightbox?.open ? galleryGrid?.querySelector('.art-card:focus') : document.activeElement;
  if (lightbox?.open) lightbox.close();
  renderArtworkCart();
  cartDialog.showModal();
}

if (galleryGrid && lightbox) {
  cartToggle = document.createElement('button');
  cartToggle.type = 'button';
  cartToggle.style.cssText = artworkButtonStyle + 'position:fixed;right:20px;bottom:20px;z-index:1000;';
  cartToggle.setAttribute('aria-haspopup', 'dialog');
  cartToggle.addEventListener('click', openArtworkCart);
  cartDialog = document.createElement('dialog');
  cartDialog.setAttribute('aria-labelledby', 'artwork-cart-title');
  cartDialog.style.cssText = 'width:min(560px,90vw);max-height:85vh;overflow:auto;padding:24px;border:1px solid #67706e;background:#fff;color:#172826;';
  const close = document.createElement('button');
  close.type = 'button';
  close.textContent = 'Continue browsing';
  close.addEventListener('click', () => cartDialog.close());
  const heading = document.createElement('h2');
  heading.id = 'artwork-cart-title';
  heading.textContent = 'Your artwork cart';
  cartList = document.createElement('ul');
  cartList.style.cssText = 'list-style:none;padding:0;';
  const notice = document.createElement('p');
  notice.textContent = 'One of each original. Artwork is not reserved in your cart. Current prices, availability, shipping, and taxes are confirmed at checkout.';
  cartStatus = document.createElement('p');
  cartStatus.setAttribute('role', 'status');
  cartStatus.setAttribute('aria-live', 'polite');
  cartCheckout = document.createElement('a');
  cartCheckout.textContent = 'Checkout';
  cartCheckout.style.cssText = artworkButtonStyle + 'text-decoration:none;';
  cartDialog.append(close, heading, cartList, notice, cartStatus, cartCheckout);
  cartDialog.addEventListener('click', event => { if (event.target === cartDialog) cartDialog.close(); });
  cartDialog.addEventListener('close', () => {
    if (artworkCartReturnFocus?.isConnected) artworkCartReturnFocus.focus();
    else cartToggle.focus();
  });
  document.body.append(cartToggle, cartDialog);
  renderArtworkCart();
}

function updateArtworkPurchase(card) {
  if (!lightbox) return;
  const caption = lightbox.querySelector('div');
  if (!caption) return;
  let purchase = caption.querySelector('.artwork-purchase');
  if (!purchase) {
    purchase = document.createElement('button');
    purchase.type = 'button';
    purchase.className = 'artwork-purchase';
    purchase.style.cssText = artworkButtonStyle + 'margin-top:16px;';
    caption.append(purchase);
  }
  const variantId = artworkPurchaseVariants[normalizeTitle(card.dataset.title)];
  purchase.hidden = !variantId;
  purchase.style.display = variantId ? 'inline-block' : 'none';
  purchase.onclick = null;
  if (!variantId) return;
  purchase.textContent = selectedArtworkIds.includes(variantId) ? 'View in cart' : 'Add to cart';
  purchase.setAttribute('aria-label', 'Add or view ' + card.dataset.title + ' in your cart');
  purchase.onclick = () => {
    if (!selectedArtworkIds.includes(variantId)) selectedArtworkIds.push(variantId);
    saveArtworkCart();
    openArtworkCart();
    cartStatus.textContent = card.dataset.title + ' is in your cart.';
  };
}

galleryGrid?.addEventListener('click', (event) => {
  const card = event.target.closest('.art-card');
  if (card) updateArtworkPurchase(card);
});

const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

const rawRequestedCategory = new URLSearchParams(window.location.search).get('category');
const requestedCategory = ['florals', 'still-life'].includes(rawRequestedCategory) ? 'florals-still-life' : rawRequestedCategory;
if (requestedCategory && filters.length) {
  const matchingFilter = filters.find((button) => button.dataset.filter === requestedCategory);
  matchingFilter?.click();
}




